/*
  coastdraw.js: desenul lumii 4: marea și plaja din fundal, pontoanele, nisipul, tunelurile, feribotul,
  rafalele, sosirile și obiectele noi. Regulile lor sunt în coast.js.
*/

/* ---------- semnele ---------- */
PICTO.pontoon = (c) => {
  c.lineWidth = 3;
  c.beginPath();
  for (const y of [6, 13]) {
    c.moveTo(-18, y);
    for (let i = 0; i < 3; i++) c.quadraticCurveTo(-15 + i * 12, y - 6, -12 + i * 12, y), c.quadraticCurveTo(-9 + i * 12, y + 5, -6 + i * 12, y);
  }
  c.stroke();
  poly(c, [[-16, -4], [16, -8], [16, -2], [-16, 2]], INK, 0);
};
PICTO.sand = (c) => {
  c.beginPath();
  c.moveTo(-19, 9);
  c.quadraticCurveTo(-7, -13, 3, 4);
  c.quadraticCurveTo(9, -5, 19, 9);
  c.closePath();
  c.fillStyle = INK;
  c.fill();
  for (const [x, y] of [[-13, -7], [9, -9], [15, -4], [2, -8]]) circ(c, x, y, 1.8, INK, 0);
};
PICTO.tunnel = (c) => {
  c.lineWidth = 3.4;
  c.beginPath();
  c.moveTo(-17, -10);
  c.lineTo(17, -10);
  c.moveTo(0, -6);
  c.lineTo(0, 13);
  c.stroke();
  poly(c, [[0, -8], [-6, 0], [6, 0]], INK, 0);
  poly(c, [[0, 15], [-6, 7], [6, 7]], INK, 0);
};

