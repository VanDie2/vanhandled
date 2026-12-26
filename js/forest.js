/*
  forest.js: desenul pădurilor: copacii din fundal, razele de soare, ceața, ferigile, mistreții și cabana de la sosire.
  Culorile fiecărei păduri sunt în levels.js, la temele cu wood: 1.
*/
const WOOD_W = 1180;
/* planul din spate: perete de brazi, tot mai palizi cu depărtarea */
function woodStrip(th) {
  return sprite('wood' + th.id, WOOD_W, 230, sharp(), (c) => {
    const fog = th.fog || mix(th.sky[1], th.mid, 0.4);
    for (const [row, n, far, base, k] of [[0, 34, 0.62, 176, 0.98], [1, 26, 0.38, 198, 1.16], [2, 17, 0.14, 222, 1.42]]) {
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.2 + rnd(i + row * 50) * 0.6) / n) * WOOD_W,
          y = base + rnd(i + row * 70) * 12,
          color = mix(th.leaf[(i + row) % 3], fog, far),
          size = k * (0.82 + rnd(i + row * 90) * 0.4);
        for (const q of [x - WOOD_W, x, x + WOOD_W]) if (q > -70 && q < WOOD_W + 70) fir(c, q, y, size, color, mix(color, '#1f3540', 0.16));
      }
      /* pământul de sub ei, cu ceață */
      box(c, 0, base + 4, WOOD_W, 60, mix(th.field, fog, far));
      const q = c.createLinearGradient(0, base - 34, 0, base + 14);
      q.addColorStop(0, fog + '00');
      q.addColorStop(1, fog + (th.fog ? 'c0' : '55'));
      c.fillStyle = q;
      c.fillRect(0, base - 34, WOOD_W, 48);
    }
    dye(c, th);
  });
}
function drawWoods(th, S, bottom) {
  drawStrip(woodStrip(th), WOOD_W, 230, S, 0.3, bottom + 16 * S);
  if (lite || th.rain) return;
  /* razele de soare printre copaci */
  const rays = sprite('rays' + th.id, 420, 320, 1, (c) => {
    for (const [x, w] of [[60, 34], [140, 60], [250, 26], [320, 46]]) {
      const q = c.createLinearGradient(0, 0, 0, 320);
      q.addColorStop(0, 'rgba(255,246,205,.34)');
      q.addColorStop(1, 'rgba(255,246,205,0)');
      c.fillStyle = q;
      c.beginPath();
      c.moveTo(x + 90, 0);
      c.lineTo(x + 90 + w * 0.6, 0);
      c.lineTo(x + w - 60, 320);
      c.lineTo(x - 60, 320);
      c.fill();
    }
  });
  const span = 760 * S,
    o = X * 0.22 * S;
  g.globalAlpha = 0.75 + (calm() ? 0 : Math.sin(T * 0.6) * 0.2);
  for (let i = Math.floor(o / span) - 1; i <= (o + CW) / span; i++) g.drawImage(rays, i * span - o, bottom - 300 * S, 420 * S, 320 * S);
  g.globalAlpha = 1;
}
/* marginea pădurii, lângă drum: ferigi, buturugi, ciuperci, bușteni culcați */
function woodFloor(c, th) {
  const green = th.leaf[2],
    fern = (x, y, k) => {
      c.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + i * 5 * k, y - 20 * k, x + i * 11 * k, y - (20 - Math.abs(i) * 4) * k);
        c.lineWidth = 3.4 * k;
        c.strokeStyle = i % 2 ? green : mix(green, '#d8ee9a', 0.25);
        c.stroke();
      }
      c.lineCap = 'butt';
    };
  for (const [x, k] of [[30, 1], [70, 1.2], [200, 0.9], [330, 1.2], [372, 0.9], [520, 1.1], [640, 1.3], [690, 0.9]]) fern(x, 64, k);
  /* buturuga */
  poly(c, [[118, 64], [124, 40], [156, 40], [163, 64]], '#80543a', 0);
  c.beginPath();
  c.ellipse(140, 40, 16.5, 5, 0, 0, 7);
  c.fillStyle = '#e8bf86';
  c.fill();
  /* un buștean cu mușchi */
  rr(c, 420, 44, 82, 20, 9, '#7a4c30', 0);
  circ(c, 500, 54, 9.5, '#e8bf86', 0);
  circ(c, 500, 54, 4.5, '#cf9d62', 0);
  c.fillStyle = mix(green, '#d8ee9a', 0.3);
  for (const x of [436, 456, 474]) {
    c.beginPath();
    c.ellipse(x, 45, 12, 4, 0, 0, 7);
    c.fill();
  }
  if (th.shroom)
    for (const [x, k] of [[232, 1], [246, 0.7], [566, 1.1], [584, 0.8]]) {
      box(c, x - 2.5 * k, 64 - 13 * k, 5 * k, 13 * k, '#fff3df');
      c.beginPath();
      c.arc(x, 64 - 12 * k, 10 * k, Math.PI, 0);
      c.fillStyle = '#e4483a';
      c.fill();
      for (const [a, b] of [[-5, -4], [1, -7], [5, -3]]) circ(c, x + a * k, 64 + (b - 12) * k, 1.6 * k, '#fff', 0);
    }
}
/* copacul de lângă drum: trunchi înalt, coroană sus; crengile de jos lipsesc, ca într-o pădure bătrână */
function forestTree(v, th) {
  const k = [1.35, 1.12, 1.24][v];
  return sprite('tree' + v + th.id, 92 * k, 124 * k, sharp(), (c) => {
    c.scale(k, k);
    if (v !== 1) {
      fir(c, 46, 124, 1.04, th.leaf[v ? 2 : 0], mix(th.leaf[v ? 2 : 0], '#1f3540', 0.26));
      return dye(c, th);
    }
    const base = th.leaf[1];
    trunk(c, [[39, 124], [43, 40], [51, 40], [55, 124]]);
    line(c, [[46, 78], [30, 58]], 3.4, '#4a382e');
    foliage(c, [[46, 26, 23], [24, 44, 17], [68, 42, 18], [46, 50, 19]], base, 9);
    dye(c, th);
  });
}
/* licurici sau frunze care cad, după pădure */
function drawLeaves(th) {
  if (lite || calm()) return;
  for (let i = 0; i < 14; i++) {
    const x = ((((rnd(i) * CW - X * 0.5 + Math.sin(T * 0.9 + i) * 40) % (CW + 60)) + CW + 60) % (CW + 60)) - 30,
      y = (rnd(i + 30) * CH + T * (22 + rnd(i + 60) * 24)) % (CH * 0.86);
    g.save();
    g.translate(x, y);
    g.rotate(Math.sin(T * 1.6 + i) * 1.2 + i);
    g.fillStyle = tone(th, th.leaf[i % 3]);
    g.beginPath();
    g.ellipse(0, 0, 5.5, 2.6, 0, 0, 7);
    g.fill();
    g.restore();
  }
}

