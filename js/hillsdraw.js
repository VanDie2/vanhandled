/*
  hillsdraw.js: desenul lucrurilor din lumea 2: râpe, poduri, oi, bunica, nunta, baloanele din cer
  și obiectele noi (pian mic, scaun, tort). Regulile lor sunt în hills.js.
*/

/* ---------- semnele ---------- */
PICTO.bridge = (c) => {
  c.beginPath();
  c.moveTo(-18, -1);
  c.quadraticCurveTo(0, 9, 18, -1);
  c.moveTo(-12, 2);
  c.lineTo(-12, 13);
  c.moveTo(0, 5);
  c.lineTo(0, 13);
  c.moveTo(12, 2);
  c.lineTo(12, 13);
  c.stroke();
};
PICTO.gap = (c) => {
  c.beginPath();
  c.moveTo(-19, 12);
  c.lineTo(-7, 6);
  c.moveTo(8, 9);
  c.lineTo(19, 9);
  c.stroke();
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-8, -1);
  c.quadraticCurveTo(2, -16, 10, -2);
  c.stroke();
  poly(c, [[5, -3], [14, -6], [12, 4]], INK, 0);
};
PICTO.sheep = (c) => {
  c.fillStyle = INK;
  c.beginPath();
  for (const [x, y, r] of [[-7, 0, 6], [0, -3, 7], [6, 0, 6]]) {
    c.moveTo(x + r, y);
    c.arc(x, y, r, 0, 7);
  }
  c.moveTo(17, 0);
  c.ellipse(13, 0, 4, 5, 0.4, 0, 7);
  c.fill();
  c.lineWidth = 3;
  c.beginPath();
  for (const x of [-7, -2, 3, 7]) {
    c.moveTo(x, 3);
    c.lineTo(x, 12);
  }
  c.stroke();
};

