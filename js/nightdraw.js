/*
  nightdraw.js: desenul lumii 5: întunericul și farurile, aricii, radarele, șantierul, sosirile și obiectele noi.
  Regulile lor sunt în night.js.
*/

/* ---------- semnele ---------- */
PICTO.hogs = (c) => hogShape(c, -1, 13, 1.05, INK, 0);
PICTO.roller = (c) => {
  circ(c, -8, 5, 8, INK, 0);
  circ(c, 11, 8, 5, INK, 0);
  poly(c, [[-6, -6], [13, -6], [13, 3], [-2, 3]], INK, 0);
  poly(c, [[3, -16], [13, -16], [13, -5], [3, -5]], INK, 0);
};
PICTO.plates = (c) => {
  c.lineWidth = 3.6;
  c.beginPath();
  c.moveTo(-19, 9);
  c.lineTo(19, 9);
  c.moveTo(-17, 6);
  c.lineTo(14, -4);
  c.stroke();
  for (const q of [-7, 4]) line(c, [[q, -6], [q, -14]], 3, INK);
};
/* semnul rotund cu limita de viteză */
function limitSign(c, n, r = 29) {
  circ(c, 0, 0, r, '#fff', 3);
  c.beginPath();
  c.arc(0, 0, r - 5, 0, 7);
  c.lineWidth = 7;
  c.strokeStyle = '#e4483a';
  c.stroke();
  c.font = `800 ${r * 0.9}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = INK;
  c.fillText(n, 0, 2);
}

/* ---------- întunericul ----------
   O pânză mică, întunecată, din care se șterge lumina farurilor; mărită, marginile ies moi */
const shade = document.createElement('canvas'),
  sh = shade.getContext('2d');
const nightDepth = () => (L.dark && mode === 'drive' ? (L.sunrise ? Math.max(0, 1 - progress() * 1.35) : Math.max(0.3, Math.min(1, (route.goal - X - 250) / 900))) : 0); // la sosire e lumină
function drawDark(S, sy) {
  const light = 1 - 0.94 * skyLight(),
    deep = Math.max(nightDepth(), black) * light;
  if (deep < 0.02) return;
  const dim = (a, b) => (a + (b - a) * black) * deep; // a = noapte, b = beznă
  const k = 1 / 8,
    w = Math.ceil(CW * k),
    h = Math.ceil(CH * k);
  if (shade.width !== w || shade.height !== h) (shade.width = w), (shade.height = h);
  const at = (x, y) => [(CW / 2 + (x - cam.x) * S) * k, (sy + y * S) * k],
    base = -(Y - cam.y),
    [nx, ny] = at((FRONT - 6) * Math.cos(A), base - 24 - FRONT * Math.sin(A)),
    [tx, ty] = at(-10, base - 50),
    u = S * k;
  sh.globalCompositeOperation = 'source-over';
  sh.clearRect(0, 0, w, h);
  let q = sh.createLinearGradient(0, ty - 230 * u, 0, ty + 40 * u);
  q.addColorStop(0, `rgba(7,8,26,${dim(0.3, 0.93)})`);
  q.addColorStop(0.55, `rgba(7,8,26,${dim(0.86, 0.975)})`);
  q.addColorStop(1, `rgba(7,8,26,${dim(0.965, 0.985)})`);
  sh.fillStyle = q;
  sh.fillRect(0, 0, w, h);
  sh.globalCompositeOperation = 'destination-out';
  /* puțină lumină în jurul camionului */
  q = sh.createRadialGradient(tx, ty, (60 - 30 * black) * u, tx, ty, (215 - 75 * black) * u);
  q.addColorStop(0, `rgba(0,0,0,${0.9 - 0.25 * black})`);
  q.addColorStop(1, 'rgba(0,0,0,0)');
  sh.fillStyle = q;
  sh.fillRect(0, 0, w, h);
  /* macaraua are lampa ei, ca să vezi marfa din cârlig */
  const lamps = route.picks.filter((o) => !o.done || o.busy).map((o) => [o.x - X, 62 - YARD.tower + 110]);
  if (yard) lamps.push([yard.x, yard.y + 20]);
  for (const [lx, ly] of lamps) {
    if (Math.abs(lx - cam.x) > CW / S) continue;
    const [px1, py1] = at(lx, base + ly);
    q = sh.createRadialGradient(px1, py1, 30 * u, px1, py1, 170 * u);
    q.addColorStop(0, 'rgba(0,0,0,.85)');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    sh.fillStyle = q;
    sh.fillRect(0, 0, w, h);
  }
  /* bătaia farurilor */
  const R = L.dark * u * (0.15 + 0.85 * beam) * 1.12;
  if (beam > 0.03) {
    sh.save();
    sh.translate(nx, ny);
    sh.rotate(-A);
    sh.scale(1, 0.62);
    q = sh.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
    q.addColorStop(0, `rgba(0,0,0,${beam})`);
    q.addColorStop(0.72, `rgba(0,0,0,${beam * 0.92})`);
    q.addColorStop(1, 'rgba(0,0,0,0)');
    sh.fillStyle = q;
    sh.beginPath();
    sh.moveTo(-14 * u, -16 * u);
    sh.arc(0, 0, R, -0.62, 0.95);
    sh.lineTo(-14 * u, 16 * u);
    sh.fill();
    sh.restore();
  }
  g.save();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'low';
  g.drawImage(shade, 0, 0, CW, CH);
  g.restore();
}
/* ce luminează singur se vede și prin întuneric: semafoarele, girofarul cilindrului și ochii aricilor */
function nightGlows(wx, wy, l, r) {
  if (mode !== 'drive') return;
  for (const q of route.rollers) {
    const x = wx(q.at);
    if (x > l - 100 && x < r + 200 && Math.sin(T * 9) > -0.2) g.drawImage(glow('#ffb03b'), x - 50, wy(H(q.at)) - 172 - q.aside * 6, 100, 100);
  }
  if (nightDepth() < 0.25) return;
  for (const q of route.lights) {
    const x = wx(q.x),
      y = wy(H(q.x)),
      i = ['red', 'yellow', 'green'].indexOf(q.color);
    if (x < l - 80 || x > r + 80) continue;
    const color = ['#ff4b3a', '#ffc93c', '#3fce7a'][i];
    g.drawImage(glow(color), x - 55, y - 323 + i * 33, 110, 110);
    circ(g, x, y - 268 + i * 33, 12, color, 0);
  }
  for (const h of route.hogs) {
    if (hogsGone(h)) continue;
    for (let i = 0; i < h.n; i++) {
      const [x, y] = hogSpot(h, i, wx, wy);
      if (x < l || x > r || (T * 0.7 + i * 0.37) % 1 < 0.08) continue;
      for (const s of [-19, -14]) circ(g, x + s, y - 12, 1.9, '#d8ff9a', 0);
    }
  }
}

/* ---------- aricii ---------- */
function hogShape(c, x, y, k, color, ball) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.fillStyle = color;
  c.beginPath();
  const n = 13,
    a0 = ball ? 0 : Math.PI * 1.02,
    a1 = ball ? Math.PI * 2 : Math.PI * 2.08;
  for (let i = 0; i <= n * 2; i++) {
    const a = a0 + ((a1 - a0) * i) / (n * 2),
      r = i % 2 ? 19 : 14;
    c.lineTo(3 + Math.cos(a) * r, -(ball ? 12 : 4) + Math.sin(a) * r * (ball ? 0.8 : 1));
  }
  c.closePath();
  c.fill();
  if (!ball) {
    c.beginPath();
    c.moveTo(-6, -12);
    c.quadraticCurveTo(-18, -8, -22, -3);
    c.quadraticCurveTo(-16, 1, -6, 0);
    c.fill();
  }
  c.restore();
}
/* unde e fiecare arici: trec din spatele drumului spre noi, unul după altul */
function hogSpot(h, i, wx, wy) {
  const u = Math.max(0, Math.min(1, h.go * 1.35 - i * (0.35 / Math.max(1, h.n - 1)))),
    x = h.x - 26 + i * 22 - u * 26;
  return [wx(x), wy(landY(x)) - 4 + u * 74, u];
}
function drawHogs(wx, wy, l, r) {
  for (const h of route.hogs) {
    if (wx(h.x) < l - 160 || wx(h.x) > r + 160) continue;
    for (let i = 0; i < h.n; i++) {
      const [x, y, u] = hogSpot(h, i, wx, wy),
        walk = h.on && u < 1 && !(h.ball > 0);
      g.fillStyle = 'rgba(10,8,20,.3)';
      g.beginPath();
      g.ellipse(x, y + 1, 21, 4, 0, 0, 7);
      g.fill();
      const hop = walk ? Math.abs(Math.sin(T * 13 + i)) * 2.5 : 0,
        ball = h.ball > 0 && u < 1;
      if (!ball) for (const s of [-8, 1, 10]) rr(g, x + s + (walk ? Math.sin(T * 16 + s) * 2.5 : 0), y - 4, 4, 5, 2, '#c99a78', 1.6);
      hogShape(g, x, y - hop, i ? 0.95 : 1.2, INK, ball);
      hogShape(g, x, y - hop - 0.6, i ? 0.82 : 1.06, '#8a6a58', ball);
      if (ball) continue;
      const k = i ? 0.95 : 1.2;
      g.save();
      g.translate(x, y - hop);
      g.scale(k, k);
      poly(g, [[-6, -11], [-16, -8], [-22, -3], [-15, 0], [-6, 0]], '#efcfa8', 1.8);
      circ(g, -22, -3.5, 2.2, INK, 0);
      circ(g, -14, -6, 1.5, INK, 0);
      circ(g, -6, -11, 3, '#c99a78', 1.5);
      g.restore();
    }
  }
}

/* ---------- șantierul ---------- */
function cone(x, y) {
  rr(g, x - 11, y - 4, 22, 5, 2, '#d8602c', 2);
  poly(g, [[x - 8, y - 4], [x - 2.5, y - 30], [x + 2.5, y - 30], [x + 8, y - 4]], '#ff8038', 2.2);
  poly(g, [[x - 5.6, y - 15], [x - 3.8, y - 23], [x + 3.8, y - 23], [x + 5.6, y - 15]], '#fff', 0);
}
function drawRoller(q, wx, wy) {
  const x = wx(q.at),
    y = wy(H(q.at)) - q.aside * 7,
    spin = q.at / 34;
  g.save();
  g.translate(x, y);
  g.scale(1 - q.aside * 0.08, 1 - q.aside * 0.08);
  g.fillStyle = 'rgba(10,8,20,.3)';
  g.beginPath();
  g.ellipse(6, 1, 92, 7, 0, 0, 7);
  g.fill();
  /* tobele */
  for (const [a, rad] of [[-52, 33], [52, 33]]) {
    circ(g, a, -rad, rad, '#9aa2b0', 3.2);
    circ(g, a, -rad, rad * 0.62, '#c3cad4', 2.4);
    for (let i = 0; i < 4; i++) line(g, [[a, -rad], [a + Math.cos(spin + (i * Math.PI) / 2) * rad * 0.58, -rad + Math.sin(spin + (i * Math.PI) / 2) * rad * 0.58]], 3, '#59606f');
    circ(g, a, -rad, 5, '#59606f', 2);
  }
  const shake0 = q.on && !q.done ? Math.sin(T * 50) * 0.8 : 0;
  g.translate(0, shake0);
  lit(g, -62, -84, 118, 30, 7, '#ffc93c', 0.35);
  lit(g, -66, -106, 52, 26, 6, '#ffc93c', 0.35);
  for (let i = 0; i < 5; i++) poly(g, [[-60 + i * 11, -84], [-54 + i * 11, -84], [-49 + i * 11, -72], [-55 + i * 11, -72]], INK, 0);
  /* cabina cu omul */
  for (const a of [-8, 44]) rr(g, a, -140, 6, 60, 2, '#59606f', 2.4);
  circ(g, 20, -108, 11, '#f6c79c', 2.4);
  poly(g, [[7, -110], [9, -122], [31, -122], [34, -110]], '#ff8038', 2.4);
  rr(g, 8, -98, 25, 22, 6, '#ff8038', 2.4);
  lit(g, -18, -147, 78, 10, 4, '#ffc93c', 0.35);
  rr(g, 12, -158, 16, 12, 4, Math.sin(T * 9) > -0.2 ? '#ffcf5a' : '#c98a30', 2.4);
  g.restore();
}
function drawNightRoad(th, wx, wy, l, r) {
  /* zonele cu radar: dungi roșii pe margine și limita scrisă pe asfalt */
  for (const q of route.cams) {
    const a = Math.max(l, wx(q.a)),
      b = Math.min(r, wx(q.b));
    if (b <= a) continue;
    for (let i = Math.floor((a + X - q.a) / 56); i * 56 + q.a < b + X; i++) {
      const x0 = Math.max(q.a, q.a + i * 56),
        x1 = Math.min(q.b, x0 + 28);
      if (x1 <= x0 || wx(x1) < a) continue;
      g.beginPath();
      g.moveTo(wx(x0), wy(H(x0)) + 7);
      g.lineTo(wx(x1), wy(H(x1)) + 7);
      g.lineWidth = 7;
      g.strokeStyle = '#e4584a';
      g.stroke();
    }
    camPost(q, wx(q.a + 26), wy(H(q.a + 26)));
    /* capătul zonei */
    const e = wx(q.b),
      y = wy(H(q.b));
    rr(g, e - 3, y - 96, 6, 98, 1, '#a9a5b3', 2.4);
    circ(g, e, y - 108, 20, '#fff', 3);
    for (const s of [-7, 0, 7]) line(g, [[e - 11 + s, y - 98], [e + 11 + s * 0.4, y - 118]], 2.6, '#59606f');
  }
  /* plăcile de metal, fiecare aplecată cum o apasă roțile */
  for (const q of route.plates) {
    if (wx(q.b) < l || wx(q.a) > r) continue;
    const P = NIGHT.plates;
    q.tilt.forEach((_, i) => {
      const x0 = q.a + i * P.gap,
        x1 = x0 + P.long,
        y = wy(H(x0 - 4));
      if (wx(x1) < l - 40 || wx(x0) > r + 40) return;
      /* șanțul de sub placă */
      poly(g, [[wx(x0) + 26, y + 2], [wx(x1) - 26, y + 2], [wx(x1) - 38, y + 26], [wx(x0) + 38, y + 26]], '#2a2231', 0);
      const h0 = wy(H(x0 + 14)),
        h1 = wy(H(x1 - 14)),
        s = (h1 - h0) / (P.long - 28);
      poly(g, [[wx(x0), h0 - 14 * s], [wx(x1), h1 + 14 * s], [wx(x1), h1 + 14 * s + 9], [wx(x0), h0 - 14 * s + 9]], '#8f98a8', 2.8);
      for (let n = 0; n < 6; n++) {
        const u = 14 + n * 24;
        line(g, [[wx(x0) + u, h0 + (u - 14) * s + 3], [wx(x0) + u + 9, h0 + (u - 5) * s + 5]], 2, 'rgba(255,255,255,.5)');
      }
    });
  }
  if (!L.cones && !route.rollers.length) return;
  for (const [a, b] of [...route.plates.map((q) => [q.a - 60, q.b + 40]), ...route.rollers.map((q) => [q.x + 200, q.end])])
    for (let x = a; x < b; x += 150) if (wx(x) > l - 30 && wx(x) < r + 30) cone(wx(x), wy(landY(x)) - 6);
}
function camPost(q, x, y) {
  rr(g, x - 4, y - 150, 8, 152, 2, '#7d8794', 2.6);
  g.save();
  g.translate(x, y - 102);
  limitSign(g, q.limit, 25);
  g.restore();
  lit(g, x - 23, y - 182, 46, 34, 6, '#ffc93c', 0.35);
  circ(g, x - 9, y - 165, 8.5, '#3b3347', 2.4);
  circ(g, x - 11, y - 167, 2.6, '#8fc4dc', 0);
  rr(g, x + 5, y - 174, 13, 18, 3, q.hit && T - q.hit < 0.3 ? '#fff' : '#f6e7b0', 2.2);
  if (q.hit && T - q.hit < 0.35) {
    g.globalAlpha = 1 - (T - q.hit) / 0.35;
    g.drawImage(glow('#ffffff'), x - 190, y - 360, 400, 400);
    g.globalAlpha = 1;
  }
}
function drawNightThings(wx, wy, l, r) {
  for (const q of route.rollers) if (wx(q.at) > l - 130 && wx(q.at) < r + 130) drawRoller(q, wx, wy);
  drawHogs(wx, wy, l, r);
}

/* ---------- vitezometrul: doar la nivelurile cu radar ---------- */
/* pleoapele care cad la drumul lung */
function drawNap() {
  if (!nap.s || mode !== 'drive') return;
  const blink = nap.asleep ? 1 : Math.max(0, Math.min(1, nap.s * 0.92 + Math.sin(T * 5) * 0.07)),
    h = CH * 0.47 * blink;
  g.save();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const side of [0, 1]) {
    g.save();
    if (side) {
      g.translate(0, CH);
      g.scale(1, -1);
    }
    for (const [more, color] of [[26, 'rgba(24,18,34,.35)'], [0, 'rgba(24,18,34,.93)']]) {
      g.beginPath();
      g.moveTo(0, -5);
      g.lineTo(0, h * 1.25 + more);
      g.quadraticCurveTo(CW / 2, h * 0.75 + more, CW, h * 1.25 + more);
      g.lineTo(CW, -5);
      g.fillStyle = color;
      g.fill();
    }
    g.restore();
  }
  g.restore();
}
function drawNightHud() {
  drawNap();
  if (!L.speed || mode !== 'drive' || fin || !route.cams.length) return;
  const now = camZone(),
    next = now || route.cams.find((q) => q.a > X && q.a - X - FRONT < 640),
    kmh = speedKmh(),
    over = next && kmh > next.limit + NIGHT.cams.spare,
    size = CW < 560 ? 0.8 : 1;
  g.save();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.translate(CW - 14 - 62 * size, CH * 0.36);
  g.scale(size, size);
  const beat = now && over ? 1 + Math.sin(T * 16) * 0.03 : 1;
  g.scale(beat, beat);
  rr(g, next ? -108 : -52, -32, next ? 170 : 114, 64, 9, over ? '#a32318' : '#1b1d25', 3);
  if (next) {
    g.save();
    g.translate(-74, 0);
    limitSign(g, next.limit, 26);
    g.restore();
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#f4efe4';
  g.font = `800 32px ${FONT}`;
  g.fillText(kmh, 6, -5);
  g.font = `700 13px ${FONT}`;
  g.fillText('km/h', 6, 19);
  g.restore();
}

/* ---------- la sosire ---------- */
function nightArrival(x, y) {
  if (L.finish === 'gallery') {
    const at = x + 165;
    lit(g, at, y - 150, 250, 152, 4, '#efe6da', 0.4);
    poly(g, [[at - 14, y - 148], [at + 125, y - 206], [at + 264, y - 148]], '#d9cbb9', 3);
    rr(g, at + 88, y - 190, 74, 28, 3, '#b0577f', 2.6);
    circ(g, at + 113, y - 176, 7, '#ffd75a', 2);
    circ(g, at + 134, y - 176, 7, '#8fd0ff', 2);
    for (let i = 0; i < 5; i++) lit(g, at + 14 + i * 52, y - 146, 15, 148, 3, '#fff', 0.5);
    rr(g, at + 101, y - 62, 48, 64, [24, 24, 1, 1], '#5a3f58', 2.8);
    for (const q of [42, 192]) {
      g.drawImage(glow('#ffe9a0'), at + q - 32, y - 122, 84, 84);
      rr(g, at + q - 2, y - 98, 24, 32, 2, '#ffd98a', 2.4);
    }
    person(x + 96, y + 2, '#3b3347', { wave: 2, hair: '#8c8a99' });
    person(x + 132, y + 2, '#b0577f', { skirt: 1, bun: 1, wave: 1, hair: '#3d2b26' });
  }
  if (L.finish === 'concert') {
    const at = x + 150;
    /* sala de concert, cu scenă, cortină și reflectoare */
    lit(g, at, y - 214, 330, 216, 6, '#7a3f5c', 0.25);
    g.beginPath();
    g.ellipse(at + 165, y - 212, 165, 46, 0, Math.PI, 0);
    g.fillStyle = '#94506f';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = INK;
    g.stroke();
    rr(g, at + 26, y - 184, 278, 186, [120, 120, 2, 2], '#ffe2a8', 3);
    for (const s of [0, 1]) {
      g.save();
      g.translate(s ? at + 304 : at + 26, 0);
      g.scale(s ? -1 : 1, 1);
      for (let i = 0; i < 4; i++) poly(g, [[i * 17, y - 150 + (i ? -14 - i * 5 : 30)], [i * 17 + 18, y - 164 - i * 7], [i * 13 + 13, y - 40], [i * 8 + 8, y], [i * 9, y]], i % 2 ? '#c23b4e' : '#d9485a', 2);
      g.restore();
    }
    rr(g, at + 14, y - 12, 302, 14, 2, '#a5714f', 2.8);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (Math.PI * (i + 0.5)) / 9;
      circ(g, at + 165 + Math.cos(a) * 152, y - 196 + Math.sin(a) * 34, 6, Math.sin(T * 5 + i * 1.4) > -0.3 ? '#fff0b0' : '#c98a50', 2);
    }
    /* o cheie sol pe firmă */
    g.font = `800 40px ${FONT}`;
    note(g, at + 165, y - 226, 1.7, '#ffc93c');
    person(at + 130, y - 12, '#3b3347', { wave: 2, hair: '#e9e4ec' });
    person(at + 175, y - 12, '#8fd0ff', { skirt: 1, wave: 1, bun: 1, hair: '#6b4030' });
    person(at + 215, y - 12, '#ffc93c', { wave: 2, hair: '#3d2b26', skin: '#c98d63' });
    person(x + 96, y + 2, '#6fb07a', { skirt: 1, wave: 2, hair: '#a5532c' });
  }
}
/* o notă muzicală */
function note(c, x, y, k, color) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.lineJoin = 'round';
  for (const [w, col] of [[6, INK], [2.4, color]]) {
    c.lineWidth = w;
    c.strokeStyle = col;
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(-4, 8, 5.2, 3.8, -0.4, 0, 7);
    c.moveTo(1, 7);
    c.lineTo(1, -10);
    c.quadraticCurveTo(4, -5, 9, -3);
    c.stroke();
    c.beginPath();
    c.ellipse(-4, 8, 5.2, 3.8, -0.4, 0, 7);
    c.fill();
  }
  c.restore();
}

/* ---------- obiectele noi ---------- */
Object.assign(ART, {
  vase(c, w, h, o) {
    const y = -h / 2,
      body = new Path2D(`M-6 ${y + 1}L6 ${y + 1}Q5 ${y + 12} 9 ${y + 17}Q17 ${y + 28} 11 ${y + 44}L8 ${y + 53}L-8 ${y + 53}L-11 ${y + 44}Q-17 ${y + 28} -9 ${y + 17}Q-5 ${y + 12} -6 ${y + 1}Z`);
    c.fillStyle = '#4f8fd0';
    c.fill(body);
    c.save();
    c.clip(body);
    box(c, -w, y + 19, w * 2, 4, '#fff');
    box(c, -w, y + 41, w * 2, 4, '#fff');
    for (const q of [-9, 0, 9]) {
      for (let i = 0; i < 5; i++) circ(c, q + Math.cos(i * 1.257) * 3, y + 32 + Math.sin(i * 1.257) * 3, 1.8, '#fff', 0);
      circ(c, q, y + 32, 1.5, '#ffc93c', 0);
    }
    box(c, 6, y, 14, h, 'rgba(43,34,71,.18)');
    box(c, -10, y + 20, 3, 26, 'rgba(255,255,255,.4)');
    if (o.wear || o.broken) cracks(c, 1, 6, o.broken ? 24 : 12, 6, '#1f3f63');
    c.restore();
    c.lineWidth = 2.8;
    c.strokeStyle = INK;
    c.stroke(body);
    rr(c, -8, y, 16, 5, 2, '#6fa8e0', 2.4);
    if (o.broken) poly(c, [[2, y - 1], [9, y + 9], [13, y - 2]], '#fff8ee', 2);
  },
  painting(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    lit(c, x, y, w, h, 4, '#d9a23f', 0.45, 0.2);
    rr(c, x + 9, y + 9, w - 18, h - 18, 1, '#8fd0ee', 2.4);
    c.save();
    c.beginPath();
    c.rect(x + 10, y + 10, w - 20, h - 20);
    c.clip();
    circ(c, 18, y + 21, 7, '#ffe28a', 0);
    c.beginPath();
    c.moveTo(x, 12);
    c.quadraticCurveTo(-18, -10, 4, 10);
    c.quadraticCurveTo(22, -4, w / 2, 12);
    c.lineTo(w / 2, h);
    c.lineTo(x, h);
    c.fillStyle = '#6fb07a';
    c.fill();
    box(c, x, 13, w, 20, '#f0b45c');
    poly(c, [[-25, 14], [-25, 3], [-17, -4], [-9, 3], [-9, 14]], '#e4706a', 1.6);
    if (o.wear || o.broken) poly(c, [[2, -14], [12, -2], [5, 3], [16, 16], [3, 6], [8, -1]], '#5a3f38', 0);
    if (o.broken) poly(c, [[-26, -18], [-12, -5], [-20, 0], [-6, 18], [-24, 4], [-17, -3]], '#5a3f38', 0);
    c.restore();
    for (const [q, r] of [[x + 5, y + 5], [w / 2 - 5, y + 5], [x + 5, h / 2 - 5], [w / 2 - 5, h / 2 - 5]]) circ(c, q, r, 3, '#f6d27a', 1.6);
  },
  grandPiano(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    o.press = Math.max(0, (o.press || 0) - 0.04);
    /* capacul ridicat, sprijinit pe un băț */
    line(c, [[x + 62, y + 40], [x + 86, y + 12]], 3.4, INK);
    const lid = new Path2D(`M${x + 34} ${y + 40}Q${x + 60} ${y - 3} ${w / 2 - 12} ${y + 2}Q${w / 2 + 1} ${y + 5} ${w / 2 - 6} ${y + 12}Q${x + 84} ${y + 10} ${x + 42} ${y + 42}Z`);
    c.fillStyle = '#3d3550';
    c.fill(lid);
    c.lineWidth = 2.8;
    c.strokeStyle = INK;
    c.stroke(lid);
    /* corzile aurii se văd dedesubt */
    poly(c, [[x + 42, y + 41], [x + 84, y + 18], [w / 2 - 10, y + 18], [w / 2 - 8, y + 41]], '#d9a23f', 2);
    for (let i = 0; i < 9; i++) line(c, [[x + 56 + i * 9, y + 40], [x + 82 + i * 7, y + 20]], 1, 'rgba(90,55,20,.5)');
    /* corpul lucios */
    const body = new Path2D(`M${x + 12} ${y + 39}L${w / 2 - 14} ${y + 39}Q${w / 2} ${y + 40} ${w / 2 - 1} ${y + 52}Q${w / 2 - 3} ${y + 65} ${w / 2 - 20} ${y + 65}L${x + 12} ${y + 65}Z`);
    c.fillStyle = '#2f2940';
    c.fill(body);
    c.save();
    c.clip(body);
    box(c, x, y + 42, w, 4, 'rgba(255,255,255,.28)');
    box(c, x + 60, y + 39, 10, 30, 'rgba(255,255,255,.1)');
    c.restore();
    c.stroke(body);
    /* claviatura în stânga: clapele se apasă când cântă */
    rr(c, x, y + 43, 34, 15, 3, '#2f2940', 2.6);
    rr(c, x + 3, y + 38, 29, 9, 1, '#fff', 2.2);
    for (let i = 0; i < 4; i++) box(c, x + 8 + i * 6, y + 38 + (i === tuneNote % 4 ? o.press * 3 : 0), 3, 5, INK);
    rr(c, x + 14, y + 18, 5, 20, 1, '#3d3550', 2);
    rr(c, x + 5, y + 14, 23, 17, 2, '#fff8e6', 2);
    for (const q of [4, 8]) box(c, x + 8, y + 15 + q, 17, 1, 'rgba(43,34,51,.5)');
    /* picioare cu roți */
    for (const q of [x + 14, 4, w / 2 - 22]) {
      poly(c, [[q - 2, y + 65], [q + 10, y + 65], [q + 7, h / 2 - 8], [q + 1, h / 2 - 8]], '#3d3550', 2.4);
      circ(c, q + 4, h / 2 - 5, 5, '#d9a23f', 2.2);
    }
    line(c, [[x + 32, y + 66], [x + 34, h / 2 - 7]], 2.4, '#d9a23f');
    if (o.wear) line(c, [[24, y + 48], [36, y + 55], [31, y + 60]], 2.2, '#e9e4ec');
  },
});
for (const k in IT) IT[k].draw = ART[k];
