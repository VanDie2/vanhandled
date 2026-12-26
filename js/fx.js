/*
  fx.js: efectele: praf, fum, scântei, cioburi, monede, urme de frână, cadrul încetinit la spargere,
  turtirea obiectelor și fața șoferului. Nimic de aici nu schimbă fizica sau banii.
  Cifrele sunt în config.js, la look.
*/
const LOOK = CONFIG.look;

/* cine și-a cerut mai puțină mișcare în setările telefonului sau ale calculatorului nu vede cadrul tremurând */
const calmSystem = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => calmSystem.matches;

/* numere la întâmplare separate, ca efectele să nu schimbe nimic din mersul jocului */
let fxSeed = 1;
const fr = () => {
  fxSeed = (fxSeed * 16807) % 2147483647;
  return fxSeed / 2147483647;
};
const spread = (n) => (fr() - 0.5) * 2 * n;

/* fx = particulele. skids = urmele de frână. wheelMud și noseDirt = cât noroi e pe roata din spate, pe cea din față și pe bot (0-1)
   face = ce simte șoferul. slowT = cât mai ține cadrul încetinit. dip = cât s-a lăsat camionul la încărcare
   perched = porumbeii: pe ce stâlp stă fiecare și când a zburat */
let fx = [],
  skids = [],
  skidOn = false,
  wheelMud = [0, 0],
  noseDirt = 0,
  slowT = 0,
  dip = 0,
  dipV = 0,
  roll = [0, 0],
  smoke = 0,
  dust = 0,
  perched = new Map();
const face = { mood: 'calm', until: 0, back: 0, jump: 0 };

function fxReset() {
  fx = [];
  skids = [];
  skidOn = false;
  wheelMud = [0, 0];
  noseDirt = slowT = dip = dipV = smoke = dust = 0;
  /* câțiva porumbei, după lungimea drumului, dar cel puțin 2. Pe ploaie și noaptea nu stau pe stâlpi */
  perched.clear();
  const th = TH[L.th],
    n = th.rain || th.night || th.sea ? 0 : Math.min(4, Math.max(2, Math.round(roadLen / LOOK.pigeonEvery)));
  for (let i = 0; i < n; i++) perched.set(Math.round((roadLen * (i + 0.45)) / n / 420), 0);
  Object.assign(face, { mood: 'calm', until: 0, back: 0, jump: 0 });
}
function feel(mood, seconds) {
  /* spaima trece înaintea zâmbetului */
  if (mood === 'happy' && face.mood === 'scared' && T < face.until) return;
  face.mood = mood;
  face.until = T + seconds;
}

/* ---------- particule ----------
   kind: puff (praf, fum), spark (scânteie), shard (ciob), bit (așchie, confetti), coin (monedă) */
function spawn(p) {
  if (fx.length >= LOOK.maxParticles) return;
  p.t = 0;
  fx.push(p);
}
function puff(x, y, vx, vy, r, color, life = 0.7, a = 0.5) {
  spawn({ kind: 'puff', x, y, vx, vy, r, color, life, a });
}
function sparks(x, y, n, vx = 0) {
  for (let i = 0; i < n; i++)
    spawn({ kind: 'spark', x, y, vx: vx + spread(330), vy: 60 + fr() * 330, life: 0.22 + fr() * 0.25, g: 900 });
}

/* un strop de noroi sau de apă */
function drop0(x, y, vx, vy, color, s) {
  spawn({ kind: 'drop', x, y, vx, vy, life: 0.75, g: 900, s, color });
}

