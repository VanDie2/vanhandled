/*
  truck.js: șoferul, roțile, umbra și tot ce se mișcă la mașină. Cum arată fiecare mașină e în rigs.js.
  Totul e în sistemul camionului: x = 0 la mijloc, y = 0 la podea, minus = în sus. Lumina vine din stânga-sus.
*/
const CAB = BED1 + 5; // peretele din spate al cabinei
/* nuanțele vopselei, după culoarea aleasă în garaj */
const paints = {};
function paintNow() {
  const id = lookNow().color,
    { hex: base, to, art } = CONFIG.style.color[id];
  return (paints[id] ??= { id, to, art, light: mix(base, '#ffffff', 0.28), base, dark: to || mix(base, '#3a2346', 0.27), deep: mix(to || base, '#2b1c3a', 0.5) });
}
/* ștampilele se fac din nou când se schimbă mașina, culoarea sau dungile */
const dress = () => rigId + lookNow().color + lookNow().stripe + lvl('mat') + lvl('eng') + lvl('crane');

/* degradeurile se fac o singură dată */
const grads = {};
function grad(name, x0, y0, x1, y1, ...stops) {
  if (!grads[name]) {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c));
    grads[name] = q;
  }
  return grads[name];
}
const line = (c, pts, w, color) => {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.lineWidth = w;
  c.strokeStyle = color;
  c.stroke();
};
/* lumină difuză, pentru stopuri și faruri */
const glow = (color) =>
  sprite('glow' + color, 64, 64, 1, (c) => {
    const q = c.createRadialGradient(32, 32, 2, 32, 32, 32);
    q.addColorStop(0, color);
    q.addColorStop(1, color + '00');
    c.fillStyle = q;
    c.fillRect(0, 0, 64, 64);
  });

/* Caroseria, roțile și peretele lateral sunt ștampile (vezi backdrop.js): se desenează o dată, apoi se lipesc.
   x, y = colțul din stânga-sus, în sistemul camionului */