/* ---------- râpele ---------- */
const cuts = () => [...route.gaps, ...route.bridges];
const isCut = (x) => cuts().some((q) => x > q.a - 8 && x < q.b + 8);
/* peretele din spate, apa și malurile, în locul drumului */
function drawRavine(th, q, wx, wy, l, r, bot) {
  const a = Math.max(l - 30, wx(q.a)),
    b = Math.min(r + 30, wx(q.b));
  if (b <= a) return;
  const top = wy(q.land),
    water = wy(q.land - HILLS.depth),
    rock = tone(th, mix(th.grass[2], '#8a6a55', 0.62)),
    dark = mix(rock, '#3d3148', 0.38);
  g.save();
  g.beginPath();
  g.rect(a, top - 16, b - a, bot + 900 - top);
  g.clip();
  /* peretele de dincolo, cu straturi de piatră */
  box(g, a, top - 12, b - a, 14, tone(th, th.field || '#7cb560'));
  box(g, a, top + 1, b - a, water - top + 60, dark);
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    const y = top + 22 + i * 38,
      x0 = Math.floor((a + X) / 40) * 40;
    for (let x = x0; x <= b + X + 40; x += 40) g.lineTo(wx(x), y + rnd(x * 0.13 + i) * 16);
    g.lineWidth = 5 + i * 2;
    g.strokeStyle = mix(dark, i % 2 ? '#ffffff' : '#2b2233', i % 2 ? 0.08 : 0.14);
    g.stroke();
  }
  /* apa */
  box(g, a, water, b - a, bot + 900, tone(th, '#4f9fbf'));
  box(g, a, water, b - a, 7, tone(th, '#a9dcea'));
  g.lineCap = 'round';
  g.lineWidth = 3;
  g.strokeStyle = 'rgba(255,255,255,.5)';
  g.beginPath();
  for (let i = Math.floor((a + X) / 70) - 1; i < (b + X) / 70 + 1; i++) {
    const x = wx(i * 70 + rnd(i) * 40 + Math.sin(T * 0.9 + i) * 10),
      y = water + 18 + rnd(i + 7) * 60;
    g.moveTo(x, y);
    g.lineTo(x + 16 + rnd(i + 3) * 16, y);
  }
  g.stroke();
  g.lineCap = 'butt';
  /* malurile de lângă noi, colțuroase */
  for (const [x, y, dir] of [[wx(q.a), wy(q.top), 1], [wx(q.b), top, -1]]) {
    if (x < l - 60 || x > r + 60) continue;
    const pts = [[x - dir * 40, y + 1], [x, y + 1]];
    for (let i = 1; i < 9; i++) pts.push([x + dir * (4 + i * 3 + (i % 2) * 9), y + i * 26]);
    pts.push([x + dir * 34, bot + 900], [x - dir * 40, bot + 900]);
    poly(g, pts, rock, 3);
    line(g, pts.slice(1, 9).map(([p, v]) => [p - dir * 6, v + 3]), 4, 'rgba(255,255,255,.16)');
  }
  g.restore();
}
/* podul de lemn: stâlpi, scânduri și o frânghie în spate */
function drawBridge(th, q, wx, wy, l, r) {
  const water = wy(q.land - HILLS.depth) + 8,
    wood = tone(th, '#b98a5c'),
    pale = tone(th, '#cfa273'),
    deep = tone(th, '#7d5a42'),
    age = q.broken ? T - q.broken : 0;
  const seen = (x) => wx(x) > l - 80 && wx(x) < r + 80;
  const posts = Math.round((q.b - q.a) / 150);
  for (let i = 1; i < posts; i++) {
    const x = q.a + ((q.b - q.a) * i) / posts;
    if (!seen(x)) continue;
    const cut = q.broken ? 60 + rnd(i) * 70 : 0,
      y = (q.broken ? wy(q.top) : wy(H(x))) + 8 + cut;
    for (const s of [-1, 1]) {
      const pts = [[wx(x) + s * 13 - 5, y], [wx(x) + s * 13 + 5, y + (q.broken ? 9 * s : 0)], [wx(x) + s * 24 + 5, water], [wx(x) + s * 24 - 5, water]];
      poly(g, pts, deep, 2.5);
    }
    if (!q.broken) line(g, [[wx(x) - 17, y + 62], [wx(x) + 17, y + 62]], 7, deep);
  }
  /* parapetul din spate */
  if (!q.broken) {
    const step0 = 70;
    g.beginPath();
    for (let x = q.a; x <= q.b; x += 14) if (seen(x)) g.lineTo(wx(x), wy(H(x)) - 40 + 5 * Math.sin(((x - q.a) / step0) * Math.PI) ** 2);
    g.lineWidth = 5;
    g.strokeStyle = INK;
    g.stroke();
    g.lineWidth = 2.4;
    g.strokeStyle = tone(th, '#e0c69a');
    g.stroke();
    for (let x = q.a; x <= q.b + 1; x += step0) if (seen(x)) rr(g, wx(x) - 4, wy(H(x)) - 46, 8, 50, 2, wood, 2.2);
  }
  /* scândurile */
  const W0 = 26;
  for (let i = 0, x = q.a; x < q.b; i++, x += W0) {
    if (!seen(x)) continue;
    const w = Math.min(W0, q.b - x),
      mid = x + w / 2,
      missing = q.holes.some((h) => Math.abs(h - mid) < HILLS.bridge.hole * 0.22);
    if (q.broken) {
      /* cad pe rând; la margini rămân câteva atârnate */
      const edge = Math.min(mid - q.a, q.b - mid);
      g.save();
      if (edge < 80) {
        const s = mid - q.a < 80 ? 1 : -1,
          turn = Math.min(1, age * 3) * 1.15;
        g.translate(wx(s > 0 ? q.a : q.b), wy(q.top));
        g.rotate(s * turn);
        rr(g, s > 0 ? edge - 13 : -edge - 13, 2, w - 1, 44, 2, i % 2 ? wood : pale, 2);
      } else {
        const y = wy(q.top) + 500 * age * age * (0.7 + rnd(i) * 0.6);
        if (y < water + 40) {
          g.translate(wx(mid), y + 20);
          g.rotate(age * (rnd(i) - 0.5) * 7);
          rr(g, -13, -20, w - 1, 44, 2, i % 2 ? wood : pale, 2);
        }
      }
      g.restore();
      continue;
    }
    const y = wy(H(mid)),
      a = -Math.atan((H(mid + 6) - H(mid - 6)) / 12);
    g.save();
    g.translate(wx(mid), y);
    g.rotate(a * 0.8);
    if (missing) {
      /* o scândură ruptă, prin care se vede apa */
      poly(g, [[-13, 1], [-3, 1], [-7, 13], [-1, 24], [-9, 34], [-13, 50]], deep, 2);
    } else {
      rr(g, -w / 2, 1, w - 0.5, 49, 2, i % 3 === 1 ? pale : i % 3 ? wood : mix(wood, '#8a6549', 0.25), 2);
      box(g, -w / 2 + 3, 3.5, w - 7, 2.6, 'rgba(255,255,255,.28)');
      box(g, -w / 2 + 6, 14 + rnd(i) * 6, w - 13, 1.6, 'rgba(70,40,24,.3)');
      for (const v of [9, 43]) circ(g, 0, v, 1.7, 'rgba(43,34,51,.6)', 0);
      /* crapă pe măsură ce cedează */
      if (q.stress > 0.25 && rnd(i + 40) < q.stress * 0.8) line(g, [[-7, 4], [0, 15], [-5, 26], [4, 40]], 2.6, INK);
    }
    g.restore();
  }
  if (q.broken) return;
  /* grinda din față */
  const beam = (w, color, dy) => {
    g.beginPath();
    for (let x = q.a; x <= q.b; x += 10) if (seen(x)) g.lineTo(wx(x), wy(H(x)) + dy);
    g.lineWidth = w;
    g.strokeStyle = color;
    g.stroke();
  };
  beam(13, INK, 53);
  beam(8, deep, 53);
}
/* camionul căzut se vede doar deasupra drumului și în gol, nu peste iarba din față */
function clipToHole(wx, wy, l, r, bot) {
  const { q } = wreck,
    a = wx(q.a),
    b = wx(q.b);
  g.beginPath();
  g.moveTo(l - 50, -3000);
  g.lineTo(r + 50, -3000);
  for (let x = r + 50; x > b; x -= 12) g.lineTo(x, wy(landY(x + X)) + 24);
  g.lineTo(b, wy(q.land) + 24);
  g.lineTo(b, bot + 900);
  g.lineTo(a, bot + 900);
  g.lineTo(a, wy(q.top) + 24);
  for (let x = a; x > l - 50; x -= 12) g.lineTo(x, wy(landY(x + X)) + 24);
  g.closePath();
  g.clip();
}
/* apa de peste camion, cât se scufundă */
function drawWreckWater(th, wx, wy, l, r, bot) {
  if (!wreck) return;
  const { q } = wreck,
    a = Math.max(l - 20, wx(q.a) + 26),
    b = Math.min(r + 20, wx(q.b) - 26),
    y = wy(q.land - HILLS.depth) + 8;
  g.save();
  g.globalAlpha = 0.82;
  box(g, a, y, b - a, bot + 400, tone(th, '#4f9fbf'));
  g.globalAlpha = 1;
  g.beginPath();
  for (let x = a; x <= b; x += 8) g.lineTo(x, y + Math.sin(x * 0.07 + T * 5) * (wreck.splash ? 4 : 1.5));
  g.lineWidth = 6;
  g.strokeStyle = '#d5f0f7';
  g.stroke();
  g.restore();
}