/* o lovitură a marfei: turtire, așchii, scântei. at = locul din lume, dacă nu mai e în camion */
function fxHit(o, imp, at) {
  if (mode === 'menu') return;
  if (imp > 1.6 && !calm()) o.squash = Math.max(o.squash || 0, Math.min(LOOK.squash, imp * 0.022));
  if (mode === 'load' && imp > 2) {
    dipV += Math.min(75, imp * o.b.mass * 7);
    const p = toWorld(o.b.position),
      hw = o.def.r || o.def.w / 2,
      hh = o.def.r || o.def.h / 2;
    if (o.b.position.y > -hh - 12)
      for (let i = 0; i < 8; i++) {
        const side = i % 2 ? 1 : -1;
        puff(p.x + side * hw * (0.5 + fr() * 0.5), p.y - hh + 3, side * (40 + fr() * 60), 12 + fr() * 25, 6 + fr() * 5, 'dust', 0.5, 0.6);
      }
  }
  if (mode === 'load') return;
  const limit = o.def.frag || LOOK.wearHit;
  if (imp > limit * 0.62) o.wear = 1;
  if (imp > 4.5) {
    const p = at || toWorld(o.b.position);
    if (o.def.mat === 'metal') sparks(p.x, p.y, 7, V * 0.7);
    if (o.def.mat === 'wood')
      for (let i = 0; i < 4; i++)
        spawn({ kind: 'bit', x: p.x, y: p.y, vx: V + spread(130), vy: 60 + fr() * 120, life: 0.7, g: 600, s: 5, a: fr() * 6, w: spread(9), color: '#e2b176' });
    feel('scared', 0.7);
  }
}
/* s-a spart ceva: cioburi și cadru încetinit */
function fxBreak(o, at) {
  if (!calm()) slowT = LOOK.slowTime;
  feel('scared', 1.6);
  face.back = 1.1;
  shake = Math.max(shake, 6);
  const colors = { aquarium: ['#d7f1f7', '#4fb3d9', '#a8e2f2'], sharkTank: ['#d7f1f7', '#4fb3d9', '#a8e2f2'], lamp: ['#ffd873', '#fff3df', '#e0a13f'] }[o.k] || ['#d7f1f7', '#66c3dd', '#8d8799', '#fff'];
  /* din acvariu țâșnește apa */
  if (o.k === 'aquarium') for (let i = 0; i < 12; i++) drop0(at.x + spread(30), at.y, V + spread(170), 120 + fr() * 220, '#58bbdf', 2.5 + fr() * 2.5);
  for (let i = 0; i < 26; i++)
    spawn({ kind: 'shard', x: at.x + spread(30), y: at.y + spread(18), vx: V + spread(260), vy: 40 + fr() * 330, life: 0.7 + fr() * 0.5, g: 800, s: 5 + fr() * 8, a: fr() * 6, w: spread(12), color: colors[i % colors.length] });
  sparks(at.x, at.y, 10, V);
}
/* suspensia a ajuns la capăt */
let bumpT = -1;
function fxBump(F) {
  if (T - bumpT < 0.25) return;
  bumpT = T;
  feel('scared', 0.9);
  face.jump = 1;
  AX.forEach((ax, i) => {
    const x = X + ax,
      y = H(x) + 6;
    if (gaps[i] > 58) return;
    sparks(x + 30, y + 12, 6, V * 0.6);
    for (let n = 0; n < 6; n++) puff(x + spread(26), y, V * 0.3 + spread(90), 20 + fr() * 50, 9 + fr() * 8, TH[L.th].snow ? 'snow' : 'dust', 0.7, 0.6);
  });
}
/* livrare: monede care zboară spre bara de sus. from = locuri din lume */
function fxDeliver(from, confetti) {
  feel('happy', 4);
  from.forEach((p, i) => {
    for (let n = 0; n < 5; n++)
      spawn({ kind: 'coin', x: p.x + spread(16), y: p.y + spread(10), vx: V * 0.75 + spread(120), vy: 230 + fr() * 170, life: 0.95 + n * 0.09 + i * 0.05, g: 520, a: fr() * 6 });
  });
  if (confetti)
    for (let i = 0; i < 36; i++)
      spawn({ kind: 'bit', x: roadLen - 90 + spread(20), y: H(roadLen - 90) + 175, vx: spread(230), vy: 60 + fr() * 220, life: 1.7 + fr() * 0.7, g: 260, s: 8, a: fr() * 6, w: spread(8), color: ['#e4483a', '#ffc93c', '#4fb3d9', '#6bcabc', '#fff'][i % 5] });
}

/* dacă dispozitivul nu ține pasul 3 secunde, desenul se simplifică singur până la închiderea paginii:
   rezoluție normală, fără tufișuri în față, rufe, ferestre aprinse, balon și pete pe asfalt */
let slowSum = 0,
  slowN = 0,
  slowRow = 0;
function watchSpeed(d) {
  if (lite === 2 || mode !== 'drive' || paused || !d || !LOOK.lightBelow) return;
  slowSum += d;
  if (++slowN < 30 || slowSum < 1.5) return;
  /* de două ori la rând: o singură poticnire, la pornire, nu strică desenul */
  slowRow = slowN / slowSum < LOOK.lightBelow ? slowRow + 1 : 0;
  if (slowRow > 1) {
    slowRow = 0;
    lite = lite ? 2 : 1;
    sprites = {};
    size();
  }
  slowSum = slowN = 0;
}

/* cât de repede curge timpul: încetinește o clipă la spargere, apoi revine */
function timeRate(d) {
  guideFrame();
  if (slowT <= 0) return 1;
  slowT -= d;
  return slowT > 0 ? LOOK.slowRate : 1;
}

