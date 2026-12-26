/*
  music.js: muzica, compusă special pentru joc și scrisă aici ca note.

  O piesă are două părți de câte 8 măsuri: a și b. Se cântă așa: a, b, a, apoi a fără melodie, ca să se odihnească urechea.
  chords = acordurile, câte unul pe măsură („Dm7,G7” = două într-o măsură).
  Melodia are 8 semne pe măsură: o notă (e5), „-” = ține nota, „.” = pauză. | desparte măsurile.
  Tobele au tot 8 semne pe măsură: x = lovește, o = lovește încet, . = nimic.
  bpm = viteza. key = cu câte semitonuri se mută toată piesa. swing = cât de legănat e ritmul (0 = drept).
*/
const SONGS = {
  menu: {
    bpm: 88, key: -3, swing: 0.1, lead: 'mallet',
    kick: 'x...o...', snap: '..o...o.', shaker: 'o.o.o.o.',
    a: { chords: 'Cmaj7 F Cmaj7 F Am7 Dm7 G7 C',
      melody: 'g5 - - e5 . d5 e5 .|c5 - - a4 . c5 d5 .|e5 - - g5 . e5 b4 .|c5 - - - . . a4 b4|c5 - e5 - a5 - g5 .|f5 - d5 - a4 - d5 .|b4 - d5 - f5 e5 d5 .|e5 - - - c5 - . .' },
    b: { chords: 'Am7 Em7 F C Am7 Em7 F,G7 C',
      melody: 'a4 . c5 . e5 - d5 c5|b4 . d5 . g5 - e5 .|a5 - g5 f5 . c5 f5 .|e5 - - - . g4 c5 d5|e5 . c5 . a4 - c5 e5|g5 . e5 . b4 - . .|c5 - a4 c5 d5 - b4 d5|c5 - - - . . . .' },
  },
  city: {
    bpm: 96, key: -5, swing: 0.16, lead: 'mallet',
    kick: 'x..ox...', snap: '..x...x.', shaker: 'oxoxoxox',
    a: { chords: 'C Am7 Dm7 G7 C Am7 Dm7,G7 C',
      melody: 'e5 - g5 . a5 g5 e5 .|c5 - e5 . d5 c5 a4 .|d5 - f5 . a5 f5 d5 .|b4 - d5 . g4 - - .|e5 - g5 . c6 b5 g5 .|a5 - g5 e5 . c5 d5 e5|f5 - a5 . g5 f5 d5 b4|c5 - - . g4 . c5 .' },
    b: { chords: 'F Em7 Dm7 G7 F Em7 Dm7,G7 C',
      melody: 'a5 . c6 . a5 - f5 .|g5 . b5 . g5 - e5 .|f5 e5 d5 . f5 - a5 .|g5 - - . . d5 e5 f5|a5 . c6 . a5 - f5 .|g5 . e5 . b4 - d5 .|d5 - f5 . b4 - d5 .|c5 - - - . . . .' },
  },
  hills: {
    bpm: 100, key: -5, swing: 0.08, lead: 'flute',
    kick: 'x...x...', snap: '..o...o.', shaker: 'x.ox.oxo',
    a: { chords: 'C F C G C F C,G C',
      melody: 'c5 d5 e5 g5 - e5 d5 .|f5 - a5 - f5 - c5 .|e5 - c5 e5 g5 - - .|d5 - b4 d5 g4 - - .|c5 d5 e5 g5 - a5 g5 .|a5 - f5 a5 c6 - a5 .|g5 - e5 c5 d5 - b4 .|c5 - - . . . . .' },
    b: { chords: 'Am F C G Am F G C',
      melody: 'a5 - e5 - c5 - e5 .|f5 - c5 - a4 - c5 .|g5 - e5 g5 - e5 c5 .|d5 - - - . . b4 d5|e5 - a5 - e5 c5 - .|f5 a5 - f5 c5 - - .|g5 - f5 d5 b4 - d5 .|c5 - - - . . . .' },
  },
  winter: {
    bpm: 86, key: -2, swing: 0, lead: 'bell',
    kick: 'x.......', snap: '....o...', shaker: 'o.o.o.o.',
    a: { chords: 'Cmaj7 Em7 Fmaj7 G Cmaj7 Am7 Dm7 G7',
      melody: 'g5 . e5 . b5 - g5 .|g5 . d5 . b4 - - .|a5 . e5 . c5 - e5 .|d5 - - - . . g5 .|e5 . g5 . b5 - c6 .|a5 . g5 . e5 - c5 .|d5 . f5 . a5 - f5 .|d5 - b4 - g4 - . .' },
    b: { chords: 'F G Em7 Am7 F G C C',
      melody: 'c5 - f5 - a5 - g5 f5|g5 - d5 - b4 - d5 .|e5 - g5 - b5 - g5 .|a5 - - e5 - - c5 .|a4 - c5 - f5 - e5 .|d5 - g5 - f5 - d5 .|e5 - - - c5 - g4 .|c5 - - - . . . .' },
  },
  coast: {
    bpm: 102, key: -3, swing: 0, lead: 'mallet',
    kick: 'x..x..x.', snap: '..o..o..', shaker: 'xoxoxoxo',
    a: { chords: 'C Dm7 G7 C C Dm7 G7 C',
      melody: 'e5 . . g5 . . e5 g5|f5 . . d5 . a4 d5 .|f5 . . d5 . b4 d5 f5|e5 - - . . . g4 c5|e5 . . g5 . . c6 g5|a5 . . f5 . d5 f5 .|g5 . . f5 . d5 b4 .|c5 - - . . . . .' },
    b: { chords: 'F C G7 C F C Dm7,G7 C',
      melody: 'a5 - . f5 . a5 c6 .|g5 - . e5 . c5 e5 .|d5 - . f5 . g5 f5 d5|e5 - - - . . . .|a5 - . f5 . c5 f5 a5|g5 - . e5 . g4 c5 .|d5 - . f5 b4 - d5 .|c5 - - . . . . .' },
  },
  night: {
    bpm: 85, key: -4, swing: 0.2, lead: 'flute',
    kick: 'x..o.x..', snap: '..x...x.', shaker: 'o.oo.oo.',
    a: { chords: 'Dm7 G7 Cmaj7 Am7 Dm7 G7 Cmaj7 Am7',
      melody: 'a4 - d5 . f5 - e5 d5|b4 - - . . d5 f5 .|e5 - g5 - - e5 b4 .|c5 - - - . . . .|a5 - f5 . d5 - f5 .|g5 - f5 d5 . b4 - .|e5 - - b4 . c5 e5 .|a4 - - - . . . .' },
    b: { chords: 'Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Dm7,G7 Cmaj7',
      melody: 'c5 . e5 . a5 - - g5|g5 . e5 . d5 - b4 .|a4 . c5 . f5 - - e5|e5 - - - . g4 b4 .|c5 . e5 . a5 - c6 .|b5 - g5 . e5 - d5 .|f5 - d5 . b4 - g4 .|c5 - - - . . . .' },
  },
};