/* ---------- fundalul: marea, digul și plaja ---------- */
const SEA_W = 900;
function seaStrip(th) {
  return sprite('sea' + th.id, SEA_W, 170, sharp(), (c) => {
    /* valuri lungi, tot mai mari spre noi */
    c.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const u = rnd(i + 3),
        y = 8 + u * u * 150,
        w = 10 + u * 34,
        x = rnd(i + 90) * (SEA_W - w);
      c.lineWidth = 1 + u * 2.2;
      c.strokeStyle = i % 3 ? 'rgba(255,255,255,.4)' : 'rgba(20,60,100,.13)';
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + w / 2, y - 2 - u * 3, x + w, y);
      c.stroke();
    }
  });
}
const ISLE_W = 1300;
/* insule, un far și un port în zare */
function isleStrip(th) {
  return sprite('isle' + th.id, ISLE_W, 120, sharp(), (c) => {
    const land = mix(th.far, th.sky[1], 0.25);
    for (const [x, w, h] of [[110, 190, 34], [240, 130, 22], [700, 260, 46], [860, 150, 28], [1130, 150, 24]]) {
      c.beginPath();
      c.moveTo(x - w / 2, 120);
      c.bezierCurveTo(x - w / 4, 120 - h * 1.3, x + w / 5, 120 - h * 1.2, x + w / 2, 120);
      c.fillStyle = land;
      c.fill();
      c.beginPath();
      c.moveTo(x, 120 - h * 0.86);
      c.quadraticCurveTo(x + w / 4, 120 - h * 0.6, x + w / 2, 120);
      c.lineTo(x + w * 0.1, 120);
      c.fillStyle = 'rgba(60,80,110,.13)';
      c.fill();
    }
    /* farul */
    poly(c, [[703, 78], [705, 38], [715, 38], [717, 78]], '#fff', 0);
    for (const y of [44, 58]) box(c, 703.5, y, 13, 7, '#e4706a');
    box(c, 702, 30, 16, 8, '#ffe28a');
    poly(c, [[700, 31], [710, 22], [720, 31]], '#c9584c', 0);
    if (th.harbor) {
      /* macarale de port */
      for (const x of [330, 420, 1010]) {
        c.strokeStyle = mix('#c9584c', th.sky[1], 0.25);
        c.lineWidth = 3.4;
        c.beginPath();
        c.moveTo(x, 120);
        c.lineTo(x, 48);
        c.lineTo(x + 52, 48);
        c.moveTo(x + 18, 120);
        c.lineTo(x + 18, 48);
        c.moveTo(x - 16, 48);
        c.lineTo(x, 36);
        c.lineTo(x + 50, 48);
        c.stroke();
      }
      for (let i = 0; i < 9; i++) box(c, 470 + (i % 5) * 26 + (i > 4 ? 12 : 0), i > 4 ? 98 : 109, 24, 11, ['#e4706a', '#4fb3d9', '#ffc93c', '#6fb07a'][i % 4]);
    }
    dye(c, th, 0.7);
  });
}
function boat(x, y, k, kind, th) {
  g.save();
  g.translate(snap1(x), y);
  g.scale(k, k);
  if (kind) {
    poly(g, [[-1, -8], [-1, -46], [-24, -10]], tone(th, '#ffffff', 0.7), 0);
    poly(g, [[3, -8], [3, -40], [18, -10]], tone(th, '#f6a08e', 0.7), 0);
    poly(g, [[-26, -7], [24, -7], [16, 4], [-19, 4]], tone(th, '#c9584c', 0.7), 0);
  } else {
    poly(g, [[-46, -9], [48, -9], [38, 6], [-38, 6]], tone(th, '#3f5d86', 0.7), 0);
    box(g, -26, -22, 40, 13, tone(th, '#ffffff', 0.7));
    box(g, -18, -33, 22, 11, tone(th, '#ffffff', 0.7));
    box(g, 6, -38, 7, 16, tone(th, '#e4706a', 0.7));
    for (let i = 0; i < 4; i++) box(g, -21 + i * 9, -19, 5, 5, tone(th, '#7fb4d6', 0.7));
  }
  g.restore();
}
const BEACH_W = 1100;
function beachStrip(th) {
  return sprite('beach' + th.id, BEACH_W, 150, sharp(), (c) => {
    const y = 128,
      shade = (x, w) => {
        c.fillStyle = 'rgba(90,60,60,.16)';
        c.beginPath();
        c.ellipse(x + 8, y + 3, w, 4.5, 0, 0, 7);
        c.fill();
      };
    if (th.rain || th.harbor) {
      /* stânci și lăzi de port */
      for (let i = 0; i < 9; i++) {
        const x = 50 + i * 122 + rnd(i) * 40,
          q = 13 + rnd(i + 4) * 14;
        shade(x, q * 1.4);
        if (th.harbor && i % 2) {
          for (let k = 0; k < 3; k++) {
            box(c, x - 26 + k * 27 - (k > 1 ? 40 : 0), y - (k > 1 ? 38 : 19), 25, 19, ['#c98a50', '#5a9bb8', '#d9705c'][k]);
            box(c, x - 26 + k * 27 - (k > 1 ? 40 : 0), y - (k > 1 ? 38 : 19), 25, 3, 'rgba(255,255,255,.3)');
          }
        } else {
          poly(c, [[x - q * 1.5, y + 3], [x - q, y - q * 0.7], [x - q * 0.1, y - q * 1.1], [x + q, y - q * 0.6], [x + q * 1.4, y + 3]], '#8f8a94', 0);
          poly(c, [[x + q * 0.1, y - q], [x + q, y - q * 0.6], [x + q * 1.4, y + 3], [x + q * 0.3, y + 3]], 'rgba(43,34,71,.2)', 0);
        }
      }
      return dye(c, th);
    }
    /* cabine de plajă în dungi */
    for (const [x, col] of [[90, '#4fb3d9'], [138, '#f0846a'], [186, '#ffc93c'], [690, '#6fc29a'], [738, '#f0846a']]) {
      shade(x + 18, 24);
      box(c, x, y - 46, 38, 48, '#fff6e6');
      for (let i = 0; i < 4; i++) box(c, x + i * 10, y - 46, 5, 48, col);
      box(c, x + 12, y - 28, 15, 30, mix(col, '#2b2247', 0.35));
      box(c, x + 30, y - 46, 8, 48, 'rgba(43,34,71,.14)');
      poly(c, [[x - 5, y - 44], [x + 19, y - 64], [x + 43, y - 44]], col, 0);
    }
    /* umbrele, prosoape și șezlonguri */
    [[330, '#e4706a'], [430, '#4fb3d9'], [540, '#ffc93c'], [880, '#4fb3d9'], [985, '#e4706a']].forEach(([x, col], i) => {
      shade(x + 6, 40);
      line(c, [[x, y + 2], [x + 5, y - 56]], 3.4, '#8a5d3f');
      c.save();
      c.beginPath();
      c.ellipse(x + 5, y - 46, 36, 25, 0.06, Math.PI, 0);
      c.clip();
      for (let k = 0; k < 7; k++) box(c, x - 32 + k * 11, y - 80, 11, 50, k % 2 ? '#fffaf0' : col);
      box(c, x + 20, y - 80, 30, 50, 'rgba(43,34,71,.12)');
      c.restore();
      poly(c, [[x + 18, y - 4], [x + 50, y - 4], [x + 64, y - 22], [x + 60, y - 24], [x + 47, y - 9], [x + 18, y - 9]], '#fff', 0);
      box(c, x - 46, y - 1, 32, 4, ['#6fc29a', '#f6a0b0', '#8f9be0'][i % 3]);
      if (i % 2) for (const [a, b] of [[80, '#ff8f42'], [84, '#fff']]) circ(c, x + a, y - 5, a === 80 ? 7 : 3, b, 0);
    });
    dye(c, th);
  });
}
function palmSprite(v, th) {
  const k = [1.15, 0.95, 1.05][v];
  return sprite('palm' + v + th.id, 130 * k, 170 * k, sharp(), (c) => {
    c.scale(k, k);
    const bend = [10, -8, 14][v],
      tx = 65 + bend,
      ty = 52;
    c.lineCap = 'round';
    for (const [w, col, d] of [[10, '#8a5d3f', 0], [4, '#b98a5c', -2]]) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.beginPath();
      c.moveTo(60 + d, 168);
      c.quadraticCurveTo(58 + d - bend * 0.4, 108, tx + d, ty);
      c.stroke();
    }
    const frond = (dx, dy, col, w) => {
      c.beginPath();
      c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + dx * 0.45, ty - 26 + dy * 0.1, tx + dx, ty + dy);
      c.quadraticCurveTo(tx + dx * 0.5, ty - 26 + dy * 0.1 + w, tx, ty + 4);
      c.fillStyle = col;
      c.fill();
    };
    for (const [dx, dy] of [[-54, 26], [54, 28], [-34, 44], [36, 44]]) frond(dx, dy, '#3f8a62', 17);
    for (const [dx, dy] of [[-58, 4], [57, 6], [-36, -26], [34, -28]]) frond(dx, dy, '#5cab6c', 14);
    for (const [a, b] of [[-5, 4], [5, 6], [0, 9]]) circ(c, tx + a, ty + b, 4.4, '#8a5d3f', 0);
    dye(c, th);
  });
}
function drawSeaside(th, S, bottom) {
  const hz = bottom - 176 * S;
  drawStrip(isleStrip(th), ISLE_W, 120, S, 0.05, hz + 3 * S);
  const q = g.createLinearGradient(0, hz, 0, hz + 170 * S);
  q.addColorStop(0, tone(th, th.sea[0], 0.5));
  q.addColorStop(1, tone(th, th.sea[1], 0.5));
  g.fillStyle = q;
  g.fillRect(0, hz, CW, 200 * S);
  g.fillStyle = 'rgba(255,255,255,.5)';
  g.fillRect(0, hz, CW, 2.5 * S);
  drawStrip(seaStrip(th), SEA_W, 170, S, 0.12, hz + 170 * S);
  /* sclipiri care se mișcă */
  if (!lite) {
    g.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 22; i++) {
      const a = Math.sin(T * (1 + rnd(i) * 1.6) + i * 1.9);
      if (a < 0.25) continue;
      const x = (((rnd(i + 40) * CW * 1.2 - X * 0.1 * S) % CW) + CW) % CW,
        y = hz + (8 + rnd(i + 8) * 90) * S,
        w = a * (4 + rnd(i) * 9) * S;
      g.fillRect(x - w / 2, y, w, 1.6 * S);
    }
  }
  /* bărci */
  for (let i = 0; i < 4; i++) {
    const span = CW + 500 * S,
      x = ((((rnd(i + 2) + i) * span * 0.31 - X * (0.12 + i * 0.03) * S + T * (i % 2 ? 7 : -5)) % span) + span) % span - 200 * S,
      storm = th.rain ? 5 : 1.6;
    boat(x, hz + (14 + i * 21) * S + Math.sin(T * 1.6 + i * 2) * storm * S, S * (0.5 + i * 0.17), i % 2, th);
  }
  /* pescăruși */
  if (!th.rain && !lite) {
    g.strokeStyle = tone(th, '#ffffff', 0.4);
    g.lineWidth = 2.6 * S;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const w = CW + 300,
        x = ((((i * 0.23 + rnd(i) * 0.1) * w * 1.3 - X * 0.16 + T * (18 + i * 4)) % w) + w) % w - 150,
        y = hz - (20 + rnd(i + 6) * 90) * S + Math.sin(T * 0.9 + i) * 9,
        up = Math.sin(T * 5 + i * 2) * 5 * S;
      g.moveTo(x - 13 * S, y - up);
      g.quadraticCurveTo(x - 5 * S, y - 5 * S, x, y);
      g.quadraticCurveTo(x + 5 * S, y - 5 * S, x + 13 * S, y - up);
    }
    g.stroke();
    g.lineCap = 'butt';
  }
  /* spuma și plaja */
  const top = bottom - 40 * S,
    foam = Math.sin(T * 0.8) * 4 * S;
  g.fillStyle = 'rgba(255,255,255,.8)';
  g.beginPath();
  g.moveTo(0, CH);
  for (let x = 0; x <= CW + 20; x += 20) g.lineTo(x, top - 5 * S + foam + Math.sin((x + X * 0.45 * S) / 46) * 4 * S);
  g.lineTo(CW, CH);
  g.fill();
  g.fillStyle = tone(th, mix(th.grass[1], '#8a6a55', 0.22));
  g.beginPath();
  g.moveTo(0, CH);
  for (let x = 0; x <= CW + 20; x += 20) g.lineTo(x, top + foam * 0.7 + 2 * S + Math.sin((x + X * 0.45 * S) / 46) * 4 * S);
  g.lineTo(CW, CH);
  g.fill();
  g.fillStyle = tone(th, th.grass[0]);
  g.beginPath();
  g.moveTo(0, CH);
  for (let x = 0; x <= CW + 20; x += 20) g.lineTo(x, top + 12 * S + Math.sin((x + X * 0.45 * S) / 60 + 1) * 3 * S);
  g.lineTo(CW, CH);
  g.fill();
  drawStrip(beachStrip(th), BEACH_W, 150, S, 0.5, bottom + 22 * S);
  const sp = 330 * S,
    o = X * 0.56 * S,
    i0 = Math.floor(o / sp) - 1;
  for (let i = i0; i < i0 + CW / sp + 3; i++) {
    const s = palmSprite(Math.floor(rnd(i + 21) * 3), th),
      x = i * sp - o + rnd(i) * sp * 0.5,
      w = s.width / DPR,
      h = s.height / DPR;
    g.save();
    g.translate(x, bottom + 8 * S);
    g.transform(1, 0, Math.sin(T * 1.1 + i) * 0.02 + gust * 0.15, 1, 0, 0);
    g.drawImage(s, -w * 0.46, -h, w, h);
    g.restore();
  }
}
/* iarba de dune din fața drumului */
function duneFront(c, th) {
  for (const [x, y, q] of [[70, 92, 52], [160, 98, 44], [400, 94, 54], [500, 100, 46]]) {
    circ(c, x, y, q, th.grass[2], 0);
    circ(c, x - 3, y + 4, q - 1, th.grass[1], 0);
  }
  c.lineCap = 'round';
  for (const x0 of [84, 380, 520])
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(x0 + i * 4, 62);
      c.quadraticCurveTo(x0 + i * 4, 40, x0 + i * 4 + (i - 4) * 5, 24 + rnd(i + x0) * 14);
      c.lineWidth = 2.6;
      c.strokeStyle = i % 2 ? '#8fae6a' : '#6f9a5e';
      c.stroke();
    }
  /* o stea de mare */
  c.beginPath();
  for (let i = 0; i < 10; i++) c.lineTo(250 + Math.sin((i * Math.PI) / 5) * (i % 2 ? 5 : 12), 62 - Math.cos((i * Math.PI) / 5) * (i % 2 ? 5 : 12));
  c.fillStyle = '#f0846a';
  c.fill();
  dye(c, th);
}

