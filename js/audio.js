/*
  audio.js: motorul, efectele, muzica și volumele. Aproape totul e făcut din cod.
  Mistreții, pisica, podul și căderea în apă sunt înregistrări, din js/samples.js.
  Pornește abia după primul click sau prima tastă, pentru că așa cere browserul.

  Drumul sunetului:  motor, drum, efecte -> world (tace în pauză) -> effects -> master -> boxe
                     butoane, monede, stele ----------------------> effects -> master
                     muzica ---------------------> duck (scade la spargere) -> music -> master
  Cifrele sunt în config.js, la „sound”.
*/
const Sound = (() => {
  const S = CONFIG.sound;
  let ac = null,
    bus = {},
    noise = null;
  const now = () => ac.currentTime;
  const silent = () => !ac || save.mute || !save.sound.effects;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  /* ---------- pornirea și volumele ---------- */
  function gainTo(dest, value = 1) {
    const q = ac.createGain();
    q.gain.value = value;
    q.connect(dest);
    return q;
  }
  /* face „masa de mixaj” pentru un context audio */
  function build(ctx) {
    ac = ctx;
    hits = [];
    const limiter = ac.createDynamicsCompressor(); // oprește vârfurile când se lovesc multe odată
    limiter.threshold.value = -10;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.2;
    limiter.connect(ac.destination);
    bus.master = gainTo(limiter, 0);
    bus.music = gainTo(bus.master, 0);
    bus.duck = gainTo(bus.music);
    bus.effects = gainTo(bus.master, 0);
    bus.world = gainTo(bus.effects);
    noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    volumes(true);
    loadClips(ctx);
  }
  function unlock() {
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        build(new Ctx());
      } catch (e) {
        ac = null;
        return;
      }
      refreshMusic();
    }
    if (ac.state !== 'running' && !document.hidden) ac.resume();
  }
  function volumes(instant) {
    if (!ac) return;
    const s = save.sound,
      put = (node, v) => (instant ? (node.gain.value = v) : node.gain.setTargetAtTime(v, now(), 0.03));
    put(bus.master, save.mute || Platform.silent() ? 0 : S.master);
    /* la pătrat, pentru că urechea simte așa jumătatea cursorului ca jumătate de volum */
    put(bus.music, s.music ? S.musicLevel * s.musicVolume ** 2 : 0);
    put(bus.effects, s.effects ? S.effectsLevel * s.effectsVolume ** 2 : 0);
    refreshMusic();
  }
  /* fereastra ascunsă: tace tot */
  function sleep(on) {
    if (!ac) return;
    on ? ac.suspend() : ac.resume();
  }
  /* pauză: tac motorul și efectele, muzica rămâne */
  function pauseWorld(on) {
    if (ac) bus.world.gain.setTargetAtTime(on ? 0 : 1, now(), 0.03);
  }

  /* ---------- cărămizile: un ton și un foșnet care se sting ---------- */
  function tone(dest, { f, to = f, len, vol, at = 0, type = 'sine', attack = 0.002 }) {
    const o = ac.createOscillator(),
      q = ac.createGain(),
      n = now() + at;
    o.type = type;
    o.frequency.setValueAtTime(f, n);
    if (to !== f) o.frequency.exponentialRampToValueAtTime(to, n + len);
    q.gain.setValueAtTime(0.0001, n);
    q.gain.linearRampToValueAtTime(vol, n + attack);
    q.gain.exponentialRampToValueAtTime(0.0001, n + len);
    o.connect(q).connect(dest);
    o.start(n);
    o.stop(n + len + 0.02);
  }
  function hiss(dest, { f, to = f, len, vol, at = 0, type = 'lowpass', q: width = 0.7, attack = 0.002 }) {
    const s = ac.createBufferSource(),
      b = ac.createBiquadFilter(),
      q = ac.createGain(),
      n = now() + at;
    s.buffer = noise;
    s.loop = true;
    b.type = type;
    b.Q.value = width;
    b.frequency.setValueAtTime(f, n);
    if (to !== f) b.frequency.exponentialRampToValueAtTime(to, n + len);
    q.gain.setValueAtTime(0.0001, n);
    q.gain.linearRampToValueAtTime(vol, n + attack);
    q.gain.exponentialRampToValueAtTime(0.0001, n + len);
    s.connect(b).connect(q).connect(dest);
    s.start(n, Math.random() * 1.9);
    s.stop(n + len + 0.02);
  }

  /* ---------- MOTORUL: camion greu cu 6 cilindri, ales de David (varianta B) ----------
     E un șir de explozii mici, câte una pentru fiecare cilindru, trecute prin
     „țeava de eșapament” (pipe = rezonanțe: [frecvență, lățime, tărie]).
     Se calculează 3 bucle (turație mică, medie, mare) și se trece lin de la una la alta.
     fire = explozii pe secundă la ralanti și la turație maximă */
  const ENGINE = {
    fire: [24, 74], cyl: 6, uneven: 0.14, jitter: 0.025, puff: 0.014, noise: 0.45, knock: 0.007,
    pipe: [[80, 45, 1], [165, 70, 0.9], [330, 150, 0.4], [560, 260, 0.14]], top: 900, cutoff: [360, 1250],
    turbo: 0.016,
  };
  const LOOP_RATE = 24000;
  function engineLoop(m, fire) {
    const shots = Math.max(2, Math.round((3 * fire) / m.cyl)) * m.cyl,
      n = Math.round((shots / fire) * LOOP_RATE),
      hit = new Float32Array(n),
      out = new Float32Array(n);
    /* mereu aceleași „întâmplări”, ca motorul să sune la fel la fiecare pornire */
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    const cyl = Array.from({ length: m.cyl }, () => 1 + rnd() * m.uneven);
    for (let k = 0; k < shots; k++) {
      const at = Math.round(((k + rnd() * m.jitter) / shots) * n) + n,
        amp = cyl[k % m.cyl] * (1 + rnd() * m.uneven * 0.5),
        puff = Math.round(m.puff * LOOP_RATE),
        tail = Math.round(m.knock * 5 * LOOP_RATE);
      for (let j = 0; j < puff; j++) hit[(at + j) % n] += amp * Math.sin((Math.PI * j) / puff) ** 2;
      for (let j = 0; j < tail; j++) {
        const rise = Math.min(1, j / 40);
        hit[(at + j) % n] += amp * m.noise * rnd() * rise * Math.exp(-j / (m.knock * LOOP_RATE));
      }
    }
    /* rezonanțele; două treceri, ca sfârșitul buclei să se lege de început */
    for (const [f, width, g] of m.pipe) {
      const r = Math.exp((-Math.PI * width) / LOOP_RATE),
        a1 = 2 * r * Math.cos((2 * Math.PI * f) / LOOP_RATE),
        a2 = -r * r;
      let y1 = 0,
        y2 = 0;
      for (let i = 0; i < 2 * n; i++) {
        const y = (1 - r) * (hit[i % n] - hit[(i + n - 2) % n]) * 8 + a1 * y1 + a2 * y2;
        y2 = y1;
        y1 = y;
        if (i >= n) out[i - n] += y * g;
      }
    }
    const k = 1 - Math.exp((-2 * Math.PI * m.top) / LOOP_RATE);
    let y = 0,
      z = 0,
      mean = 0,
      power = 0;
    for (let i = 0; i < 2 * n; i++) {
      y += k * (out[i % n] - y);
      z += k * (y - z);
      if (i >= n) hit[i - n] = z;
    }
    for (const v of hit) mean += v / n;
    for (const v of hit) power += (v - mean) ** 2 / n;
    const scale = 0.16 / Math.sqrt(power),
      buffer = ac.createBuffer(1, n, LOOP_RATE),
      d = buffer.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.tanh((hit[i] - mean) * scale * 1.4) / 1.4;
    return buffer;
  }
  let loopCache = null;
  function engineLoops() {
    const [lo, hi] = ENGINE.fire;
    return (loopCache ||= [lo, Math.sqrt(lo * hi), hi].map((fire) => ({ fire, buffer: engineLoop(ENGINE, fire) })));
  }

  /* pornește motorul. set(turație 0-1, gaz 0-1) îl schimbă, stop() îl stinge lin */
  function startEngine() {
    const m = ENGINE,
      [lo, hi] = m.fire,
      out = gainTo(bus.world, 0),
      low = ac.createBiquadFilter(),
      nodes = [];
    low.type = 'lowpass';
    low.Q.value = 0.4;
    low.connect(out);
    const loops = engineLoops().map(({ fire, buffer }) => {
      const s = ac.createBufferSource(),
        q = gainTo(low, 0);
      s.buffer = buffer;
      s.loop = true;
      s.connect(q);
      s.start();
      nodes.push(s);
      return { fire, s, q };
    });
    let turbo;
    {
      const s = ac.createBufferSource(),
        f = ac.createBiquadFilter(),
        q = gainTo(out, 0);
      s.buffer = noise;
      s.loop = true;
      f.type = 'bandpass';
      f.Q.value = 9;
      s.connect(f).connect(q);
      s.start();
      nodes.push(s);
      turbo = { f, q };
    }
    let first = true;
    function set(rpm, load) {
      const n = now(),
        r = clamp(rpm),
        fire = lo * (hi / lo) ** r,
        glide = (param, v, t = 0.04) => (first ? param.setValueAtTime(v, n) : param.setTargetAtTime(v, n, t));
      loops.forEach((l, i) => {
        const far = Math.min(1, Math.abs(r * 2 - i));
        glide(l.q.gain, Math.cos((far * Math.PI) / 2));
        glide(l.s.playbackRate, fire / l.fire);
      });
      glide(low.frequency, m.cutoff[0] + (m.cutoff[1] - m.cutoff[0]) * clamp(0.55 * r + 0.45 * load * r + 0.1 * load), 0.08);
      glide(turbo.f.frequency, 1500 + 1900 * r, 0.25);
      glide(turbo.q.gain, m.turbo * load * r * r, 0.3);
      out.gain.setTargetAtTime(S.engineLevel * (0.62 + 0.2 * r + 0.18 * load), n, first ? 0.25 : 0.1);
      first = false;
    }
    set(0, 0);
    function stop() {
      const n = now();
      out.gain.cancelScheduledValues(n);
      out.gain.setTargetAtTime(0, n, 0.12);
      for (const x of nodes) x.stop(n + 0.8);
      setTimeout(() => out.disconnect(), 1200);
    }
    return { set, stop };
  }

  /* ---------- vremea și roțile: bucle lungi, calculate o singură dată ----------
     Vântul, ploaia și zăpada nu sunt un simplu foșnet: fiecare e construită din ce se aude în realitate. */
  const AIR_RATE = 32000;
  function airLoop(seconds, channels, fill) {
    const n = Math.round(seconds * AIR_RATE),
      buffer = ac.createBuffer(channels, n, AIR_RATE);
    for (let ch = 0; ch < channels; ch++) {
      const d = buffer.getChannelData(ch);
      fill(d, n, ch);
      let mean = 0,
        power = 0;
      for (const v of d) mean += v / n;
      for (const v of d) power += (v - mean) ** 2 / n;
      const scale = 0.1 / Math.sqrt(power);
      for (let i = 0; i < n; i++) d[i] = (d[i] - mean) * scale;
    }
    return buffer;
  }
  const rough = (n) => Float32Array.from({ length: n }, () => Math.random() * 2 - 1);
  /* filtru care lasă o bandă îngustă; freq și amp se pot schimba în timp.
     Două treceri, ca sfârșitul buclei să se lege de început */
  function band(from, to, damp, freq, amp) {
    const n = from.length;
    let low = 0,
      mid = 0,
      f = 0,
      a = 0;
    for (let i = 0; i < 2 * n; i++) {
      const j = i % n;
      if (i % 32 === 0) {
        f = 2 * Math.sin((Math.PI * freq(j / n)) / AIR_RATE);
        a = amp(j / n);
      }
      low += f * mid;
      mid += f * (from[j] - low - damp * mid);
      if (i >= n) to[j] += mid * damp * a;
    }
  }
  /* adaugă un grăunte scurt de sunet la locul i, trecând peste capătul buclei */
  function grain(d, i, len, make) {
    for (let k = 0; k < len; k++) d[(i + k) % d.length] += make(k / AIR_RATE, k / len);
  }
  const around = (u, times, shift) => Math.sin(2 * Math.PI * (times * u + shift));

  const AIR = {
    /* vânt: două șuierături care urcă și coboară, peste un vuiet grav. Când bate mai tare, șuieră mai sus */
    wind: { vol: 0.5, rate: [0.85, 1.3], make: () =>
      airLoop(13, 2, (d, n, ch) => {
        const air = rough(n),
          swell = (u) => 0.5 + 0.28 * around(u, 2, 0.1) + 0.16 * around(u, 5, 0.4) + 0.06 * around(u, 11, 0.7);
        band(air, d, 0.07, (u) => 330 + 260 * swell(u) + 25 * around(u, 17, 0.2), (u) => 7 * swell(u) ** 1.6);
        band(air, d, 0.05, (u) => 610 + 420 * swell(u + 0.03) + 40 * around(u, 13, 0.6), (u) => 4.5 * swell(u + 0.03) ** 2.6);
        band(air, d, 0.9, (u) => 130 + 60 * swell(u + ch * 0.05), (u) => 1.6 * (0.4 + swell(u)));
      }) },
    /* ploaie: foșnetul des al mii de picături. Nicio picătură nu are notă, altfel pare apă care curge pe țeavă */
    rain: { vol: 0.34, rate: [1, 1], make: () =>
      airLoop(11, 2, (d, n) => {
        const air = rough(n);
        /* ploaia de departe: egală, fără valuri */
        band(air, d, 1.5, () => 600, () => 0.24);
        band(air, d, 1.4, () => 1700, () => 0.26);
        band(air, d, 1.2, () => 3600, () => 0.16);
        /* stropii de aproape: pocnete foarte scurte de zgomot, cele mai multe slabe */
        for (let k = 0; k < 11 * 900; k++) {
          const fall = 0.0003 + Math.random() * 0.0011,
            vol = 0.06 + 0.8 * Math.random() ** 7,
            soft = 0.25 + Math.random() * 0.6;
          let v = 0;
          grain(d, Math.floor(Math.random() * n), Math.round(fall * 6 * AIR_RATE), (t) => {
            v += soft * (Math.random() * 2 - 1 - v);
            return vol * v * Math.exp(-t / fall);
          });
        }
        /* stropi grei pe prelata și pe cabina camionului: bătăi surde */
        for (let k = 0; k < 11 * 22; k++) {
          const fall = 0.004 + Math.random() * 0.006,
            vol = 0.25 + 0.6 * Math.random() ** 3;
          let v = 0;
          grain(d, Math.floor(Math.random() * n), Math.round(fall * 6 * AIR_RATE), (t) => {
            v += 0.12 * (Math.random() * 2 - 1 - v);
            return vol * v * 2 * Math.exp(-t / fall) * Math.min(1, t * 2500);
          });
        }
        /* aerul înmoaie sunetele foarte înalte; altfel ploaia sâsâie ca un radio */
        for (let pass = 0; pass < 2; pass++) {
          let v = d[n - 1];
          for (let i = 0; i < n; i++) d[i] = v += 0.5 * (d[i] - v);
        }
      }) },
    /* zăpadă sub roți: un foșnet moale și înfundat, din mii de fulgi striviți, fără trosnituri tari */
    snow: { vol: 0.2, rate: [0.8, 1.12], make: () =>
      airLoop(9, 2, (d, n, ch) => {
        const air = rough(n),
          press = (u) => 1 + 0.12 * around(u, 7, ch * 0.3) + 0.08 * around(u, 23, 0.4);
        band(air, d, 1.3, () => 210, (u) => 0.3 * press(u));
        band(air, d, 1.5, () => 850, (u) => 0.13 * press(u));
        for (let k = 0; k < 9 * 420; k++) {
          const len = Math.round((0.006 + Math.random() * 0.016) * AIR_RATE),
            vol = 0.1 + 0.3 * Math.random() ** 3,
            soft = 0.12 + Math.random() * 0.22;
          let v = 0,
            w = 0;
          grain(d, Math.floor(Math.random() * n), len, (t, u) => {
            v += soft * (Math.random() * 2 - 1 - v);
            w += 0.05 * (v - w);
            return vol * (v - w) * Math.sin(Math.PI * u) ** 2;
          });
        }
      }) },
    /* bulgărele care se rostogolește: bubuit surd, cu valuri */
    ball: { vol: 0.75, rate: [0.8, 1.15], make: () =>
      airLoop(6, 1, (d, n) => {
        const air = rough(n);
        band(air, d, 0.9, () => 75, (u) => 1.5 + 0.7 * around(u, 14, 0));
        band(air, d, 1.2, () => 210, (u) => 0.35 + 0.22 * around(u, 14, 0.2));
        band(air, d, 1.4, () => 900, (u) => 0.05 + 0.03 * around(u, 28, 0.3));
      }) },
    /* roți pe drum: foșnet grav */
    road: { vol: 0.1, low: 320 },
  };
  const airs = {},
    airBuffers = {};
  /* tunetul: zeci de pocnete din lungul fulgerului, care ajung pe rând. Cele din urmă sunt tot mai înfundate.
     Aproape = întâi un trosnet, apoi bubuit. Departe = doar bubuitul care se rostogolește */
  const THUNDER = {
    make(near) {
      const n = Math.round(7 * AIR_RATE),
        buffer = ac.createBuffer(2, n, AIR_RATE);
      const claps = Array.from({ length: near ? 46 : 34 }, () => {
        const at = Math.random() ** (near ? 2 : 1.3) * 4.2;
        return { at, vol: (0.25 + Math.random()) * Math.exp(-at / (near ? 1.3 : 2)), fall: 0.12 + Math.random() * 0.5, rise: near && at < 0.3 ? 0.004 : 0.03 + Math.random() * 0.09 };
      });
      if (near) claps.push({ at: 0, vol: 2.4, fall: 0.35, rise: 0.003 }, { at: 0.09, vol: 1.6, fall: 0.3, rise: 0.003 });
      const power = new Float32Array(n);
      for (const c of claps) {
        const from = Math.round(c.at * AIR_RATE),
          to = Math.min(n, from + Math.round(c.fall * 7 * AIR_RATE));
        for (let i = from; i < to; i++) {
          const t = (i - from) / AIR_RATE;
          power[i] += c.vol * Math.min(1, t / c.rise) * Math.exp(-t / c.fall);
        }
      }
      let top = 0;
      const both = [0, 1].map((ch) => {
        const d = buffer.getChannelData(ch);
        let a = 0, b = 0, c = 0, e = 0;
        for (let i = 0; i < n; i++) {
          const t = i / AIR_RATE,
            r = Math.random() * 2 - 1,
            /* aerul lasă să treacă tot mai puține sunete înalte */
            cut = (near ? 190 + 900 * Math.exp(-t / 0.5) : 150 + 130 * Math.exp(-t / 1.2)) * 6.283 / AIR_RATE;
          a += cut * (r - a);
          b += cut * (a - b);
          c += 0.006 * (b - c); // scoate ce e prea grav pentru boxe
          e += 0.45 * (r - e);
          const crack = near ? e * 0.09 * Math.exp(-t / 0.16) * (Math.random() < 0.25 ? 2 : 0.5) : 0;
          d[i] = ((b - c * 0.6) / Math.sqrt(cut) + crack) * power[i] * Math.min(1, (7 - t) / 1.5);
          top = Math.max(top, Math.abs(d[i]));
        }
        return d;
      });
      for (const d of both) for (let i = 0; i < n; i++) d[i] = Math.tanh((d[i] / top) * 2.2) * 0.9;
      return buffer;
    },
  };
  AIR.thunderNear = { make: () => THUNDER.make(true) };
  AIR.thunderFar = { make: () => THUNDER.make(false) };
  /* far = 0 (chiar lângă tine) până la 1 (în zare) */
  function thunder(far) {
    if (silent()) return;
    const name = far < 0.45 ? 'thunderNear' : 'thunderFar';
    if (!airBuffers[name]) return prepare(name);
    const s = ac.createBufferSource(),
      q = gainTo(bus.world, S.thunder * CONFIG.storm.thunderLevel * (1 - far * 0.5));
    s.buffer = airBuffers[name];
    s.playbackRate.value = 0.86 + Math.random() * 0.26; // niciun tunet la fel
    s.connect(q);
    s.onended = () => q.disconnect();
    s.start();
  }

  /* calculează buclele pe rând, cu pauze între ele, ca jocul să nu se oprească din desenat */
  const waiting = new Set();
  function prepare(name) {
    if (!ac || waiting.has(name) || airBuffers[name] || (name === 'engine' && loopCache)) return;
    waiting.add(name);
    setTimeout(() => {
      if (name === 'engine') engineLoops();
      else airBuffers[name] = AIR[name].make();
      waiting.delete(name);
    }, 60 + waiting.size * 120);
  }
  /* amount = 0 (tace) până la 1. Se creează doar când e nevoie */
  function air(name, amount) {
    if (!ac) return;
    const d = AIR[name];
    let a = airs[name];
    if (!a) {
      if (amount <= 0) return;
      if (d.make && !airBuffers[name]) return prepare(name);
      a = airs[name] = { s: ac.createBufferSource(), q: gainTo(bus.world, 0), last: 0 };
      a.s.buffer = airBuffers[name] || noise;
      a.s.loop = true;
      if (d.low) {
        const f = ac.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = d.low;
        a.s.connect(f).connect(a.q);
      } else a.s.connect(a.q);
      a.s.start(0, Math.random());
    }
    if (Math.abs(a.last - amount) < 0.004 && (amount || !a.last)) return;
    a.last = amount;
    a.q.gain.setTargetAtTime(d.vol * amount, now(), 0.12);
    if (d.rate) a.s.playbackRate.setTargetAtTime(d.rate[0] + (d.rate[1] - d.rate[0]) * amount, now(), 0.35);
  }

  /* ---------- bipul de marșarier ---------- */
  let beepAt = 0,
    beepGate = null;
  function reverseBeep(on) {
    if (!ac) return;
    const n = now();
    if (!on) {
      if (beepGate) {
        beepGate.gain.setTargetAtTime(0, n, 0.01);
        const old = beepGate;
        setTimeout(() => old.disconnect(), 700);
        beepGate = null;
      }
      return;
    }
    if (!beepGate) {
      beepGate = gainTo(bus.world);
      beepAt = n + 0.02;
    }
    if (beepAt < n - 0.5) beepAt = n + 0.02; // după pauză nu recuperează bipurile pierdute
    while (beepAt < n + 0.15) {
      const q = gainTo(beepGate, 0),
        end = beepAt + S.beepOn;
      q.gain.setValueAtTime(0, beepAt);
      q.gain.linearRampToValueAtTime(S.beepLevel, beepAt + 0.008);
      q.gain.setValueAtTime(S.beepLevel, end - 0.015);
      q.gain.linearRampToValueAtTime(0, end);
      for (const [times, vol] of [[1, 1], [3, 0.12]]) {
        const o = ac.createOscillator();
        o.frequency.value = S.beepHz * times;
        o.connect(gainTo(q, vol));
        o.start(beepAt);
        o.stop(end);
      }
      beepAt = end + S.beepOff;
    }
  }

  /* ---------- lovituri: lemn, metal, sticlă, moale ----------
     power = cât de tare, 0-1. size = 1 pentru un obiect mijlociu; mai mare = mai grav */
  const HITS = {
    wood(d, v, k) {
      hiss(d, { f: 900, to: 300, len: 0.05, vol: v * 0.5 });
      tone(d, { f: 235 * k, to: 190 * k, len: 0.13, vol: v * 0.55 });
      tone(d, { f: 610 * k, to: 560 * k, len: 0.06, vol: v * 0.22 });
    },
    metal(d, v, k) {
      hiss(d, { f: 1600, to: 500, len: 0.04, vol: v * 0.25 });
      tone(d, { f: 150 * k, to: 110 * k, len: 0.16, vol: v * 0.5 });
      [[1, 0.42, 0.2], [2.32, 0.3, 0.13], [3.87, 0.2, 0.08], [5.21, 0.12, 0.05]].forEach(([m, len, g]) =>
        tone(d, { f: 340 * k * m, len, vol: v * g }),
      );
    },
    glass(d, v, k) {
      tone(d, { f: 260 * k, to: 200 * k, len: 0.07, vol: v * 0.3 });
      [[1, 0.22, 0.16], [1.52, 0.17, 0.1], [2.27, 0.1, 0.06]].forEach(([m, len, g]) =>
        tone(d, { f: 1750 * k * m, len, vol: v * g }),
      );
    },
    soft(d, v, k) {
      hiss(d, { f: 420, to: 160, len: 0.16, vol: v * 0.6, attack: 0.012 });
      tone(d, { f: 125 * k, to: 70 * k, len: 0.17, vol: v * 0.6, attack: 0.008 });
    },
  };
  const MAX_HITS = 6;
  let hits = [];
  function impact(material, power, size = 1) {
    if (silent()) return;
    const n = now();
    hits = hits.filter((h) => h.end > n);
    if (hits.length >= MAX_HITS) {
      /* la limită, o lovitură mai tare ia locul celei mai slabe */
      const weak = hits.reduce((a, b) => (a.power < b.power ? a : b));
      if (weak.power >= power) return;
      weak.q.gain.setTargetAtTime(0, n, 0.01);
      hits.splice(hits.indexOf(weak), 1);
    }
    const q = gainTo(bus.world),
      pitch = clamp(size, 0.4, 2.5) ** -0.35 * (0.95 + Math.random() * 0.1);
    HITS[material](q, S.impactLevel * (0.12 + 0.88 * clamp(power) ** 1.3), pitch);
    hits.push({ end: n + 0.35, power, q });
    setTimeout(() => q.disconnect(), 900);
  }

  /* ---------- restul efectelor ---------- */
  function duckMusic() {
    const g = bus.duck.gain,
      n = now();
    g.cancelScheduledValues(n);
    g.setTargetAtTime(0.3, n, 0.04);
    g.setTargetAtTime(1, n + 0.7, 0.5);
  }

  /* ---------- claxonul de TIR ----------
     Trei trompete cu aer. Fiecare pornește puțin mai jos și urcă până se umple cu aer, apoi vibrează aspru.
     Se aude cât ții apăsat, iar la final sunetul se pierde în depărtare. */
  const HORN = { shortest: 0.4, longest: 4 };
  /* notes = notele care sună împreună (Hz), bright = cât de ascuțit, rasp = cât de aspru */
  const TRUMPETS = { notes: [156, 196, 233], bright: 3000, rasp: 1 };
  let horn = null,
    hornWave = null,
    hornRoom = null;
  function hornOn() {
    if (silent() || horn) return;
    const kind = TRUMPETS;
    const n = now(),
      nodes = [];
    if (!hornWave) {
      /* armonicele unei trompete: slabe jos, puternice pe la 400-1.500 Hz, apoi tot mai slabe */
      const count = 26,
        re = new Float32Array(count),
        im = new Float32Array(count);
      for (let k = 1; k < count; k++) {
        const f = k * 190;
        im[k] = ((f / 420) ** 1.1 / (1 + (f / 420) ** 1.1)) * (1 / (1 + (f / 1500) ** 2.2)) * (k % 3 ? 1 : 0.75);
        re[k] = im[k] * 0.4 * (k % 2 ? 1 : -1);
      }
      hornWave = ac.createPeriodicWave(re, im);
      /* ecoul scurt al străzii */
      hornRoom = ac.createBuffer(2, ac.sampleRate * 1.1, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = hornRoom.getChannelData(ch);
        let y = 0;
        for (let i = 0; i < d.length; i++) {
          const t = i / ac.sampleRate;
          y += 0.22 * (Math.random() * 2 - 1 - y);
          d[i] = t < 0.018 ? 0 : y * Math.exp(-t / 0.2);
        }
      }
    }
    const out = gainTo(bus.world, 0.2),
      room = ac.createConvolver(),
      gate = gainTo(out, 0),
      low = ac.createBiquadFilter(),
      rasp = ac.createWaveShaper(),
      mixer = gainTo(rasp, 0.55);
    room.buffer = hornRoom;
    gate.connect(gainTo(room, 0.55));
    room.connect(out);
    rasp.curve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh(((i - 256) / 256) * 3 * kind.rasp + 0.25) - Math.tanh(0.25));
    rasp.connect(low);
    low.type = 'lowpass';
    low.Q.value = 0.5;
    low.connect(gate);
    /* aerul intră: se deschide sunetul */
    low.frequency.setValueAtTime(500, n);
    low.frequency.setTargetAtTime(kind.bright, n + 0.01, 0.05);
    gate.gain.setTargetAtTime(1, n, 0.022);
    const shake = ac.createBufferSource(),
      calm = ac.createBiquadFilter(),
      depth = ac.createGain();
    shake.buffer = noise;
    shake.loop = true;
    calm.type = 'lowpass';
    calm.frequency.value = 28;
    depth.gain.value = 160; // cât tremură înălțimea, în sutimi de semiton (zgomotul filtrat e foarte slab)
    shake.connect(calm).connect(depth);
    shake.start(n, Math.random());
    nodes.push(shake);
    const reeds = kind.notes.map((hz, i) => {
      const o = ac.createOscillator(),
        at = n + i * 0.013;
      o.setPeriodicWave(hornWave);
      o.frequency.setValueAtTime(hz * 0.9, at);
      o.frequency.setTargetAtTime(hz, at, 0.035);
      depth.connect(o.detune);
      o.connect(gainTo(mixer, [0.5, 0.42, 0.3, 0.26][i]));
      o.start(at);
      nodes.push(o);
      return { o, hz };
    });
    const breath = ac.createBufferSource(),
      b = ac.createBiquadFilter();
    breath.buffer = noise;
    breath.loop = true;
    b.type = 'bandpass';
    b.frequency.value = 1900;
    b.Q.value = 0.6;
    breath.connect(b).connect(gainTo(gate, 0.05));
    breath.start(n, Math.random());
    nodes.push(breath);
    horn = { n, shortest: HORN.shortest, out, gate, low, reeds, nodes, timer: setTimeout(hornOff, HORN.longest * 1000) };
  }
  function hornOff() {
    if (!horn) return;
    const { n, shortest, out, gate, low, reeds, nodes, timer } = horn,
      end = Math.max(now(), n + shortest);
    horn = null;
    clearTimeout(timer);
    gate.gain.setTargetAtTime(0, end, 0.045);
    low.frequency.setTargetAtTime(500, end, 0.06);
    for (const { o, hz } of reeds) o.frequency.setTargetAtTime(hz * 0.93, end, 0.07);
    for (const x of nodes) x.stop(end + 0.5);
    setTimeout(() => out.disconnect(), (end - now()) * 1000 + 2200);
  }

  /* ---------- înregistrări (js/samples.js) ----------
     Se desfac o dată, la pornirea sunetului. ready = gata toate */
  const clips = {};
  let ready = null;
  function loadClips(ctx) {
    ready = Promise.all(
      Object.entries(SAMPLES).map(async ([name, text]) => {
        try {
          clips[name] = await ctx.decodeAudioData(Uint8Array.from(atob(text), (c) => c.charCodeAt(0)).buffer);
        } catch (e) {
          /* fără sunetul acesta, dar jocul merge */
        }
      }),
    );
  }
  /* pitch = 1 cum e înregistrat; mai mic = mai grav. De fiecare dată puțin altfel, ca să nu pară copiat */
  function clip(name, vol, { at = 0, pitch = 1, vary = 0.05 } = {}) {
    if (!clips[name]) return;
    const s = ac.createBufferSource(),
      q = gainTo(bus.world, vol);
    s.buffer = clips[name];
    s.playbackRate.value = pitch * (1 + (Math.random() * 2 - 1) * vary);
    s.connect(q);
    s.onended = () => q.disconnect();
    s.start(now() + at);
  }
  let turn = 0; // sunetele de același fel vin pe rând

  const FX = {
    shatter() {
      duckMusic();
      const d = bus.world;
      hiss(d, { f: 2600, len: 0.22, vol: 0.28, type: 'highpass' });
      hiss(d, { f: 700, to: 250, len: 0.12, vol: 0.4 });
      for (let i = 0; i < 12; i++)
        tone(d, { f: 1900 + Math.random() * 3300, len: 0.08 + Math.random() * 0.16, vol: 0.07, at: i * 0.028 + Math.random() * 0.03 });
    },
    /* a căzut ceva din camion */
    lost() {
      tone(bus.world, { f: 520, to: 210, len: 0.38, vol: 0.2, type: 'triangle', attack: 0.02 });
    },
    airBrake() {
      const d = bus.world;
      hiss(d, { f: 5200, to: 2600, len: 0.6, vol: 0.42, type: 'bandpass', q: 0.8, attack: 0.012 });
      hiss(d, { f: 3600, to: 2400, len: 0.14, vol: 0.2, type: 'bandpass', q: 1, at: 0.62, attack: 0.008 });
      tone(d, { f: 120, to: 75, len: 0.07, vol: 0.16 });
    },
    /* peretele din spate se rabate */
    clank() {
      const d = bus.world;
      hiss(d, { f: 900, to: 300, len: 0.16, vol: 0.55 });
      for (const [f, at] of [[310, 0], [470, 0.01], [260, 0.15]]) tone(d, { f, to: f * 0.9, len: 0.22, vol: 0.14, type: 'triangle', at });
    },
    /* scârțâit de marfă */
    creak() {
      const f = 300 + Math.random() * 160,
        d = bus.world;
      for (let i = 0; i < 7; i++)
        hiss(d, { f: f * (1 + i * 0.05), len: 0.035, vol: 0.55, type: 'bandpass', q: 14, at: i * (0.034 + Math.random() * 0.008) });
    },
    meow() {
      clip('cat' + ((turn++ % 3) + 1), 0.4, { vary: 0.04 });
    },
    /* farurile se sting și se aprind la loc, radarul face poza */
    lampOff() {
      tone(bus.effects, { f: 900, to: 90, len: 0.4, vol: 0.12, type: 'sawtooth', attack: 0.004 });
      hiss(bus.effects, { f: 3200, to: 900, len: 0.14, vol: 0.3, type: 'bandpass' });
    },
    lampOn() {
      tone(bus.effects, { f: 440, len: 0.1, vol: 0.16, type: 'triangle' });
      tone(bus.effects, { f: 660, len: 0.2, vol: 0.16, type: 'triangle', at: 0.09 });
    },
    /* scânteia: farurile prind viață o clipă */
    spark() {
      hiss(bus.effects, { f: 4200, to: 1800, len: 0.09, vol: 0.3, type: 'bandpass', q: 2 });
      tone(bus.effects, { f: 520, to: 170, len: 0.5, vol: 0.09, type: 'triangle', attack: 0.004 });
    },
    /* somnul: trei note tot mai joase */
    yawn() {
      [330, 277, 220].forEach((f, i) => tone(bus.effects, { f, to: f * 0.94, len: 0.5, vol: 0.13, at: i * 0.26, attack: 0.06 }));
    },
    photo() {
      for (const at of [0, 0.09]) hiss(bus.effects, { f: 5200, len: 0.04, vol: 0.5, type: 'highpass', at });
      hiss(bus.effects, { f: 2400, to: 700, len: 0.3, vol: 0.18, type: 'bandpass', at: 0.13 });
    },
    /* acordul de la sosirea pianului */
    chord() {
      [0, 4, 7, 12, 16].forEach((n, i) => key(48 + n, 0.7, i * 0.06, 2.6));
    },
    /* trecerea la nivel: clopoțelul și trenul care trece */
    bell() {
      tone(bus.world, { f: 1180, len: 0.34, vol: 0.075, type: 'triangle' });
      tone(bus.world, { f: 1180 * 2.76, len: 0.16, vol: 0.022 });
    },
    train() {
      const d = bus.world;
      hiss(d, { f: 260, to: 700, len: 2.6, vol: 0.55, attack: 0.9 });
      hiss(d, { f: 1500, to: 800, len: 2.2, vol: 0.12, type: 'bandpass', q: 0.8, attack: 0.9 });
      for (let i = 0; i < 8; i++) for (const at of [0, 0.075]) hiss(d, { f: 420, to: 160, len: 0.07, vol: 0.4, at: 0.35 + i * 0.27 + at });
    },
    /* rafala se anunță: un fâșâit care crește */
    gust() {
      hiss(bus.effects, { f: 500, to: 1500, len: 1.5, vol: 0.3, type: 'bandpass', q: 1.2, attack: 0.9 });
    },
    /* bulgărele se sparge */
    snowBreak() {
      clip('snowBreak', 0.75);
    },
    coins() {
      [988, 1319, 1568].forEach((f, i) => {
        tone(bus.effects, { f, len: 0.22, vol: 0.13, at: i * 0.07, type: 'triangle' });
        tone(bus.effects, { f: f * 2.4, len: 0.08, vol: 0.035, at: i * 0.07 });
      });
    },
    fail() {
      [392, 349, 294].forEach((f, i) =>
        tone(bus.effects, { f, to: f * 0.97, len: 0.32, vol: 0.13, at: i * 0.2, type: 'triangle', attack: 0.015 }),
      );
    },
    /* pădurile: mistreți, scroafa, scânduri, apă (înregistrări), tort */
    grunt() {
      const first = turn++ % 3,
        name = (i) => 'boar' + (((first + i) % 3) + 1);
      clip(name(0), 0.34);
      clip(name(1), 0.17, { at: 0.35 + Math.random() * 0.2, pitch: 1.08 });
    },
    gruntLow() {
      clip('sow', 0.5, { vary: 0.03 });
    },
    crack() {
      clip('crack' + ((turn++ % 3) + 1), 0.6);
    },
    collapse() {
      duckMusic();
      clip('collapse', 0.7, { vary: 0.03 });
    },
    splash() {
      duckMusic();
      clip('splash', 0.7, { vary: 0.03 });
    },
    splat() {
      duckMusic();
      const d = bus.world;
      hiss(d, { f: 700, to: 200, len: 0.22, vol: 0.8, attack: 0.008 });
      hiss(d, { f: 1100, to: 350, len: 0.12, vol: 0.35, at: 0.12, attack: 0.01 });
      tone(d, { f: 170, to: 60, len: 0.24, vol: 0.5 });
    },
    click() {
      tone(bus.effects, { f: 620, to: 430, len: 0.05, vol: 0.12 });
    },
  };
  /* câte un clopoțel pentru fiecare stea */
  function stars(count) {
    if (silent()) return;
    for (let i = 0; i < count; i++) {
      const f = [659, 831, 988][i],
        at = 0.35 + i * 0.24;
      tone(bus.effects, { f, len: 0.55, vol: 0.13, at });
      tone(bus.effects, { f: f * 2, len: 0.3, vol: 0.06, at });
    }
  }
  /* ---------- pianul ----------
     o coardă: nota de bază și câteva armonice care se sting tot mai repede, plus ciocănelul */
  function key(n, vol, at = 0, len = 1.5) {
    const f = 440 * 2 ** ((n - 69) / 12),
      d = bus.effects;
    [[1, 0.3, 1], [2.002, 0.13, 0.7], [3.006, 0.07, 0.45], [4.02, 0.035, 0.3], [5.03, 0.018, 0.2]].forEach(([m, v, l]) => tone(d, { f: f * m, len: len * l, vol: vol * v, at, attack: 0.003 }));
    hiss(d, { f: 1800, len: 0.02, vol: vol * 0.1, at });
  }
  /* o melodie făcută pentru joc: la fiecare groapă se aude nota următoare, cu mâna stângă din 4 în 4 */
  const TUNE = [64, 67, 72, 71, 67, 69, 64, 62, 60, 64, 67, 69, 71, 67, 62, 64, 65, 69, 72, 76, 74, 72, 67, 69, 71, 74, 79, 76, 72, 67, 64, 60],
    LEFT = [48, 52, 45, 43, 41, 48, 43, 48];
  function piano(step, vol) {
    if (silent()) return;
    key(TUNE[step % TUNE.length], vol);
    if (step % 4 === 0) key(LEFT[(step / 4) % LEFT.length], vol * 0.8), key(LEFT[(step / 4) % LEFT.length] + 7, vol * 0.5);
  }
  function play(name) {
    if (!silent()) FX[name]();
  }

  /* ---------- muzica ---------- */
  let wanted = null,
    playing = null;
  const songs = new Map(); // cel mult 2 piese ținute în memorie
  function songBuffer(name) {
    let p = songs.get(name);
    if (!p) p = Music.render(name, ac);
    songs.delete(name);
    songs.set(name, p);
    if (songs.size > 2) songs.delete(songs.keys().next().value);
    return p;
  }
  function stopSong() {
    if (!playing) return;
    const { s, q } = playing;
    q.gain.setTargetAtTime(0, now(), 0.25);
    s.stop(now() + 1.5);
    playing = null;
  }
  async function refreshMusic() {
    if (!ac) return;
    const name = save.mute || !save.sound.music ? null : wanted;
    if (playing && playing.name === name) return;
    stopSong();
    if (!name) return;
    const mine = (playing = { name, s: { stop() {} }, q: gainTo(bus.duck, 0) });
    let buffer;
    try {
      buffer = await songBuffer(name);
    } catch (e) {
      songs.delete(name); // fără muzică, dar jocul merge
      if (playing === mine) playing = null;
      return;
    }
    if (playing !== mine) return;
    mine.s = ac.createBufferSource();
    mine.s.buffer = buffer;
    mine.s.loop = true;
    mine.s.connect(mine.q);
    mine.q.gain.setTargetAtTime(1, now(), 0.4);
    mine.s.start();
  }
  function music(name) {
    wanted = name;
    refreshMusic();
  }

  return {
    build, unlock, volumes, sleep, pauseWorld, silent, startEngine, prepare, air, thunder, reverseBeep, impact, hornOn, hornOff, play, piano, stars, music,
    effects: Object.keys(FX),
    materials: Object.keys(HITS),
    get ready() {
      return ready;
    },
    get context() {
      return ac;
    },
    get song() {
      return playing && playing.name;
    },
  };
})();