/* noroiul se ia doar din gropile cu noroi (iarna, zăpada de pe drum), apoi se scutură încet pe asfalt */
let splash = [0, 0];
function getDirty(speed, ground) {
  const go = speed * DT,
    th = TH[L.th];
  AX.forEach((ax, i) => {
    const x = X + ax,
      inMud = ground[i] && route.mud.some((m) => x > m.a - 12 && x < m.b + 12);
    if (th.snow) {
      wheelMud[i] = Math.min(0.6, wheelMud[i] + go / 5000);
      noseDirt = Math.min(0.4, noseDirt + go / 9000);
    } else if (inMud) {
      wheelMud[i] = Math.min(1, wheelMud[i] + go / 210);
      if (i) noseDirt = Math.min(1, noseDirt + go / 420);
    } else wheelMud[i] = Math.max(Math.min(wheelMud[i], 0.3), wheelMud[i] - go / 9000);
    /* stropi: noroi din gropi, apă pe ploaie */
    if (!ground[i] || (!inMud && !th.rain)) return;
    splash[i] += (go / (inMud ? 9 : 34)) * Math.min(1.5, speed / 250);
    while (splash[i] > 1) {
      splash[i]--;
      const back = -Math.sign(V),
        y = H(x) + 5;
      if (inMud) drop0(x + spread(16), y, V * 0.35 + back * fr() * 190 + spread(60), 70 + fr() * (90 + speed * 0.45), th.snow ? '#fff' : MUDS.mud[Math.floor(fr() * 3)], 1.6 + fr() * 2.6);
      else drop0(x + back * 18, y, V * 0.3 + back * fr() * 130, 50 + fr() * (40 + speed * 0.3), '#cfe3ee', 1.2 + fr() * 1.6);
    }
  });
}

/* ---------- la fiecare pas de fizică ---------- */
function fxStep() {
  roll[0] = roll[1] = X / WR;
  /* arcul de la încărcare */
  dipV += (-dip * 260 - dipV * 13) * DT;
  dip += dipV * DT;
  for (const o of items) if (o.squash) o.squash = Math.max(0, o.squash - DT * 0.75);
  for (const d of debris) if (d.o.squash) d.o.squash = Math.max(0, d.o.squash - DT * 0.75);
  if (T > face.until && face.mood !== 'calm') face.mood = 'calm';
  face.jump = Math.max(0, face.jump - DT * 3);
  face.back = Math.max(0, face.back - DT);

  if (mode === 'drive') {
    const speed = Math.abs(V),
      ground = gaps.map((q) => q < 68);
    /* fum la eșapament: puțin la ralanti, mai mult la gaz */
    smoke += DT * (gas ? 13 : 4);
    if (smoke > 1 && !wreck) {
      smoke = 0;
      const p = toWorld({ x: BED0 - 20, y: 27 });
      puff(p.x, p.y, V * 0.45 - 45 - fr() * 30, 18 + fr() * 22, 5 + fr() * 4, shiftT > 0 ? 'soot' : 'smoke', 0.9, gas ? 0.5 : 0.3);
    }
    /* praf la roți */
    dust += (DT * speed) / 34;
    if (dust > 1 && speed > 60) {
      dust = 0;
      const i = fr() < 0.7 ? 0 : 1;
      if (ground[i]) puff(X + AX[i] - Math.sign(V) * 20, H(X + AX[i]) + 4, V * 0.35 + spread(20), 10 + fr() * 28, 6 + fr() * 6, TH[L.th].snow ? 'snow' : 'dust', 0.75, 0.35 + (speed / 560) * 0.45);
    }
    getDirty(speed, ground);
    /* urme de frână */
    const skid = brk && speed > 130 && ground[0];
    if (skid) {
      if (!skidOn) {
        skids.push({ a: X, b: X });
        if (skids.length > 12) skids.shift();
      }
      skids[skids.length - 1].b = X;
      if (fr() < 0.12) puff(X + AX[0], H(X + AX[0]) + 5, V * 0.5, 14, 8, 'smoke', 0.6, 0.45);
    }
    skidOn = skid;
  }
  for (const p of fx) {
    p.t += DT;
    p.vy -= (p.g || 0) * DT;
    if (p.kind === 'puff') {
      const k = 1 - 2.2 * DT;
      p.vx *= k;
      p.vy *= k;
      p.r += 15 * DT;
    }
    p.x += p.vx * DT;
    p.y += p.vy * DT;
    if (p.w) p.a += p.w * DT;
    if (p.kind === 'drop' && p.vy < 0 && p.y < H(p.x) - 6) p.t = p.life;
    /* cioburile și așchiile sar o dată de pe drum */
    if ((p.kind === 'shard' || p.kind === 'spark') && p.vy < 0) {
      const y = H(p.x) + 2;
      if (p.y < y) {
        p.y = y;
        p.vy *= -0.35;
        p.vx *= 0.7;
      }
    }
  }
  if (fx.length && fx.some((p) => p.t >= p.life)) fx = fx.filter((p) => p.t < p.life);
}