const FINE = 1.25; // puțin mai mari decât pe ecran, ca să rămână clare și înclinate
function part(key, x, y, w, h, paint) {
  const s = sprite(key, w, h, sharp() * FINE, (c) => {
    c.translate(-x, -y);
    paint(c);
  });
  g.drawImage(s, x, y, w, h);
}
/* cauciucul: cramponane la margine, flanc mat, scris șters pe el */
function tyre(c) {
  const q = c.createRadialGradient(0, 0, WR * 0.5, 0, 0, WR);
  q.addColorStop(0, '#1a181e');
  q.addColorStop(0.45, '#2d2a32');
  q.addColorStop(0.8, '#3a3740');
  q.addColorStop(1, '#17151b');
  c.beginPath();
  const n = 26;
  for (let k = 0; k < n; k++) {
    const a = (k * Math.PI * 2) / n,
      d = (Math.PI * 2) / n;
    c.arc(0, 0, WR + 0.6, a, a + d * 0.62);
    c.arc(0, 0, WR - 1.6, a + d * 0.7, a + d * 0.94);
  }
  c.closePath();
  c.fillStyle = q;
  c.fill();
  for (const [r, w, color] of [[WR * 0.86, 1, 'rgba(0,0,0,.5)'], [WR * 0.83, 0.8, 'rgba(255,255,255,.14)'], [WR * 0.64, 1.4, 'rgba(0,0,0,.6)']]) {
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.lineWidth = w;
    c.strokeStyle = color;
    c.stroke();
  }
  c.setLineDash([2.4, 1.6, 4, 1.6, 1.4, 1.6]);
  for (const a of [0.2, 3.3]) {
    c.beginPath();
    c.arc(0, 0, WR * 0.74, a, a + 1.1);
    c.lineWidth = 2.2;
    c.strokeStyle = 'rgba(225,225,235,.3)';
    c.stroke();
  }
  c.setLineDash([]);
}
/* janta: butucul adânc, apoi spițele. kind = modelul ales în garaj */
const RIMS = {
  steel: ['#c9ccd2', 0],
  five: ['#d7dbe2', 5],
  mesh: ['#aeb4bf', 12],
  shadow: ['#2f3138', 6],
  blade: ['#dfe6ee', 9],
  gold: ['#e0b045', 8],
  star: ['#cfd6ff', 5],
};
function rimArt(c, kind) {
  const [color, n] = RIMS[kind],
    R = WR * 0.6,
    metal = c.createLinearGradient(-R, -R, R, R);
  metal.addColorStop(0, mix(color, '#ffffff', 0.55));
  metal.addColorStop(0.45, color);
  metal.addColorStop(0.7, mix(color, '#0d0c14', 0.45));
  metal.addColorStop(1, mix(color, '#ffffff', 0.15));
  c.beginPath();
  c.arc(0, 0, R - 1, 0, 7);
  c.lineWidth = 2.6;
  c.strokeStyle = metal;
  c.stroke();
  c.fillStyle = metal;
  if (!n) {
    /* tablă, cu găuri */
    c.beginPath();
    c.arc(0, 0, R - 2, 0, 7);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4,
        x = Math.cos(a) * R * 0.66,
        y = Math.sin(a) * R * 0.66;
      c.moveTo(x + 2.1, y);
      c.arc(x, y, 2.1, 0, 7, true);
    }
    c.fill('evenodd');
  }
  for (let k = 0; k < n; k++) {
    c.save();
    c.rotate((k * Math.PI * 2) / n);
    const wide = { five: 3.4, mesh: 1, shadow: 2.8, blade: 1.9, gold: 2, star: 0.4 }[kind],
      twist = kind === 'blade' ? 4.6 : kind === 'mesh' ? 3.6 : 0;
    /* steaua: fiecare spiță e un colț de stea */
    if (kind === 'star') poly(c, [[-R * 0.36, -R * 0.36], [0, -R + 0.6], [R * 0.36, -R * 0.36], [0, 0]], metal, 0.8);
    else for (const s of kind === 'mesh' ? [1, -1] : [1]) {
      c.beginPath();
      c.moveTo(-wide * 0.6, -3);
      c.quadraticCurveTo(-wide * 0.5 + twist * s * 0.2, -R * 0.6, -wide + twist * s, -R + 1.4);
      c.lineTo(wide + twist * s, -R + 1.4);
      c.quadraticCurveTo(wide * 0.5 + twist * s * 0.2, -R * 0.6, wide * 0.6, -3);
      c.fill();
    }
    if (kind === 'shadow') box(c, -0.7, -R + 2.4, 1.4, R - 6, paintNow().base);
    c.restore();
  }
  circ(c, 0, 0, 4.6, kind === 'shadow' ? '#3b3e47' : color, 1.6);
  for (let k = 0; k < 5; k++) circ(c, Math.cos(k * 1.257) * 3, Math.sin(k * 1.257) * 3, 0.7, '#17151b', 0);
  circ(c, 0, 0, 1.7, paintNow().base, 0);
}
/* etrierul frânei: se vede printre spițe și se schimbă la fiecare treaptă de frâne */
const CALIPERS = ['#5c5f68', '#8f8d3c', '#c98a2e', '#d2542a', '#d1261f', '#f23c2e'];
function wheel(ax, y, turn, dirt) {
  const m = WR + 3,
    rims = lookNow().rims;
  g.save();
  g.translate(ax, y);
  const step = mudStep(dirt),
    kind = mudKind();
  g.save();
  g.rotate(turn);
  part('tyre' + WR + (step ? kind + step + (ax > 0) : ''), -m, -m, m * 2, m * 2, (c) => {
    tyre(c);
    if (step) caked(c, step, MUDS[kind], ax > 0 ? 40 : 3);
  });
  g.restore();
  /* discul și etrierul nu se învârt */
  part('disc' + WR + lvl('brk'), -m, -m, m * 2, m * 2, (c) => {
    circ(c, 0, 0, WR * 0.6, '#0f0e13', 0);
    const R = WR * (0.36 + lvl('brk') * 0.024);
    circ(c, 0, 0, R, '#8b9099', 1.4);
    c.fillStyle = 'rgba(20,20,28,.55)';
    for (let k = 0; k < 14; k++) circ(c, Math.cos(k * 0.449) * R * 0.78, Math.sin(k * 0.449) * R * 0.78, 0.7, '#3a3d45', 0);
    c.beginPath();
    c.arc(0, 0, R * 0.9, -0.62, 0.62);
    c.lineWidth = 4 + lvl('brk') * 0.5;
    c.strokeStyle = CALIPERS[lvl('brk')];
    c.stroke();
  });
  g.save();
  g.rotate(turn);
  part('rim' + WR + rims + lookNow().color, -m, -m, m * 2, m * 2, (c) => rimArt(c, rims));
  g.restore();
  /* lumina rămâne sus-stânga, oricât se învârte roata */
  part('shine' + WR, -m, -m, m * 2, m * 2, (c) => {
    c.beginPath();
    c.arc(0, 0, WR - 2.6, 3.4, 4.8);
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(255,240,215,.28)';
    c.stroke();
    /* umbra aripii peste partea de sus */
    const q = c.createLinearGradient(0, -WR, 0, WR * 0.2);
    q.addColorStop(0, 'rgba(6,5,12,.55)');
    q.addColorStop(1, 'rgba(6,5,12,0)');
    c.fillStyle = q;
    c.beginPath();
    c.arc(0, 0, WR + 0.6, 0, 7);
    c.fill();
  });
  g.restore();
}