/* ==================== legătura cu jocul ==================== */

const hear = { motor: null, rpm: 0, load: 0, fast: false, still: 0, creak: 0 };
/* la nivel nou: nimic din cursa trecută nu se mai aude */
function soundReset() {
  if (hear.motor) hear.motor.stop();
  Object.assign(hear, { motor: null, rpm: 0, load: 0, fast: false, still: 0, creak: 1 });
  Sound.reverseBeep(false);
}

/* turația dorită: urcă în fiecare treaptă și cade la schimbare */
function wantedRpm() {
  const vmax = topSpeed();
  if (V < 0) return dirn < 0 ? 0.62 * Math.min(1, -V / (vmax * TRUCK.reverseShare)) : 0.05;
  const from = gear > 1 ? TRUCK.gears[gear - 2] : 0,
    to = gear < 5 ? TRUCK.gears[gear - 1] : 1,
    inGear = Math.max(0, Math.min(1, (V / vmax - from) / (to - from))),
    [low, high] = CONFIG.sound.gearRpm[gear - 1];
  return low + (high - low) * inGear;
}

/* se cheamă o dată pe cadru, din main.js */
function soundFrame(dt) {
  if (paused || !dt) return;
  /* cât încarci, se calculează sunetele de care are nevoie cursa */
  if (mode === 'load' && !Sound.silent()) {
    Sound.prepare('engine');
    if (TH[L.th].snow || L.endless) Sound.prepare('snow');
    if (L.wind || L.endless) Sound.prepare('wind');
    if (route.balls.length || L.endless) Sound.prepare('ball');
    if (TH[L.th].rain || L.endless) for (const name of ['rain', 'thunderNear', 'thunderFar']) Sound.prepare(name);
  }
  const driving = mode === 'drive',
    off = Sound.silent(),
    speed = Math.abs(V) / TRUCK.maxSpeed;

  if (hear.motor && (!driving || off)) {
    hear.motor.stop();
    hear.motor = null;
  } else if (!hear.motor && driving && !off) hear.motor = Sound.startEngine();
  if (hear.motor) {
    const pedal = !fin && !lift && !brk && ((gas && dirn > 0) || (rev && dirn < 0)),
      load = pedal ? (shiftT > 0 ? 0.15 : 1) : 0;
    /* fără gaz turația e mai jos; urcă repede, coboară lin, iar la schimbarea treptei cade scurt */
    const target = wantedRpm() * (pedal ? 1 : 0.8) + load * 0.07,
      time = target > hear.rpm ? 0.13 : shiftT > 0 ? 0.09 : 0.32;
    hear.rpm += (target - hear.rpm) * (1 - Math.exp(-dt / time));
    hear.load += (load - hear.load) * (1 - Math.exp(-dt / 0.12));
    /* o mică neregularitate, mai ales la ralanti */
    const wobble = 0.012 * Math.sin(T * 2.3) + 0.009 * Math.sin(T * 5.7 + 1);
    hear.motor.set(hear.rpm + wobble * (1 - hear.rpm) + 0.02, hear.load);
  }

  Sound.reverseBeep(driving && !off && !fin && dirn < 0 && (rev || V < -4));

  /* „pssst” după ce s-a oprit de tot */
  if (Math.abs(V) > 90) hear.fast = true;
  hear.still = Math.abs(V) < 4 ? hear.still + dt : 0;
  if (hear.fast && hear.still > 0.08) {
    hear.fast = false;
    if (driving || mode === 'end') Sound.play('airBrake');
  }

  /* scârțâit când camionul se leagănă cu marfa în el */
  hear.creak -= dt;
  if (driving && items.length && hear.creak < 0 && Math.abs(W) > 0.35) {
    hear.creak = 1.4 + Math.random() * 2;
    Sound.play('creak');
  }

  const th = TH[L.th],
    onRoad = driving && !off ? Math.min(1, speed) : 0;
  Sound.air('road', th.snow ? 0 : onRoad);
  Sound.air('snow', th.snow ? onRoad : 0);
  const ball = driving && !off && !wreck && chasing();
  Sound.air('ball', ball ? Math.max(0.12, Math.min(1, 1 - ballGap(ball) / 900)) : 0);
  Sound.air('wind', L.wind && driving && !off ? 0.18 + gust * 0.82 : 0);
  Sound.air('rain', th.rain && mode !== 'menu' && !off ? 1 : 0);
}

/* un obiect s-a lovit: imp vine din fizică (2 = abia atins, 10 = tare) */
function itemHit(o, imp) {
  if (mode === 'menu' || imp <= 2 || T - (o.heard ?? -1) < 0.09) return;
  o.heard = T;
  Sound.impact(o.def.mat, (imp - 2) / 9, o.b.mass / 3);
}

/* sunetul pornește la primul click sau prima tastă. touchend și click: pe iPhone doar ele îl pornesc la loc după ce ai plecat din joc */
for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(type, Sound.unlock, true);
addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('button');
  if (b && !b.disabled) Sound.play('click');
});
addEventListener('blur', () => Sound.sleep(true));
addEventListener('focus', () => Sound.sleep(false));
document.addEventListener('visibilitychange', () => Sound.sleep(document.hidden));