/* ---------- mistreții de pe drum (cum arată unul e în forest.js) ---------- */
function drawFlocks(wx, wy, l, r) {
  for (const f of route.flocks) {
    if (wx(f.x) < l - 160 || wx(f.x) > r + 160) continue;
    const list = [];
    for (let i = 0; i < f.n; i++) list.push([f.x - 38 + (f.n > 1 ? (i / (f.n - 1)) * 18 * f.n : 0) - f.n * 4, 8 + rnd(i * 3 + f.n) * 38, f.go, false, i]);
    if (f.hasRam) list.push([f.x - 34 - f.n * 7, 26, 1 - f.ram, true, 9]);
    list.sort((a, b) => a[1] - b[1]);
    for (const [x, lane, go, ram, i] of list) {
      const u = go * go * (3 - 2 * go),
        px0 = x + u * (30 + rnd(i) * 60),
        moving = go > 0 && go < 1;
      wildBoar(wx(px0), wy(landY(px0)) + lane + u * (96 - lane * 0.55), moving ? 1 : -1, moving ? T * 15 + i * 2 : 0, moving ? 0.7 : go >= 1 ? 0 : f.look, ram, i);
      /* scroafa se uită urât */
      if (ram && f.warn <= 0 && f.ramLeaving === null) {
        const q = Math.sin(T * 8) * 2;
        g.font = `800 30px ${FONT}`;
        g.textAlign = 'center';
        g.lineWidth = 6;
        g.strokeStyle = '#fff';
        g.strokeText('!', wx(px0), wy(landY(px0)) - 52 + q);
        g.fillStyle = '#e4483a';
        g.fillText('!', wx(px0), wy(landY(px0)) - 52 + q);
      }
    }
  }
}