/* arcul în foi și amortizorul: se văd mișcându-se la fiecare groapă.
   Fiecare treaptă de suspensie pune un amortizor mai gros și mai colorat */
const COILS = ['#7d8088', '#4f7fa8', '#2f9ec2', '#3fae6a', '#e2a52e', '#ef4a35'];
function suspension(ax, y) {
  g.lineCap = 'round';
  const up = lvl('susp');
  /* puntea */
  line(g, [[ax - 16, y + 1], [ax + 16, y + 1]], 6, '#17151b');
  for (const [w, color, off] of [[7, '#141219', 0], [2, '#777b85', -1.6], [2, '#5d616b', 1.4]]) {
    g.lineWidth = w;
    g.strokeStyle = color;
    g.beginPath();
    g.moveTo(ax - 41, 17 + off);
    g.quadraticCurveTo(ax, y * 1.5 - 4 + off, ax + 41, 17 + off);
    g.stroke();
  }
  /* amortizorul cu arc spiral: spirele se strâng când roata urcă */
  const a = [ax + 34, 12],
    b = [ax + 9, y + 2],
    n = 7,
    wide = 4.2 + up * 0.45,
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    len = Math.hypot(dx, dy) || 1;
  line(g, [a, b], 3, '#c6cad2');
  g.beginPath();
  for (let i = 0; i <= n * 2; i++) {
    const u = 0.08 + (i / (n * 2)) * 0.66,
      s = i % 2 ? wide : -wide;
    g.lineTo(a[0] + dx * u - (dy / len) * s, a[1] + dy * u + (dx / len) * s);
  }
  g.lineJoin = 'round';
  g.lineWidth = 3.4 + up * 0.2;
  g.strokeStyle = '#120f16';
  g.stroke();
  g.lineWidth = 2 + up * 0.2;
  g.strokeStyle = COILS[up];
  g.stroke();
  g.lineJoin = 'miter';
  g.lineCap = 'butt';
}