/* ---------- mistreții de pe drum ----------
   walk = pasul, look = întoarce capul spre mașină (0-1), sow = scroafa cea mare */
function wildBoar(x, y, dir, walk, look, sow, seed) {
  const th = TH[L.th],
    piglet = !sow && seed % 2 === 1,
    fur = tone(th, sow ? '#6d5146' : piglet ? '#c08a5a' : '#7f6152', 0.6),
    dark = mix(fur, '#2b2233', 0.35),
    k = sow ? 1.42 : piglet ? 0.8 : 1.05,
    hop = Math.abs(Math.sin(walk)) * 4;
  g.save();
  g.translate(x, y);
  g.fillStyle = 'rgba(23,18,31,.25)';
  g.beginPath();
  g.ellipse(0, 1, 31 * k, 5, 0, 0, 7);
  g.fill();
  g.scale(dir * k, k);
  g.translate(0, -hop);
  for (const [q, s] of [[-17, 0], [-10, 2], [9, 1], [16, 3]]) {
    const kick = walk ? Math.sin(walk + s * 1.6) * 6 : 0;
    line(g, [[q, -14], [q + kick, hop * 0.6]], 8, INK);
    line(g, [[q, -14], [q + kick, hop * 0.6 - 1]], 4.2, dark);
  }
  /* codița */
  line(g, [[-26, -26], [-33, -30 + Math.sin(T * 9 + seed) * 3], [-31, -23]], 3, INK);
  /* trupul, cu cocoașă și coamă */
  g.beginPath();
  g.moveTo(-27, -20);
  g.quadraticCurveTo(-28, -36, -10, -38);
  g.quadraticCurveTo(8, -46, 22, -36);
  g.quadraticCurveTo(30, -26, 22, -14);
  g.quadraticCurveTo(0, -6, -20, -11);
  g.quadraticCurveTo(-27, -13, -27, -20);
  g.closePath();
  g.fillStyle = fur;
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = INK;
  g.lineJoin = 'round';
  g.stroke();
  if (piglet) for (const q of [-33, -27, -21]) line(g, [[-21, q + 3], [16, q]], 2.6, '#f3d9a8');
  else for (let i = 0; i < 7; i++) poly(g, [[-12 + i * 5, -37 - Math.sin(i * 0.5) * 4], [-13 + i * 5, -46 - Math.sin(i * 0.5) * 4], [-6 + i * 5, -38 - Math.sin(i * 0.5) * 4]], dark, 0);
  /* capul: râmă sau se uită la mașină */
  g.translate(22, -26 + (1 - look) * 9);
  g.rotate((1 - look) * 0.55 + Math.sin(T * 6 + seed) * 0.03);
  poly(g, [[-4, -11], [-3, -23], [7, -12]], dark, 2.4);
  g.beginPath();
  g.moveTo(-10, -9);
  g.quadraticCurveTo(6, -17, 15, -6);
  g.lineTo(27, 0);
  g.lineTo(27, 9);
  g.quadraticCurveTo(8, 15, -8, 9);
  g.closePath();
  g.fillStyle = fur;
  g.fill();
  g.stroke();
  rr(g, 23, -2, 7, 12, 3, '#e8a59a', 2.2);
  for (const q of [1.5, 6]) circ(g, 27, q, 1.1, INK, 0);
  circ(g, 8, -5, 2.8, '#fff', 1.2);
  circ(g, 9, -4.6, 1.5, INK, 0);
  if (!piglet) poly(g, [[17, 8], [21, -1], [22, 9]], '#fff8e6', 1.6); // colțul
  if (sow) line(g, [[2, -11], [12, -8]], 2.6, INK); // sprâncene încruntate
  g.restore();
}