/* ---------- pe drum: pontoane, nisip, feribot și tuneluri ---------- */
/* malul de piatră, unde se termină pământul */
function quay(th, x, y, bot) {
  if (x < -CW || x > CW * 2) return;
  rr(g, x, y + 3, 22, bot + 900, 0, tone(th, '#a59a98', 0.6), 3);
  for (let i = 0; i < 9; i++) line(g, [[x + 2, y + 26 + i * 24], [x + 20, y + 26 + i * 24]], 2, 'rgba(43,34,51,.35)');
  rr(g, x - 4, y - 1, 30, 10, 3, tone(th, '#d3c8c0', 0.6), 3);
}
function drawPontoons(th, wx, wy, l, r, bot) {
  for (const q of route.pontoons) {
    const a = Math.max(l, wx(q.a)),
      b = Math.min(r, wx(q.b));
    if (b <= a) continue;
    /* apa în locul pământului */
    g.beginPath();
    g.moveTo(a, bot + 900);
    for (let x = a; x < b + 10; x += 10) g.lineTo(Math.min(x, b), wy(H(Math.min(x, b) + X)) - 5);
    g.lineTo(b, bot + 900);
    g.fillStyle = tone(th, th.sea?.[0] || '#5cc0d9', 0.6);
    g.fill();
    /* plăcile care plutesc, fiecare înclinată după val */
    const long = 122;
    for (let x = q.a + Math.floor((a + X - q.a) / long) * long; x < b + X; x += long) {
      const x1 = Math.min(x + long, q.b),
        ya = wy(H(x + 1)),
        yb = wy(H(x1 - 1));
      g.save();
      g.translate(wx(x), ya);
      g.transform(1, (yb - ya) / (x1 - x), 0, 1, 0, 0);
      const w = x1 - x;
      for (const k of [0.2, 0.8]) rr(g, w * k - 21, 12, 42, 25, 11, tone(th, '#e4706a', 0.5), 2.6);
      rr(g, 1, 0, w - 2, 15, 3, tone(th, '#b98a5c', 0.6), 2.8);
      for (let i = 12; i < w - 4; i += 14) box(g, i, 2, 2, 11, 'rgba(43,34,51,.3)');
      circ(g, 0, 8, 4, '#59606f', 2);
      g.restore();
    }
    /* valul din față */
    g.beginPath();
    g.moveTo(a, bot + 900);
    for (let x = a; x < b + 10; x += 10) {
      const p = Math.min(x, b);
      g.lineTo(p, wy(H(p + X)) + 31 + Math.sin((p + X) / 23 + T * 3) * 2.5);
    }
    g.lineTo(b, bot + 900);
    g.fillStyle = tone(th, th.sea?.[1] || '#3f93b5', 0.6);
    g.globalAlpha = 0.82;
    g.fill();
    g.globalAlpha = 1;
    g.beginPath();
    for (let x = a; x < b + 10; x += 10) {
      const p = Math.min(x, b);
      g.lineTo(p, wy(H(p + X)) + 31 + Math.sin((p + X) / 23 + T * 3) * 2.5);
    }
    g.lineWidth = 3.4;
    g.strokeStyle = 'rgba(255,255,255,.75)';
    g.stroke();
    quay(th, wx(q.a) - 22, wy(q.base), bot);
    quay(th, wx(q.b), wy(q.base), bot);
  }
}
function drawSand(th, wx, wy, l, r, bot) {
  for (const q of route.sand) {
    const a = Math.max(l, wx(q.a)),
      b = Math.min(r, wx(q.b));
    if (b <= a) continue;
    /* la capete, nisipul se subțiază peste asfalt */
    roadShape(wx, wy, a, b, 0);
    if (b === wx(q.b)) g.lineTo(b + 70, wy(H(q.b + 70)) + 1);
    g.lineTo(b, wy(H(b + X)) + 58);
    for (let x = b; x > a; x -= 14) g.lineTo(x, wy(H(x + X)) + 58);
    g.lineTo(a, wy(H(a + X)) + 58);
    if (a === wx(q.a)) g.lineTo(a - 70, wy(H(q.a - 70)) + 1);
    g.closePath();
    g.fillStyle = tone(th, '#f0cb7c', 0.7);
    g.fill();
    const band = (dy, w, color) => {
      roadShape(wx, wy, a, b, dy);
      g.lineWidth = w;
      g.strokeStyle = color;
      g.stroke();
    };
    band(3, 7, tone(th, '#fff0c2', 0.6));
    band(40, 4, 'rgba(180,120,60,.2)');
    /* riduri de vânt și scoici */
    for (let i = Math.floor((X + a) / 46); i <= (X + b) / 46; i++) {
      const x = i * 46 + rnd(i) * 30;
      if (!inZone([q], x) || !inZone([q], x + 24)) continue;
      const y = wy(H(x)) + 15 + rnd(i + 2) * 28;
      g.beginPath();
      g.moveTo(wx(x), y);
      g.quadraticCurveTo(wx(x) + 11, y - 6, wx(x) + 24, y);
      g.lineWidth = 2.2;
      g.strokeStyle = 'rgba(170,110,60,.4)';
      g.stroke();
      if (rnd(i + 9) < 0.16) circ(g, wx(x) + 8, y + 9, 3.4, i % 2 ? '#fff' : '#f6a0b0', 1.4);
    }
  }
}
/* nisipul de peste roți, cât ești afundat */
function drawSink(wx, wy) {
  if (sink < 0.05) return;
  g.fillStyle = tone(TH[L.th], '#f0cb7c', 0.7);
  for (const ax of AX) {
    const y = wy(H(X + ax)) + 6;
    g.beginPath();
    g.ellipse(ax, y, 34 + sink * 24, 8 + sink * 26, 0, Math.PI, 0);
    g.fill();
  }
}
function drawTunnelBack(th, wx, wy, l, r) {
  for (const q of route.tunnels) {
    const a = wx(q.a),
      b = wx(q.b);
    if (b < l - 60 || a > r + 60) continue;
    const roof = wy(q.base + q.clear),
      L0 = Math.max(l - 30, a),
      R0 = Math.min(r + 30, b);
    /* interiorul întunecat, cu becuri */
    roadShape(wx, wy, L0, R0, 0);
    g.lineTo(R0, roof - 4);
    g.lineTo(L0, roof - 4);
    g.closePath();
    g.fillStyle = '#4a4152';
    g.fill();
    for (let x = q.a + 60; x < q.b; x += 150) {
      const p = wx(x);
      if (p < l - 60 || p > r + 60) continue;
      g.drawImage(glow('#ffd98a'), p - 80, roof - 60, 160, 160);
      rr(g, p - 13, roof - 2, 26, 8, 3, '#ffe9a8', 2);
      box(g, p + 72, roof, 6, wy(H(x + 75)) - roof, 'rgba(0,0,0,.18)');
    }
  }
}
function drawTunnelFront(th, wx, wy, l, r) {
  for (const q of route.tunnels) {
    const a = wx(q.a),
      b = wx(q.b);
    if (b < l - 260 || a > r + 120) continue;
    const roof = wy(q.base + q.clear),
      rock = tone(th, mix(th.grass[2], '#7a5a4c', 0.4)),
      low = wy(q.base);
    /* stânca de deasupra */
    const pts = [[a - 34, roof]];
    const n = Math.max(4, Math.round((q.b - q.a) / 130));
    for (let i = 0; i <= n; i++) pts.push([a - 20 + ((b - a + 40) * i) / n, roof - 62 - Math.sin((i / n) * Math.PI) * 46 - rnd(i + n) * 26]);
    pts.push([b + 34, roof]);
    poly(g, pts, rock, 3.2);
    for (let i = 0; i < n * 2; i++) line(g, [[a + ((b - a) * (i + 0.3)) / (n * 2), roof - 18 - rnd(i) * 34], [a + ((b - a) * (i + 0.3)) / (n * 2) + 22, roof - 24 - rnd(i) * 34]], 3, 'rgba(43,34,51,.2)');
    /* grinzile cu dungi și înălțimea scrisă */
    for (const [x, s] of [[a, 1], [b, -1]]) {
      rr(g, x - 9, roof - 6, 18, low - roof + 8, 2, tone(th, '#b9a99c', 0.6), 2.8);
      if (s < 0) continue;
      g.save();
      rr(g, x - 28, roof - 26, 96, 26, 3, '#ffc93c', 3);
      g.beginPath();
      g.rect(x - 26, roof - 24, 92, 22);
      g.clip();
      for (let i = -1; i < 6; i++) poly(g, [[x - 28 + i * 22, roof], [x - 17 + i * 22, roof], [x - 5 + i * 22, roof - 26], [x - 16 + i * 22, roof - 26]], INK, 0);
      g.restore();
      rr(g, x + 1, roof - 54, 62, 28, 5, '#fff', 3);
      g.font = `800 18px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#c9362a';
      g.fillText(tr('meters', { n: decimal(q.clear / 60) }), x + 32, roof - 39);
    }
  }
}
/* linia de la încărcare: până unde ai voie */
function drawLoadLimit() {
  const h = loadLimit();
  if (!h) return;
  const over = topY() < -h;
  g.setLineDash([12, 7]);
  line(g, [[BED0 - 30, -h], [BED1 + 14, -h]], 4, over ? '#e4483a' : '#38a169');
  g.setLineDash([]);
  rr(g, BED0 - 92, -h - 15, 62, 30, 6, over ? '#ffb3a6' : '#c9f0d4', 3);
  g.font = `800 18px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = INK;
  g.fillText(tr('meters', { n: decimal((h + 62) / 60) }), BED0 - 61, -h + 1);
}
/* feribotul: puntea de la plecare, cu apă în jur */
function drawFerry(th, wx, wy, l, r, bot) {
  if (!L.ferry) return;
  const x0 = -470,
    x1 = 330;
  if (wx(x1) < l - 60) return;
  const y = wy(0),
    tilt = mode === 'load' ? -A * 0.8 : Math.sin(T * 1.2) * 0.008,
    a = Math.max(l - 20, wx(-3000)),
    b = Math.min(r + 20, wx(x1 + 6));
  box(g, a, y - 8, b - a, bot + 900, tone(th, th.sea[1], 0.6));
  g.save();
  g.translate(wx(0), y);
  g.rotate(tilt);
  poly(g, [[x0, 0], [x1, 0], [x1 - 22, 74], [x0 + 60, 74]], '#e9eef2', 3.4);
  poly(g, [[x0 + 14, 30], [x1 - 9, 30], [x1 - 22, 74], [x0 + 60, 74]], '#3f6fa8', 2.6);
  rr(g, x0, -4, x1 - x0, 12, 3, '#7d8794', 3);
  for (let i = 0; i < 7; i++) circ(g, x0 + 110 + i * 92, 19, 6, '#8fc4dc', 2.2);
  /* balustrada și puntea de comandă din spate */
  rr(g, x0 + 18, -150, 116, 148, 6, '#fff', 3.2);
  rr(g, x0 + 30, -138, 92, 32, 4, '#8fc4dc', 2.8);
  rr(g, x0 + 60, -198, 34, 50, 4, '#e4706a', 3);
  box(g, x0 + 62, -186, 30, 10, '#fff');
  for (let i = 0; i < 6; i++) rr(g, x0 + 160 + i * 100, -42, 5, 40, 1, '#c3ccd4', 2);
  line(g, [[x0 + 136, -40], [x1 - 100, -40]], 4, '#c3ccd4');
  circ(g, x0 + 200, -24, 12, '#e4706a', 2.6);
  circ(g, x0 + 200, -24, 5, '#fff', 2);
  g.restore();
  g.beginPath();
  g.moveTo(a, bot + 900);
  for (let x = a; x < b + 10; x += 10) g.lineTo(Math.min(x, b), y + 52 + Math.sin((x + X) / 38 + T * 2) * 5);
  g.lineTo(b, bot + 900);
  g.fillStyle = tone(th, th.sea[0], 0.6);
  g.globalAlpha = 0.88;
  g.fill();
  g.globalAlpha = 1;
  quay(th, wx(x1 + 6), y, bot);
}
function drawCoastRoad(th, wx, wy, l, r, bot) {
  drawSand(th, wx, wy, l, r, bot);
  drawPontoons(th, wx, wy, l, r, bot);
  drawFerry(th, wx, wy, l, r, bot);
  drawTunnelBack(th, wx, wy, l, r);
}

/* ---------- peste camion ---------- */
function drawCoast(th, wx, wy, l, r) {
  drawSink(wx, wy);
  drawTunnelFront(th, wx, wy, l, r);
  const o = mode === 'drive' && !wreck && L.tank && tank();
  if (o && !o.broken) {
    const p = toWorld(o.b.position),
      x = wx(p.x),
      y = wy(p.y) - o.def.h / 2 - 34,
      C = COAST.tank,
      left = Math.max(0, (o.water - C.least) / (1 - C.least));
    rr(g, x - 44, y, 88, 14, 7, '#fff', 2.5);
    if (left > 0.04) rr(g, x - 42, y + 2, 84 * left, 10, 5, left < 0.35 ? '#ff7a4a' : '#3fa9dc', 0);
  }
}
/* rafala: un panou care anunță când vine și cât mai ține */
function drawCoastHud() {
  if (!L.gusts || mode !== 'drive' || fin || wind.state === 'calm') return;
  const blow = wind.state === 'blow',
    text = blow ? tr('gustNow') : tr('gustIn', { n: Math.ceil(wind.t) });
  g.save();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.font = `800 20px ${FONT}`;
  const w = g.measureText(text).width + 72,
    x = CW - w - 14,
    y = CH * 0.36,
    k = blow ? 1 + Math.sin(T * 16) * 0.02 : 1;
  g.translate(x + w / 2, y);
  g.scale(k, k);
  rr(g, -w / 2, -25, w, 50, 15, blow ? '#ffb3a6' : '#ffe08a', 3);
  g.lineCap = 'round';
  g.lineWidth = 4;
  g.strokeStyle = INK;
  g.beginPath();
  for (const [q, n] of [[-9, 24], [0, 30], [9, 20]]) {
    const s = Math.sin(T * 9 + q) * 3;
    g.moveTo(-w / 2 + 14 + s, q);
    g.lineTo(-w / 2 + 14 + n + s, q);
  }
  g.stroke();
  g.lineCap = 'butt';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillStyle = INK;
  g.fillText(text, -w / 2 + 56, 2);
  g.restore();
}

/* ---------- la sosire ---------- */
function coastArrival(x, y) {
  if (L.finish === 'hotel') {
    const at = x + 170;
    lit(g, at, y - 176, 200, 178, 4, '#fff3dc', 0.4);
    for (let r0 = 0; r0 < 3; r0++) for (let i = 0; i < 4; i++) {
      rr(g, at + 16 + i * 46, y - 164 + r0 * 44, 28, 27, 2, '#7fbcd6', 2.2);
      rr(g, at + 12 + i * 46, y - 140 + r0 * 44, 36, 8, 2, '#f0846a', 2);
    }
    rr(g, at + 82, y - 36, 36, 38, 3, '#5a86a8', 2.6);
    for (let i = 0; i < 10; i++) rr(g, at - 4 + i * 20.8, y - 192, 20.8, 20, [2, 2, 8, 8], i % 2 ? '#fff' : '#4fb3d9', 2);
    person(x + 96, y + 2, '#f0846a', { wave: 2, hat: 1, hair: '#6b4030' });
    person(x + 132, y + 2, '#4fb3d9', { skirt: 1, wave: 1, hair: '#e2c071' });
  }
  if (L.finish === 'lighthouse') {
    const at = x + 260,
      a = T * 0.9;
    g.save();
    g.globalAlpha = 0.35;
    for (const s of [0, Math.PI]) poly(g, [[at, y - 246], [at + Math.cos(a + s) * 520, y - 290], [at + Math.cos(a + s) * 520, y - 200]], '#fff0b0', 0);
    g.restore();
    poly(g, [[at - 40, y + 2], [at - 25, y - 222], [at + 25, y - 222], [at + 40, y + 2]], '#fff', 3);
    for (const [q, w] of [[-190, 28], [-118, 33], [-46, 38]]) poly(g, [[at - w + 1, y + q], [at + w - 1, y + q], [at + w + 2, y + q + 36], [at - w - 2, y + q + 36]], '#e4483a', 2.4);
    rr(g, at - 34, y - 230, 68, 10, 3, '#59606f', 2.8);
    g.drawImage(glow('#ffe28a'), at - 60, y - 306, 120, 120);
    rr(g, at - 17, y - 262, 34, 32, 3, '#ffe28a', 2.8);
    poly(g, [[at - 24, y - 260], [at, y - 286], [at + 24, y - 260]], '#e4483a', 2.8);
    rr(g, at - 11, y - 34, 22, 36, [10, 10, 1, 1], '#5a4a55', 2.6);
    person(x + 130, y + 2, '#ffc93c', { wave: 2, hat: 1, hair: '#8c8a99' });
  }
  if (L.finish === 'bar') {
    const at = x + 180;
    for (const q of [6, 176]) rr(g, at + q, y - 104, 9, 106, 2, '#8a5d3f', 2.6);
    rr(g, at - 4, y - 50, 198, 52, 4, '#c98a50', 3);
    for (let i = 0; i < 9; i++) box(g, at + 4 + i * 21, y - 47, 2.5, 46, 'rgba(43,34,51,.25)');
    rr(g, at - 12, y - 58, 214, 11, 3, '#e2b071', 2.8);
    poly(g, [[at - 26, y - 96], [at + 34, y - 154], [at + 158, y - 154], [at + 216, y - 96]], '#e8c46a', 3);
    for (let i = 0; i < 12; i++) line(g, [[at - 14 + i * 20, y - 97], [at - 18 + i * 20, y - 84]], 4, '#c99a45');
    for (const [q, col] of [[40, '#ff8f42'], [70, '#6fd08c'], [128, '#f6a0b0']]) {
      poly(g, [[at + q - 8, y - 78], [at + q + 8, y - 78], [at + q + 4, y - 59], [at + q - 4, y - 59]], col, 2);
      line(g, [[at + q + 2, y - 78], [at + q + 9, y - 90]], 2, INK);
    }
    person(at + 98, y - 6, '#4fb3d9', { wave: 1, hair: '#3d2b26', skin: '#c98d63' });
    rr(g, at - 12, y - 58, 214, 11, 3, '#e2b071', 2.8);
    person(x + 110, y + 2, '#f0846a', { skirt: 1, wave: 2, hair: '#a5532c' });
    person(x + 145, y + 2, '#6ba55c', { wave: 1, hat: 1, hair: '#6b4030' });
  }
  if (L.finish === 'aquarium') {
    const at = x + 150;
    lit(g, at, y - 150, 300, 152, 6, '#3f7fb0', 0.3);
    g.save();
    g.beginPath();
    g.roundRect(at + 22, y - 122, 256, 84, 40);
    g.fillStyle = '#7fd4e8';
    g.fill();
    g.clip();
    box(g, at, y - 60, 300, 40, '#5cb8d6');
    for (let i = 0; i < 6; i++) {
      const p = at + 20 + ((i * 57 + T * (16 + i * 5)) % 290),
        v = y - 104 + (i % 3) * 22 + Math.sin(T + i) * 4;
      poly(g, [[p - 8, v], [p - 18, v - 7], [p - 18, v + 7]], ['#ff8f42', '#ffd75a', '#f6a0b0'][i % 3], 0);
      circ(g, p, v, 8, ['#ff8f42', '#ffd75a', '#f6a0b0'][i % 3], 0);
      circ(g, p + 4, v - 2, 1.6, INK, 0);
    }
    g.restore();
    g.beginPath();
    g.roundRect(at + 22, y - 122, 256, 84, 40);
    g.lineWidth = 4;
    g.strokeStyle = INK;
    g.stroke();
    /* rechinul de pe acoperiș */
    g.save();
    g.translate(at + 150, y - 172);
    sharkShape(g, 1.5, 0);
    g.restore();
    person(x + 78, y + 2, '#4fb3d9', { wave: 2, hair: '#3d2b26' });
    person(x + 112, y + 2, '#ffc93c', { skirt: 1, wave: 1, hair: '#e2c071' });
    rr(g, at + 126, y - 34, 48, 36, 3, '#2f5577', 2.6);
  }
}

/* ---------- obiectele noi ---------- */
function sharkShape(c, k, wag) {
  c.save();
  c.scale(k, k);
  poly(c, [[-30, 0], [-48, -17 + wag], [-41, 0], [-47, 13 + wag]], '#6f8aa6', 2 / k);
  poly(c, [[-5, -11], [2, -27], [11, -11]], '#6f8aa6', 2 / k);
  const body = new Path2D('M-34 0Q-6 -23 38 -4Q43 1 34 5Q-4 20 -34 0');
  c.fillStyle = '#7f9ab6';
  c.fill(body);
  c.save();
  c.clip(body);
  c.beginPath();
  c.ellipse(4, 15, 36, 11, 0, 0, 7);
  c.fillStyle = '#eef5fa';
  c.fill();
  c.restore();
  c.lineWidth = 2.2 / k;
  c.strokeStyle = INK;
  c.stroke(body);
  poly(c, [[2, 7], [-8, 21], [13, 9]], '#6f8aa6', 2 / k);
  circ(c, 25, -4, 2.3, INK, 0);
  c.beginPath();
  c.moveTo(21, 6);
  c.quadraticCurveTo(28, 8, 34, 2.5);
  c.stroke();
  for (const q of [10, 14]) line(c, [[q, -3], [q - 1, 4]], 1.4, 'rgba(43,34,71,.5)');
  c.restore();
}
Object.assign(ART, {
  bed(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2,
      down = Math.min(6, (o.squash || 0) * 40);
    lit(c, x, h / 2 - 8, w, 8, 3, '#a5714f', 0.3);
    /* arcurile */
    c.strokeStyle = '#8c94a4';
    c.lineWidth = 2.6;
    for (let i = 0; i < 9; i++) {
      const q = x + 13 + i * 20;
      c.beginPath();
      for (let k = 0; k < 6; k++) c.lineTo(q + (k % 2 ? 6 : -6), h / 2 - 8 - (k * (13 - down)) / 5);
      c.stroke();
    }
    lit(c, x - 1, y + down, w + 2, 15, 7, '#f6d0e0', 0.6, 0.1);
    for (let i = 0; i < 9; i++) circ(c, x + 13 + i * 20, y + 7 + down, 1.8, '#d9879f', 0);
    if (o.wear) poly(c, [[20, y + 2], [28, y + 10], [38, y + 2]], '#fffaf0', 1.6);
  },
  umbrella(c, w, h, o) {
    const y = -h / 2,
      tilt = o.wear ? 0.08 : 0;
    rr(c, -15, h / 2 - 9, 30, 9, 3, '#8c94a4', 2.4);
    rr(c, -3, y + 16, 6, h - 22, 2, '#fff6e6', 2);
    c.save();
    c.rotate(tilt);
    const top = new Path2D();
    top.moveTo(-w / 2, y + 33);
    top.quadraticCurveTo(-w / 2 + 6, y + 1, 0, y + 3);
    top.quadraticCurveTo(w / 2 - 6, y + 1, w / 2, y + 33);
    for (let i = 0; i < 4; i++) top.quadraticCurveTo(w / 2 - w / 8 - (i * w) / 4, y + 26, w / 2 - ((i + 1) * w) / 4, y + 33);
    top.closePath();
    c.fillStyle = '#ffc93c';
    c.fill(top);
    c.save();
    c.clip(top);
    poly(c, [[0, y], [-w / 4, y + 40], [-w / 2 - 4, y + 40], [-w / 2 - 4, y + 10]], '#e4706a', 0);
    poly(c, [[0, y], [w / 4, y + 40], [w / 2 + 4, y + 40], [w / 2 + 4, y + 10]], '#e4706a', 0);
    box(c, w * 0.22, y, w, 44, 'rgba(43,34,71,.13)');
    c.restore();
    c.lineWidth = 2.8;
    c.strokeStyle = INK;
    c.stroke(top);
    circ(c, 0, y + 2, 3.4, '#fff', 2);
    c.restore();
  },
  deckchair(c, w, h, o) {
    /* pliat: rama de lemn și pânza în dungi */
    const x = -w / 2;
    c.save();
    c.beginPath();
    c.roundRect(x + 5, -7, w - 10, 14, 3);
    c.clip();
    for (let i = 0; i < 8; i++) box(c, x + 5 + i * 9, -7, 9, 14, i % 2 ? '#fffaf0' : '#4fb3d9');
    c.restore();
    rr(c, x + 5, -7, w - 10, 14, 3, null, 2.4);
    lit(c, x, -h / 2, w, 8, 3, '#c98a50', 0.4);
    lit(c, x, h / 2 - 8, w, 8, 3, '#c98a50', 0.4);
    for (const q of [x + 9, w / 2 - 9]) circ(c, q, 0, 3, '#8c94a4', 1.8);
    if (o.wear) line(c, [[4, -h / 2 + 1], [9, -h / 2 + 7]], 2, INK);
  },
  sharkTank(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2,
      lean = (o.slosh || 0) * 17,
      water = o.broken ? 0.16 : (o.water ?? 1),
      level = y + 12 + (h - 24) * (1 - water);
    box(c, x, y, w, h, '#dff4fa');
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, 6);
    c.clip();
    c.beginPath();
    c.moveTo(x, h);
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      c.lineTo(x + w * u, level - (u - 0.5) * 2 * lean + Math.sin(T * 4 + i) * (1 + Math.abs(lean) * 0.12));
    }
    c.lineTo(w / 2, h);
    c.closePath();
    c.fillStyle = '#4fb6dc';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = '#d9f4fb';
    c.stroke();
    box(c, x, h / 2 - 13, w, 13, '#eed59d');
    c.strokeStyle = '#3f9a55';
    c.lineWidth = 4;
    c.lineCap = 'round';
    for (const [q, t] of [[-70, 30], [-61, 20], [66, 26]]) {
      c.beginPath();
      c.moveTo(q, h / 2 - 11);
      c.quadraticCurveTo(q + lean * 0.4, h / 2 - 11 - t / 2, q + lean * 0.7 + Math.sin(T * 2 + q) * 3, h / 2 - 11 - t);
      c.stroke();
    }
    c.lineCap = 'butt';
    /* rechinul: vesel cât are apă */
    const way = Math.cos(T * 0.8) > 0 ? 1 : -1;
    c.save();
    if (o.broken) c.translate(0, h / 2 - 22);
    else {
      c.translate(Math.sin(T * 0.8) * 34 + lean * 0.5, Math.min(h / 2 - 27, level + 26));
      c.scale(way, 1);
    }
    sharkShape(c, 1.05, Math.sin(T * (o.broken ? 2 : 7)) * 4);
    c.restore();
    poly(c, [[x + 8, y + 8], [x + 24, y + 8], [x + 14, h / 2 - 18], [x + 8, h / 2 - 18]], 'rgba(255,255,255,.4)', 0);
    if (o.wear || o.broken) cracks(c, 40, -14, o.broken ? 40 : 20, 8, '#5b8396');
    c.restore();
    rr(c, x, y, w, h, 6, null, 3.4);
    for (const q of [x, w / 2 - 9]) lit(c, q, y - 1, 9, h + 1, 2, '#4d5a75', 0.3);
    lit(c, x - 1, h / 2 - 7, w + 2, 8, 2, '#4d5a75', 0.3);
  },
});
for (const k in IT) IT[k].draw = ART[k];