/* noroiul (sau zăpada, iarna): prins pe cauciucuri și puțin pe bot, jos. Crește în 6 trepte */
const MUDS = { mud: ['#544130', '#6b543e', '#8a7156'], snow: ['#cfdfe9', '#eef6fb', '#ffffff'] };
const mudKind = () => (TH[L.th].snow ? 'snow' : 'mud');
const mudStep = (v) => Math.min(6, Math.floor(v * 6.99));
/* pe roată: un strat neregulat lipit de cauciuc, cu bulgări între crampoane. Se învârte cu roata */
function caked(c, step, color, seed) {
  const n = 40,
    share = step / 6;
  for (const [k, inner] of [[0, 0], [1, 2.6]]) {
    c.fillStyle = color[k];
    /* câteva bucăți de strat, nu un inel perfect */
    for (let part0 = 0; part0 < 5; part0++) {
      const from = part0 * 1.257 + rnd(seed + part0) * 0.5,
        wide = (0.35 + rnd(seed + part0 + 7) * 0.5) * (0.45 + share * 0.85);
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = from + (wide * i) / n;
        c.lineTo(Math.cos(a) * (WR + 0.6 - inner * 0.5), Math.sin(a) * (WR + 0.6 - inner * 0.5));
      }
      for (let i = n; i >= 0; i--) {
        const a = from + (wide * i) / n,
          edge = Math.sin((Math.PI * i) / n),
          deep = (2 + share * 7 + Math.sin(i * 0.42 + part0 * 3 + seed) * 1.6 + Math.sin(i * 0.95 + seed) * 0.7) * Math.sqrt(edge);
        c.lineTo(Math.cos(a) * (WR - deep + inner), Math.sin(a) * (WR - deep + inner));
      }
      c.fill();
    }
  }
  /* stropi fini spre jantă */
  c.fillStyle = color[0];
  c.beginPath();
  for (let i = 0; i < 26 * share; i++) {
    const a = rnd(seed + i + 20) * 6.28,
      d = 9 + rnd(seed + i + 60) * 11,
      q = 0.4 + rnd(seed + i + 90) * 0.9;
    c.moveTo(Math.cos(a) * d + q, Math.sin(a) * d);
    c.arc(Math.cos(a) * d, Math.sin(a) * d, q, 0, 7);
  }
  c.fill();
}
/* pe bot: o dâră subțire jos, în spatele și în fața roții, cu stropi fini aruncați de roată */
function noseMud(c, step, color) {
  const share = step / 6;
  c.save();
  RIG_ART[rigId].cab(c);
  c.clip();
  for (const [x0, x1, dir] of [[CAB, AX[1] - 33, -1], [AX[1] + 31, FRONT + 1, 1]]) {
    const wide = x1 - x0,
      near = dir < 0 ? x1 : x0;
    const q = c.createLinearGradient(0, 14, 0, 14 - 6 - share * 11);
    q.addColorStop(0, color[0] + 'd9');
    q.addColorStop(0.55, color[0] + '80');
    q.addColorStop(1, color[0] + '00');
    c.fillStyle = q;
    c.beginPath();
    c.moveTo(x0, 16);
    for (let i = 0; i <= 14; i++) {
      const x = x0 + (wide * i) / 14,
        close = 1 - Math.abs(x - near) / wide;
      c.lineTo(x, 14 - (3 + share * 9 * (0.45 + close * 0.55) + Math.sin(i * 2.3) * 1.3));
    }
    c.lineTo(x1, 16);
    c.fill();
    for (let i = 0; i < 34 * share; i++) {
      const d = rnd(i + 210) ** 1.6,
        x = near + dir * d * wide,
        up = rnd(i + 260) ** 1.8 * (6 + share * 13) * (1 - d * 0.4);
      c.beginPath();
      c.ellipse(x, 12 - up, 0.5 + rnd(i + 300) * 1.1, 0.35 + rnd(i + 300) * 0.55, -dir * (0.5 + rnd(i) * 0.6), 0, 7);
      c.fillStyle = color[i % 3 ? 0 : 1];
      c.fill();
    }
  }
  c.restore();
}

/* Umbra de pe asfalt: o fâșie moale care urmează exact forma drumului și stă sub camion.
   Când camionul sare, se lățește și se șterge, ca o umbră adevărată */
function drawShadow(wy) {
  const cos = Math.cos(A),
    sin = Math.sin(A),
    /* unde ajunge pe orizontală un punct al camionului înclinat */
    at = (x, y) => x * cos + y * sin,
    air = AX.map((_, i) => Math.max(0, gaps[i] - 76)),
    high = (air[0] + air[1]) / 2,
    from = at(BED0 - 8, 20),
    to = at(FRONT - 1, 20);
  g.save();
  g.fillStyle = '#17121f';
  const strip = (a, b, deep, alpha) => {
    const n = 26,
      top = [],
      low = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        x = a + (b - a) * u,
        y = wy(landY(X + x)) + 2.5,
        round = holeAt(X + x) ? 0 : Math.sqrt(1 - Math.abs(2 * u - 1) ** 5);
      top.push([x, y + deep * 0.3 * (1 - round)]);
      low.push([x, y + deep * (0.3 + 0.7 * round)]);
    }
    g.globalAlpha = alpha;
    g.beginPath();
    for (const [x, y] of top) g.lineTo(x, y);
    for (const [x, y] of low.reverse()) g.lineTo(x, y);
    g.fill();
  };
  /* mai multe straturi subțiri fac marginea moale */
  const fade = 1 / (1 + high / 28),
    layers = lite ? 2 : 5;
  for (let i = 0; i < layers; i++) {
    const k = i / layers,
      out = 9 + high * 0.25 - k * 22;
    strip(from - out, to + out + 4, 15 - k * 8, (0.34 / layers) * fade);
  }
  /* sub fiecare roată, unde atinge drumul, umbra e mai închisă */
  AX.forEach((ax, i) => {
    const x = at(ax, Math.min(gaps[i], 76) - WR),
      near = 1 / (1 + air[i] / 9);
    for (const [w, deep, alpha] of [[27, 7, 0.16], [17, 5, 0.24]]) strip(x - w, x + w + 3, deep, alpha * near);
  });
  g.restore();
}