/* ---------- cabana pădurarilor, la sosire ---------- */
function forestLodge(x, y) {
  const w = 300,
    h = 128;
  for (const [q, k] of [[-190, 1.5], [170, 1.7], [225, 1.3]]) fir(g, x + q, y + 2, k, '#3f7f55', '#33684a');
  for (let i = 0; i < 7; i++) {
    rr(g, x - w / 2, y - 18 - i * 18, w, 18, 8, i % 2 ? '#b07648' : '#a0693f', 2.5);
    for (const q of [-w / 2, w / 2]) circ(g, x + q, y - 9 - i * 18, 10, '#e8bf86', 2.5), circ(g, x + q, y - 9 - i * 18, 4, '#cf9d62', 0);
  }
  poly(g, [[x - w / 2 - 34, y - h + 4], [x, y - h - 96], [x + w / 2 + 34, y - h + 4]], '#4d7a4f');
  poly(g, [[x, y - h - 92], [x + w / 2 + 28, y - h + 2], [x + 60, y - h + 2]], 'rgba(43,34,51,.16)', 0);
  /* coarnele de lemn de pe fronton */
  g.lineCap = 'round';
  for (const s of [-1, 1]) line(g, [[x + s * 5, y - h - 22], [x + s * 24, y - h - 36], [x + s * 26, y - h - 52]], 6, '#e8bf86'), line(g, [[x + s * 18, y - h - 32], [x + s * 34, y - h - 34]], 5, '#e8bf86');
  g.lineCap = 'butt';
  circ(g, x, y - h - 17, 9, '#a0693f', 2.5);
  lit(g, x - 27, y - 82, 54, 82, 5, '#6b4330', 0.25);
  circ(g, x + 17, y - 40, 3.4, '#ffc93c', 1.6);
  for (const s of [-1, 1]) {
    rr(g, x + s * 92 - 25, y - 86, 50, 44, 4, '#ffe28a', 3);
    line(g, [[x + s * 92, y - 86], [x + s * 92, y - 42]], 3, '#6b4330');
    line(g, [[x + s * 92 - 25, y - 64], [x + s * 92 + 25, y - 64]], 3, '#6b4330');
    g.drawImage(glow('#ffe9a0'), x + s * 92 - 50, y - 114, 100, 100);
  }
  person(x - 104, y, '#c9584c', { wave: 1, hat: 1 });
  person(x + 118, y, '#4f8a5f', { wave: 1 });
}