/* ---------- desenul efectelor ---------- */
const PUFF = { snow: '#f4fafd', sand: '#f2d796', dust: '#e6d9c3', smoke: '#d3d0d6', soot: '#6a6472' };
/* un norișor moale, desenat o singură dată */
const puffSprite = (kind) =>
  sprite('puff' + kind, 64, 64, 1, (c) => {
    const q = c.createRadialGradient(32, 32, 6, 32, 32, 31);
    q.addColorStop(0, PUFF[kind]);
    q.addColorStop(0.55, PUFF[kind]);
    q.addColorStop(1, PUFF[kind] + '00');
    c.fillStyle = q;
    c.fillRect(0, 0, 64, 64);
  });
function drawFx(wx, wy) {
  for (const p of fx) {
    const x = wx(p.x),
      y = wy(p.y),
      left = 1 - p.t / p.life;
    if (p.kind === 'coin') continue;
    if (p.kind === 'text') {
      /* cât a pierdut un obiect din starea lui */
      g.globalAlpha = Math.min(1, left * 2.2);
      g.font = `800 ${p.hurt ? 24 : 18}px ${FONT}`;
      g.textAlign = 'center';
      g.lineWidth = 4;
      g.lineJoin = 'round';
      g.strokeStyle = 'rgba(16,14,24,.8)';
      g.strokeText(p.text, x, y);
      g.fillStyle = p.hurt ? '#ff6b57' : '#ffd37a';
      g.fillText(p.text, x, y);
      continue;
    }
    if (p.kind === 'note') {
      g.globalAlpha = Math.min(1, (p.life - p.t) * 2.4);
      note(g, wx(p.x), wy(p.y), p.s / 12, p.color);
      g.globalAlpha = 1;
      continue;
    }
    if (p.kind === 'drop') {
      /* stropul se lungește în direcția în care zboară */
      g.globalAlpha = Math.min(1, left * 3);
      g.fillStyle = p.color;
      g.beginPath();
      g.ellipse(x, y, p.s * (1 + Math.min(1.2, Math.hypot(p.vx - V * 0.5, p.vy) / 300)), p.s * 0.8, Math.atan2(-p.vy, p.vx - V * 0.5), 0, 7);
      g.fill();
      continue;
    }
    if (p.kind === 'puff') {
      g.globalAlpha = p.a * left;
      g.drawImage(puffSprite(p.color), x - p.r, y - p.r, p.r * 2, p.r * 2);
    } else if (p.kind === 'spark') {
      g.globalAlpha = Math.min(1, left * 2);
      g.strokeStyle = left > 0.5 ? '#fff3b0' : '#ffab3d';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - (p.vx - V * 0.6) * 0.035, y + p.vy * 0.035);
      g.stroke();
    } else {
      g.globalAlpha = Math.min(1, left * 3);
      g.save();
      g.translate(x, y);
      g.rotate(p.a);
      g.fillStyle = p.color;
      if (p.kind === 'shard') {
        g.beginPath();
        g.moveTo(-p.s, p.s * 0.6);
        g.lineTo(p.s * 0.2, -p.s);
        g.lineTo(p.s * 0.8, p.s * 0.5);
        g.closePath();
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 1.2;
        g.stroke();
      } else g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      g.restore();
    }
  }
  g.globalAlpha = 1;
}
/* monedele: sar din marfă, apoi zboară spre bara de sus. toScreen = din lume pe ecran */
function drawCoins(toScreen) {
  for (const p of fx) {
    if (p.kind !== 'coin') continue;
    const u = p.t / p.life,
      e = u < 0.35 ? 0 : Math.pow((u - 0.35) / 0.65, 2),
      s = toScreen(p.x, p.y),
      x = s.x + (CW / 2 - s.x) * e,
      y = s.y + (38 - s.y) * e,
      r = 11 * Math.min(1.3, cam.s) * (1 - e * 0.35);
    g.save();
    g.translate(x, y);
    g.scale(Math.max(0.18, Math.abs(Math.cos(p.a + T * 9))), 1);
    circ(g, 0, 0, r, '#ffc93c', 2.5);
    circ(g, 0, 0, r * 0.6, '#ffe28a', 0);
    g.restore();
  }
}
/* urmele de frână, pe drum */
function drawSkids(wx, wy, l, r) {
  g.strokeStyle = 'rgba(30,24,38,.45)';
  g.lineWidth = 5;
  for (const s of skids)
    for (const ax of AX) {
      const a = Math.max(l, wx(Math.min(s.a, s.b) + ax)),
        b = Math.min(r, wx(Math.max(s.a, s.b) + ax));
      if (b - a < 3) continue;
      g.beginPath();
      for (let x = a; x < b + 10; x += 10) {
        const q = Math.min(x, b);
        x === a ? g.moveTo(q, wy(landY(q + X)) + 7) : g.lineTo(q, wy(landY(q + X)) + 7);
      }
      g.stroke();
    }
}