/* la ce înălțime stă fiecare roată, după drumul de sub ea */
/* ax = unde e axa: caroseria se leagănă pe arcuri, roata rămâne pe drum */
const wheelY = (gap, ax) => Math.max(wreck ? 62 - WR - 3 + WR : -999, Math.min(gap, 76)) - WR - dip + heave + ax * lean;
function drawTruck() {
  const R = RIG_ART[rigId],
    loose = flap.a > 0 && mode !== 'menu' && !trying,
    w = loose ? 0 : wallH(),
    braking = mode === 'drive' && (brk || (fin > 0 && V > 4) || (rev && V > 5)),
    reversing = mode === 'drive' && dirn < 0,
    ys = AX.map((_, i) => wheelY(gaps[i], AX[i]));
  if (!R.track) AX.forEach((ax, i) => suspension(ax, ys[i]));
  part('under' + rigId, BED0 - 34, 8, FRONT - BED0 + 40, 52, (c) => R.under(c));
  if (R.track) drawTrack(ys);
  else {
    /* roțile din mijloc merg după drumul de sub ele */
    for (const x of rig().more) {
      const u = (x - AX[0]) / (AX[1] - AX[0]);
      let y = ys[0] + (ys[1] - ys[0]) * u;
      if (mode !== 'menu' && !trying && !wreck && !holeAt(X + x)) y = Math.max(8, wheelY(Y + x * Math.sin(A) - H(X + x), x));
      wheel(x, y, roll[0], wheelMud[0]);
    }
    AX.forEach((ax, i) => wheel(ax, ys[i], roll[i], wheelMud[i]));
  }
  /* stopul și lampa de marșarier */
  rr(g, BED0 - 14, 0, 9, 10, 2.5, braking ? '#ff5a45' : '#a5332b', 2);
  rr(g, BED0 - 14, 10, 9, 8, 2.5, reversing ? '#fff' : '#bdb7c0', 2);
  if (braking) g.drawImage(glow('#ff3b2a'), BED0 - 44, -29, 68, 68);
  if (reversing) g.drawImage(glow('#ffffff'), BED0 - 44, -18, 64, 64);

  /* geamul și șoferul se văd prin gaura din caroserie */
  g.save();
  R.glass(g);
  g.clip();
  /* înăuntru e umbră; prin geamul din față se vede puțin cer */
  const dayIn = TH[L.th].night ? '#2a2b45' : '#8fa9b8';
  g.fillStyle = grad('inside' + dayIn, CAB + 10, 0, CAB + 96, 0, '#23222b', '#3c404b', dayIn);
  g.fillRect(CAB, -140, 150, 100);
  driver();
  g.restore();
  const nose = mudStep(noseDirt),
    kind = mudKind();
  part('body' + dress() + w + (nose ? kind + nose : ''), BED0 - 42, -160, FRONT - BED0 + 60, 220, (c) => {
    body(c, w, () => nose && !R.track && !R.hull && noseMud(c, nose, MUDS[kind]));
  });
  if (loose) drawFlap(wallH());
  hoodToy();
}
/* peretele lateral, desenat peste marfă */
function drawSideWall() {
  part('side' + dress(), BED0 - 12, -16, BED1 - BED0 + 26, 44, (c) => RIG_ART[rigId].side(c, paintNow()));
}

/* ---------- figurina de pe capotă ----------
   Se leagănă la gropi. Punctul (0, 0) e acolo unde e lipită */