const Music = (() => {
  const RATE = 24000; // destul pentru sunete moi și ocupă puțină memorie
  const STEPS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const KINDS = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] };
  const FORM = ['a', 'b', 'a', 'rest'];
  const hz = (note) => 440 * 2 ** ((note - 69) / 12);
  const noteNumber = (name) => 12 * (+name[1] + 1) + STEPS[name[0]];
  function chordNotes(name) {
    const root = STEPS[name[0].toLowerCase()];
    return KINDS[name.slice(1)].map((n) => root + n);
  }

  /* transformă o piesă într-o listă de note: { type, at, len, note, vol }, cu timpul în secunde */
  function score(name) {
    const s = SONGS[name],
      beat = 60 / s.bpm,
      half = beat / 2,
      out = [];
    const time = (bar, n) => bar * 4 * beat + n * half + (n % 2 ? s.swing * half : 0);
    const add = (type, at, len, note, vol) => out.push({ type, at, len, note, vol });
    FORM.forEach((part, p) => {
      const section = s[part] || s.a,
        bars = section.melody.split('|');
      section.chords.split(' ').forEach((group, i) => {
        const bar = p * 8 + i,
          chords = group.split(',');
        chords.forEach((c, j) => {
          const from = j * 4,
            beats = 4 / chords.length,
            notes = chordNotes(c),
            root = 36 + ((notes[0] + s.key + 24) % 12);
          /* acordul, strâns în jurul lui do central, ca trecerile să fie line */
          for (const n of notes) add('pad', time(bar, from), beats * beat, 54 + ((n + s.key + 24 - 54 + 60) % 12), 0.05);
          add('bass', time(bar, from), beat * 0.9, root, 0.3);
          add('bass', time(bar, from + 3), half * 0.9, root + (chords.length > 1 ? 0 : 7), 0.18);
          if (chords.length === 1) add('bass', time(bar, 4), beat * 0.9, root, 0.25);
          /* în partea de odihnă, acordul se desface în note rare */
          if (part === 'rest')
            for (let n = 0; n < beats * 2; n += 2)
              add('pluck', time(bar, from + n), beat, 60 + ((notes[(n / 2) % notes.length] + s.key + 24) % 12), 0.07);
        });
        for (let n = 0; n < 8; n++) {
          for (const drum of ['kick', 'snap', 'shaker']) {
            const hit = s[drum][n];
            if (hit !== '.') add(drum, time(bar, n), 0, 0, hit === 'x' ? 1 : 0.55);
          }
        }
        if (part === 'rest') return;
        const marks = bars[i].split(' ');
        marks.forEach((m, n) => {
          if (m === '-' || m === '.') return;
          let end = n + 1;
          while (marks[end] === '-') end++;
          add(s.lead, time(bar, n), (end - n) * half, noteNumber(m) + s.key, n % 4 ? 0.17 : 0.2);
        });
      });
    });
    return { notes: out, length: FORM.length * 8 * 4 * beat };
  }

  /* ---------- instrumentele ----------
     Fiecare strat al unei note: wave (sine sau triangle), mul = de câte ori frecvența notei, vol,
     attack = cât durează până se aude plin, fall = cât de repede se stinge (fără fall = ține cât nota).
     low = taie ce e mai ascuțit de atât. pan = stânga (-1) sau dreapta (1). echo = are ecou */
  const VOICES = {
    mallet: { low: 3200, pan: 0.12, echo: true, layers: [
      { wave: 'sine', mul: 1, vol: 1, attack: 0.006, fall: 0.28 },
      { wave: 'sine', mul: 4, vol: 0.16, attack: 0.003, fall: 0.04 }] },
    pluck: { low: 3200, pan: 0.12, echo: true, layers: [{ wave: 'sine', mul: 1, vol: 1, attack: 0.01, fall: 0.35 }] },
    bell: { low: 3200, pan: 0.12, echo: true, layers: [
      { wave: 'sine', mul: 1, vol: 0.8, attack: 0.004, fall: 0.5 },
      { wave: 'sine', mul: 2.76, vol: 0.12, attack: 0.003, fall: 0.12 }] },
    flute: { low: 3200, pan: 0.12, echo: true, layers: [
      { wave: 'triangle', mul: 1, vol: 0.7, attack: 0.045 },
      { wave: 'sine', mul: 2, vol: 0.08, attack: 0.06 }] },
    pad: { low: 900, pan: -0.18, layers: [
      { wave: 'triangle', mul: 0.998, vol: 1, attack: 0.12 },
      { wave: 'triangle', mul: 1.003, vol: 1, attack: 0.16 }] },
    bass: { low: 420, pan: 0, layers: [
      { wave: 'sine', mul: 1, vol: 1, attack: 0.012 },
      { wave: 'triangle', mul: 2, vol: 0.35, attack: 0.012 }] },
  };
  const DRUMS = {
    kick: { len: 0.35, vol: 0.32, pan: 0 },
    snap: { len: 0.12, vol: 0.22, pan: 0.1 },
    shaker: { len: 0.06, vol: 0.035, pan: 0.25 },
  };
  /* o notă întreagă, ca șir de numere */
  function noteSamples(voice, note, len) {
    const v = VOICES[voice],
      longest = Math.max(...v.layers.map((l) => (l.fall ? l.attack + l.fall * 6 : len + 0.45))),
      out = new Float32Array(Math.ceil(longest * RATE));
    for (const l of v.layers) {
      const step = (hz(note) * l.mul) / RATE,
        rise = l.attack * RATE,
        from = l.fall ? rise : Math.max(rise, len * RATE),
        keep = Math.exp(-1 / ((l.fall || 0.08) * RATE));
      let env = 1;
      for (let i = 0; i < out.length; i++) {
        const p = (i * step) % 1,
          w = l.wave === 'sine' ? Math.sin(2 * Math.PI * p) : 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5);
        if (i > from) env *= keep;
        out[i] += w * l.vol * env * Math.min(1, i / rise);
      }
    }
    soften(out, v.low);
    return out;
  }
  function soften(out, low) {
    const k = 1 - Math.exp((-2 * Math.PI * low) / RATE);
    let y = 0,
      z = 0;
    for (let i = 0; i < out.length; i++) {
      y += k * (out[i] - y);
      out[i] = z += k * (y - z);
    }
    /* capătul coboară la zero, ca să nu pocnească */
    const edge = Math.min(200, out.length);
    for (let i = 0; i < edge; i++) out[out.length - 1 - i] *= i / edge;
  }
  function drumSamples(name) {
    const d = DRUMS[name],
      out = new Float32Array(Math.ceil(d.len * RATE));
    let phase = 0,
      y = 0;
    for (let i = 0; i < out.length; i++) {
      const t = i / RATE;
      if (name === 'kick') {
        phase += (48 + 57 * Math.exp(-t / 0.03)) / RATE;
        out[i] = Math.sin(2 * Math.PI * phase) * Math.exp(-t / 0.07) * Math.min(1, t / 0.004);
      } else {
        const x = Math.random() * 2 - 1;
        y += (name === 'snap' ? 0.4 : 0.7) * (x - y);
        out[i] = (x - y) * Math.exp((-t * 5) / d.len) * Math.min(1, t / 0.001);
      }
    }
    if (name !== 'kick') soften(out, name === 'snap' ? 2600 : 8000);
    return out;
  }

  /*
    Cântă piesa în memorie, gata de pus în buclă. Fiecare notă se calculează o singură dată, apoi se adună
    la locul ei. Ce trece de capătul piesei se pune la început, deci bucla nu are întrerupere.
    Lucrează câte puțin și lasă jocul să deseneze între timp.
  */
  async function render(name, ctx) {
    const { notes, length } = score(name),
      loop = Math.round(length * RATE),
      buffer = ctx.createBuffer(2, loop, RATE),
      left = buffer.getChannelData(0),
      right = buffer.getChannelData(1),
      echo = (60 / SONGS[name].bpm) * 0.75,
      cache = new Map();
    function mix(s, at, vol, pan) {
      const l = vol * Math.cos(((pan + 1) * Math.PI) / 4),
        r = vol * Math.sin(((pan + 1) * Math.PI) / 4);
      let j = Math.round(at * RATE) % loop;
      for (let i = 0; i < s.length; i++) {
        left[j] += s[i] * l;
        right[j] += s[i] * r;
        if (++j === loop) j = 0;
      }
    }
    let since = performance.now();
    for (const n of notes) {
      const drum = DRUMS[n.type],
        voice = VOICES[n.type],
        key = n.type + n.note + '/' + n.len.toFixed(3);
      let s = cache.get(key);
      if (!s) cache.set(key, (s = drum ? drumSamples(n.type) : noteSamples(n.type, n.note, n.len)));
      const vol = n.vol * (drum ? drum.vol : 1);
      mix(s, n.at, vol, (drum || voice).pan);
      if (voice && voice.echo) {
        mix(s, n.at + echo, vol * 0.2, -0.4);
        mix(s, n.at + echo * 2, vol * 0.07, 0.4);
      }
      if (performance.now() - since > 5) {
        await new Promise((ok) => setTimeout(ok, 4));
        since = performance.now();
      }
    }
    return buffer;
  }
  return { render, score, names: Object.keys(SONGS) };
})();