/* ---------- la sosire ---------- */
/* un om simplu. o = { skin, hair, wave, bun, hat, veil, skirt } */
function person(x, y, color, o = {}) {
  const bob = Math.sin(T * 5 + x) * (o.wave ? 2 : 1);
  g.save();
  g.translate(x, y);
  if (o.skirt) poly(g, [[-9, -40], [9, -40], [20, 0], [-20, 0]], color, 2.5);
  else {
    rr(g, -9, -20, 8, 21, 2, '#4d4459', 2.2);
    rr(g, 1, -20, 8, 21, 2, '#4d4459', 2.2);
    rr(g, -12, -50, 24, 33, 7, color, 2.5);
  }
  g.lineCap = 'round';
  for (const s of [-1, 1]) {
    const up = o.wave && (s > 0 || o.wave > 1),
      end = up ? [s * 22 + Math.sin(T * 9 + x) * 4, -72] : [s * 15, -28];
    line(g, [[s * 9, -44], end], 8, INK);
    line(g, [[s * 9, -44], end], 4, o.skirt ? '#fff' : color);
    circ(g, end[0], end[1], 3.6, o.skin || '#f6c79c', 2);
  }
  g.lineCap = 'butt';
  g.translate(0, -62 + bob);
  if (o.veil) poly(g, [[-13, -8], [10, -12], [15, 34], [-19, 34]], 'rgba(255,255,255,.85)', 2);
  if (o.bun) circ(g, 0, -17, 7, o.hair || '#d9d3dc', 2.2);
  circ(g, 0, 0, 13, o.skin || '#f6c79c', 2.4);
  g.beginPath();
  g.arc(0, -1, 13, 3.0, 6.4);
  g.quadraticCurveTo(0, -9, -13, 0);
  g.fillStyle = o.hair || '#6b4030';
  g.fill();
  g.lineWidth = 2.2;
  g.stroke();
  if (o.hat) {
    rr(g, -17, -13, 34, 5, 2, '#3b3347', 2);
    rr(g, -10, -29, 20, 17, 2, '#3b3347', 2);
  }
  for (const s of [-4.5, 4.5]) o.bun ? circ(g, s, 1, 3.8, 'rgba(255,255,255,.7)', 1.6) : circ(g, s, 1, 1.7, INK, 0);
  g.beginPath();
  g.arc(0, 4, 4.5, 0.2, 2.9);
  g.lineWidth = 2;
  g.strokeStyle = INK;
  g.stroke();
  g.restore();
}
function drawArrival(x, y) {
  winterArrival(x, y);
  coastArrival(x, y);
  nightArrival(x, y);
  if (L.finish === 'grandma') {
    house({}, x + 640, y);
    person(x + 335, y + 2, '#8f6fb8', { bun: 1, skirt: 1, wave: 1 });
  }
  if (L.finish === 'lodge') forestLodge(x + 330, y);
  if (L.finish !== 'wedding') return;
  const at = x + 165;
  /* masa și invitații */
  person(at + 165, y + 2, '#4f8fc9', { wave: 2, hair: '#3d2b26', skin: '#c98d63' });
  person(at + 205, y + 2, '#e0a13f', { skirt: 1, wave: 1, hair: '#a5532c' });
  person(at + 250, y + 2, '#6ba55c', { wave: 1, hair: '#e2c071' });
  /* arcada cu flori */
  for (const q of [-62, 62]) lit(g, at + q - 5, y - 128, 10, 130, 3, '#fffaf0', 0.5);
  g.beginPath();
  g.arc(at, y - 126, 62, Math.PI, 0);
  g.lineWidth = 15;
  g.strokeStyle = INK;
  g.stroke();
  g.lineWidth = 9;
  g.strokeStyle = '#fffaf0';
  g.stroke();
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (1 + i / 14);
    circ(g, at + Math.cos(a) * 62, y - 126 + Math.sin(a) * 62, 9 + rnd(i) * 3, ['#f6a0b0', '#fff', '#ffd873', '#e4706a'][i % 4], 2);
  }
  for (let i = 0; i < 4; i++) for (const q of [-62, 62]) circ(g, at + q + (rnd(i + q) - 0.5) * 8, y - 20 - i * 28, 7, ['#8bcb7b', '#f6a0b0'][i % 2], 1.8);
  person(at - 21, y + 2, '#3b3347', { hat: 1, hair: '#3d2b26' });
  person(at + 21, y + 2, '#ffffff', { skirt: 1, veil: 1, wave: 1, hair: '#8a4f2e' });
  /* ghirlandă cu beculețe */
  for (let i = 0; i <= 10; i++) {
    const u = i / 10,
      px0 = at + 62 + u * 230,
      py = y - 170 + Math.sin(u * Math.PI) * 34;
    if (i < 10) line(g, [[px0, py], [px0 + 23, y - 170 + Math.sin((u + 0.1) * Math.PI) * 34]], 2, INK);
    g.drawImage(glow('#ffe9a0'), px0 - 15, py - 9, 30, 30);
    circ(g, px0, py + 5, 4.5, Math.sin(T * 4 + i * 2) > -0.6 ? '#fff0b0' : '#e0a13f', 1.6);
  }
  rr(g, at + 290, y - 176, 7, 178, 2, '#a27a58', 2.5);
}