function hoodToy() {
  const { toy } = lookNow();
  if (toy === 'none') return;
  const [x, y] = RIG_ART[rigId].toy;
  g.save();
  g.translate(CAB + x, y);
  if (!trying) g.rotate(Math.max(-0.5, Math.min(0.5, W * 0.8)) + (calm() ? 0 : Math.sin(T * 11) * 0.05 * Math.min(1, Math.abs(V) / 300)));
  drawToy(toy);
  g.restore();
}
function drawToy(k) {
  rr(g, -8, -3, 16, 5, 2, '#5a5069', 2);
  if (k === 'duck') {
    g.beginPath();
    g.ellipse(-1, -8, 9, 6.5, 0, 0, 7);
    g.fillStyle = '#ffd23f';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = INK;
    g.stroke();
    poly(g, [[8, -18], [15, -16], [8, -14]], '#ff8c3a', 1.6);
    circ(g, 4, -17, 5.5, '#ffd23f', 2);
    circ(g, 5.5, -18, 1.1, INK, 0);
  } else if (k === 'cup') {
    /* cupa de aur din cursa infinită */
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(s * 8, -21, 5, 0, 7);
      g.lineWidth = 2.4;
      g.strokeStyle = '#d99a1c';
      g.stroke();
    }
    rr(g, -6, -7, 12, 5, 1.5, '#8f5a35', 1.8);
    rr(g, -2, -13, 4, 7, 1, '#e0a020', 1.6);
    poly(g, [[-9, -28], [9, -28], [6, -15], [0, -11], [-6, -15]], '#ffd34f', 2);
    box(g, -5.5, -26, 2.4, 9, 'rgba(255,255,255,.7)');
  } else if (k === 'crown') {
    /* coroana de Maestru */
    poly(g, [[-12, -7], [-15, -25], [-7, -16], [0, -30], [7, -16], [15, -25], [12, -7]], '#ffcf3f', 2.2);
    rr(g, -12.5, -10, 25, 7, 1.5, '#e0a020', 1.8);
    for (const [x, y] of [[-15, -26], [0, -31], [15, -26]]) circ(g, x, y, 2.4, '#fff3c4', 1.4);
    circ(g, 0, -6.5, 2.2, '#e0402f', 1);
    for (const x of [-7.5, 7.5]) circ(g, x, -6.5, 1.8, '#4ab4e8', 1);
    poly(g, [[-10, -12], [-11.5, -20], [-8, -14]], 'rgba(255,255,255,.65)', 0);
  } else if (k === 'cactus') {
    rr(g, -7, -9, 14, 8, 2, '#d2705c', 2);
    rr(g, -3.5, -27, 7, 19, 3.5, '#4a9e57', 2);
    rr(g, -10, -21, 7, 5, 2.5, '#4a9e57', 1.8);
    rr(g, 3, -18, 7, 5, 2.5, '#4a9e57', 1.8);
    circ(g, 0, -28, 2.6, '#ea6f9f', 1.4);
  } else if (k === 'dog') {
    /* cățelul dă din cap */
    rr(g, -9, -13, 14, 11, 4, '#c98a52', 2);
    g.save();
    g.translate(4, -15);
    g.rotate(trying || calm() ? 0 : Math.sin(T * 5) * 0.12 + W * 0.5);
    rr(g, -6, -10, 13, 11, 5, '#dba06a', 2);
    rr(g, -7, -10, 5, 9, 2.5, '#8f5a35', 1.8);
    circ(g, 7, -4, 1.8, INK, 0);
    circ(g, 2.5, -6, 1.2, INK, 0);
    g.restore();
  } else if (k === 'dino') {
    poly(g, [[-14, -3], [-6, -14], [0, -26], [9, -27], [12, -21], [5, -18], [6, -3]], '#5fb36a', 2);
    for (const [x, y] of [[-10, -11], [-6, -17], [-3, -23]]) poly(g, [[x - 3, y], [x - 4, y - 6], [x + 2, y - 3]], '#ffb13d', 1.3);
    circ(g, 6, -23, 1.2, INK, 0);
  } else if (k === 'cat') {
    /* pisica norocoasă, cu lăbuța care face cu mâna */
    rr(g, -7, -14, 14, 13, 5, '#fffaf0', 2);
    poly(g, [[-7, -20], [-7, -29], [-1, -25], [2, -25], [8, -29], [8, -20]], '#fffaf0', 2);
    circ(g, 0.5, -20, 7, '#fffaf0', 2);
    circ(g, -2, -20.5, 1.1, INK, 0);
    circ(g, 3.5, -20.5, 1.1, INK, 0);
    rr(g, -5, -13, 11, 3, 1.5, '#e4483a', 1.2);
    g.save();
    g.translate(8, -11);
    g.rotate(trying || calm() ? -0.3 : Math.sin(T * 4) * 0.5 - 0.4);
    rr(g, -2, -11, 5, 12, 2.5, '#fffaf0', 1.8);
    g.restore();
  }
}