/* ---------- festivalul de baloane, pe cer ---------- */
const FEST = [['#e4483a', '#ffd873'], ['#3f9c8f', '#fff3df'], ['#8f6fb8', '#ffc9d6'], ['#2f74c9', '#ffe28a'], ['#e07b39', '#fff3df']];
function drawFestival(th, S) {
  for (let i = FEST.length - 1; i >= 0; i--) {
    const k = [1.9, 1.15, 1.5, 0.8, 1][i],
      span = CW + 500,
      x = ((((CW * (0.1 + i * 0.23) - X * (0.02 + k * 0.03) + T * 2) % span) + span) % span) - 200,
      y = CH * [0.3, 0.17, 0.24, 0.33, 0.13][i] + Math.sin(T * 0.6 + i * 2) * 8;
    const s = sprite('fest' + i + th.id, 60 * k, 82 * k, sharp(), (c) => {
      c.scale(k, k);
      c.save();
      c.beginPath();
      c.moveTo(22, 58);
      c.bezierCurveTo(-8, 34, 0, 2, 30, 2);
      c.bezierCurveTo(60, 2, 68, 34, 38, 58);
      c.closePath();
      c.clip();
      for (let q = 0; q < 7; q++) box(c, 2 + q * 8, 0, 8, 60, FEST[i][q % 2]);
      box(c, 0, 26, 60, 7, FEST[i][1]);
      c.fillStyle = 'rgba(43,34,51,.13)';
      c.beginPath();
      c.ellipse(52, 34, 14, 38, 0, 0, 7);
      c.fill();
      c.restore();
      line(c, [[22, 58], [25, 70]], 1.4, '#6d5560');
      line(c, [[38, 58], [35, 70]], 1.4, '#6d5560');
      rr(c, 23, 69, 14, 11, 2.5, '#b07d4f', 0);
      box(c, 23, 72, 14, 2, '#8a5d3a');
      dye(c, th, 0.8);
    });
    stamp(s, x, y);
  }
}

/* ---------- obiectele noi ---------- */
Object.assign(ART, {
  pianino(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    for (const q of [x + 4, w / 2 - 14]) lit(c, q, h / 2 - 9, 10, 9, 3, '#6b3f22', 0.2);
    lit(c, x, y, w, h - 6, 5, '#c07a3e', 0.32, 0.18);
    lit(c, x - 2, y, w + 4, 8, 3, '#d99350', 0.4);
    lit(c, x + 10, y + 13, w - 20, 15, 3, '#a96530', 0.2);
    /* două sfeșnice și o partitură */
    for (const q of [x + 17, w / 2 - 17]) {
      box(c, q - 1.5, y + 14, 3, 9, '#fff8e6');
      circ(c, q, y + 13, 2.2, '#ffc93c', 0);
      box(c, q - 4, y + 23, 8, 2.5, '#ffd873');
    }
    box(c, -11, y + 11, 22, 16, '#fff8e6');
    for (const q of [0, 1, 2]) box(c, -9, y + 14 + q * 4, 18, 1, 'rgba(43,34,51,.4)');
    rr(c, x + 3, y + 32, w - 6, 14, 2, '#fff', 2.2);
    c.fillStyle = INK;
    for (let i = 0, q = x + 8; q < w / 2 - 9; q += 7, i++) if (i % 7 !== 2 && i % 7 !== 6) c.fillRect(q, y + 33, 3.8, 7.5);
    box(c, x + 3, y + 47, w - 6, 3.5, 'rgba(43,34,51,.3)');
    lit(c, x + 14, y + 53, w - 28, 11, 3, '#a96530', 0.15);
    if (o.wear) {
      box(c, 14, y + 33, 11, 12, INK);
      poly(c, [[26, y + 28], [33, y + 25], [36, y + 35], [30, y + 37]], '#fff', 1.6);
      line(c, [[x + 6, y + 14], [x + 9, y + 24], [x + 5, y + 30]], 2.2, INK);
    }
  },
  chair(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2,
      wood = '#e9c48f';
    /* spătar cu inimă, șezut cu pernă, picioare */
    lit(c, x + 1, y, 7, h, 3, wood, 0.4);
    lit(c, x + 1, y + 2, w * 0.5, 9, 4, wood, 0.4);
    lit(c, x + 1, y + 20, w * 0.36, 6, 3, wood, 0.3);
    lit(c, w / 2 - 9, y + 36, 7, h - 36, 2.5, wood, 0.4);
    if (o.wear) line(c, [[w / 2 - 9, h / 2 - 16], [w / 2 - 2, h / 2 - 11]], 2.4, INK);
    lit(c, x + 4, h / 2 - 13, w - 10, 5, 2, '#d1a56c', 0.3);
    lit(c, x, y + 34, w, 8, 3, wood, 0.45);
    lit(c, x + 5, y + 28, w - 7, 8, 4, '#f6a0b0', 0.4);
    /* funda albă de nuntă */
    poly(c, [[x + 5, y + 14], [x - 3, y + 9], [x - 3, y + 19]], '#fff', 1.6);
    poly(c, [[x + 5, y + 14], [x + 13, y + 9], [x + 13, y + 19]], '#fff', 1.6);
    circ(c, x + 5, y + 14, 2.6, '#fff', 1.6);
  },
  /* tortul: fiecare etaj se duce mai mult decât cel de sub el */
  cake(c, w, h, o) {
    const y = h / 2,
      lean = o.broken ? 0 : (o.lean || 0) * 1;
    const TIERS = [[w - 6, 36, '#fff3e6', '#f6a0b0'], [w - 22, 30, '#ffe3ea', '#fffaf0'], [w - 38, 26, '#fff3e6', '#f6a0b0']];
    lit(c, -w / 2, y - 6, w, 6, 3, '#cfd4da', 0.6);
    let base = y - 6;
    TIERS.forEach(([tw, th0, color, cream], i) => {
      c.save();
      if (o.broken && i === 2) {
        c.translate(15, base + 9);
        c.rotate(1.1);
      } else {
        c.translate(lean * (i + 0.4) * 6 + (o.broken ? i * 6 : 0), base);
        c.rotate(lean * 0.05 * (i + 1) + (o.broken ? 0.09 * i : 0));
      }
      lit(c, -tw / 2, -th0, tw, th0, 5, color, 0.7, 0.1);
      /* crema care curge și perle */
      const n = Math.round(tw / 10),
        cw = tw / n;
      c.beginPath();
      c.moveTo(-tw / 2, -th0 + 2);
      for (let k = 0; k < n; k++) c.arc(-tw / 2 + cw * (k + 0.5), -th0 + 6 + (k % 2) * 3, cw / 2, Math.PI, 0, true);
      c.lineTo(tw / 2, -th0 + 2);
      c.fillStyle = cream;
      c.fill();
      c.lineWidth = 1.6;
      c.strokeStyle = 'rgba(43,34,51,.55)';
      c.stroke();
      for (let k = 0; k <= n; k++) circ(c, -tw / 2 + 3 + ((tw - 6) * k) / n, -4, 2.4, i === 1 ? '#f6a0b0' : '#ffd873', 1);
      if (o.wear || o.broken) circ(c, tw * 0.2, -th0 * 0.45, 5, '#c98a50', 1.4);
      if (i === 2) {
        /* mirii din vârf */
        rr(c, -8, -th0 - 11, 6, 11, 2.5, '#3b3347', 1.5);
        circ(c, -5, -th0 - 13, 3.4, '#f6c79c', 1.5);
        poly(c, [[2, -th0 - 10], [6, -th0 - 10], [10, -th0], [-1, -th0]], '#fff', 1.5);
        circ(c, 4, -th0 - 13, 3.4, '#f6c79c', 1.5);
      }
      c.restore();
      base -= th0 - 1;
    });
    /* mirii ies puțin peste mărimea tortului: h e până la etajul de sus */
    if (o.broken) for (const [q, s] of [[-26, 5], [-14, 3.5], [27, 6]]) circ(c, q, y - 5, s, '#f6a0b0', 1.6);
  },
});
for (const k in IT) IT[k].draw = ART[k];
