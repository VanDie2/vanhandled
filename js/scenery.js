/*
  scenery.js: desenul lucrurilor de pe drum: semne, semafoare, case, opriri, bariere, checkpointuri.
  Regulile lor sunt în route.js.
*/
/* adresele: litera și culoarea. Litera ajută și pe cine nu deosebește culorile */
const ADDRESS = [
  { name: 'A', color: '#2f74c9' },
  { name: 'B', color: '#d9661f' },
];
function badge(c, to, x, y, r) {
  const a = ADDRESS[to];
  circ(c, x, y, r, a.color, Math.max(2, r / 7));
  c.fillStyle = '#fff';
  c.font = `800 ${r * 1.5}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(a.name, x, y + r * 0.12);
}
/* literele apar doar unde sunt două adrese */
const stopTag = (s) => (s.take || L.it.every((e) => !Array.isArray(e)) ? null : route.stops.indexOf(s));

/* ---------- semnele ---------- */
const PICTO = {
  h(c) {
    c.beginPath();
    c.moveTo(-17, 10);
    c.quadraticCurveTo(-7, 9, -5, 2);
    c.quadraticCurveTo(0, -7, 5, 2);
    c.quadraticCurveTo(7, 9, 17, 10);
    c.stroke();
  },
  d(c) {
    c.beginPath();
    c.moveTo(-17, 1);
    c.lineTo(-8, 1);
    c.quadraticCurveTo(0, 22, 8, 1);
    c.lineTo(17, 1);
    c.stroke();
  },
  w(c) {
    c.beginPath();
    c.moveTo(-18, 9);
    c.quadraticCurveTo(-9, -13, 0, 8);
    c.quadraticCurveTo(9, -13, 18, 9);
    c.stroke();
  },
  up(c) {
    poly(c, [[-17, 11], [16, 11], [16, -7]], INK, 0);
  },
  down(c) {
    poly(c, [[17, 11], [-16, 11], [-16, -7]], INK, 0);
  },
  light(c) {
    circ(c, 0, -8, 5, '#e4483a', 0);
    circ(c, 0, 2, 5, '#ffc93c', 0);
    circ(c, 0, 12, 5, '#38a169', 0);
  },
};
/* trenul de pe semnul trecerii la nivel */
PICTO.boom = (c) => {
  rr(c, -13, -9, 17, 19, 2, INK, 0);
  rr(c, 2, -2, 15, 12, 2, INK, 0);
  box(c, 10, -10, 5, 9, INK);
  box(c, -9, -5, 8, 6, '#fff');
  for (const q of [-8, 1, 11]) circ(c, q, 13, 3.6, INK, 0);
};
function sign(x, y, list) {
  rr(g, x - 9, y - 7, 18, 9, 3, '#8c8a99', 2.5);
  rr(g, x - 3.5, y - 120, 7, 114, 1, '#a9a5b3', 2.5);
  list.forEach((h, i) => {
    const cy = y - 128 - i * 66;
    g.save();
    g.translate(x, cy);
    g.lineJoin = g.lineCap = 'round';
    if (h.type === 'cam') limitSign(g, h.limit);
    else if (h.type === 'stop') {
      lit(g, -29, -29, 58, 58, 9, '#2f74c9', 0.25);
      const tag = stopTag(h.stop);
      if (tag !== null) badge(g, tag, 0, 0, 17);
      else {
        /* cutie cu săgeată în jos: aici lași ceva */
        rr(g, -15, 3, 30, 19, 3, '#d9a066', 2);
        poly(g, [[-5, -21], [5, -21], [5, -10], [12, -10], [0, 1], [-12, -10], [-5, -10]], '#fff', 0);
      }
    } else {
      /* triunghi de avertizare */
      g.beginPath();
      g.moveTo(0, -34);
      g.lineTo(36, 26);
      g.lineTo(-36, 26);
      g.closePath();
      g.lineWidth = 15;
      g.strokeStyle = INK;
      g.stroke();
      g.lineWidth = 10;
      g.strokeStyle = '#e4483a';
      g.stroke();
      g.fillStyle = '#fff';
      g.fill();
      poly(g, [[0, -34], [36, 26], [14, 26], [-8, -20]], 'rgba(43,34,51,.09)', 0);
      line(g, [[-31, 20], [-4, -26]], 2.5, 'rgba(255,255,255,.6)');
      if (TH[L.th].snow) cap(-13, -46, 26);
      g.translate(0, 6);
      g.strokeStyle = INK;
      g.lineWidth = 5;
      PICTO[h.type](g);
    }
    g.restore();
  });
}

/* ---------- semaforul ---------- */
function trafficLight(l, x, y) {
  g.fillStyle = '#fff';
  g.fillRect(x - 5, y + 3, 10, 40); // linia de oprire
  rr(g, x - 9, y - 9, 18, 11, 3, '#4d4459', 2.5);
  rr(g, x - 4, y - 190, 8, 183, 2, '#6d6480', 2.5);
  lit(g, x - 21, y - 290, 42, 110, 10, '#3b3347', 0.16);
  if (TH[L.th].snow) cap(x - 21, y - 296, 42);
  [
    ['red', '#ff4b3a'],
    ['yellow', '#ffc93c'],
    ['green', '#3fce7a'],
  ].forEach(([name, color], i) => {
    const on = l.color === name;
    if (on) g.drawImage(glow(color), x - 42, y - 310 + i * 33, 84, 84);
    circ(g, x, y - 268 + i * 33, 13, on ? color : '#554d62', 2);
    if (on) circ(g, x - 4, y - 272 + i * 33, 3.6, 'rgba(255,255,255,.8)', 0);
    /* cozorocul de deasupra lămpii */
    g.beginPath();
    g.arc(x, y - 268 + i * 33, 15, 3.3, 6.1);
    g.lineWidth = 3.5;
    g.strokeStyle = '#221b2b';
    g.stroke();
  });
}

/* ---------- opririle ---------- */
function house(s, x, y) {
  const tag = stopTag(s),
    color = tag === null ? '#c98a50' : ADDRESS[tag].color;
  const th = TH[L.th],
    lamp = th.lit ? '#ffdf8f' : '#a9d3de';
  if (s.depot) {
    /* depozitul, cu ușă rulantă, cutii și o lampă */
    x -= 115;
    lit(g, x - 390, y - 270, 330, 270, 6, tone(th, '#eadfcd', 0.6), 0.35, 0.12);
    lit(g, x - 402, y - 292, 354, 30, 6, color, 0.35);
    for (let i = 0; i < 4; i++) rr(g, x - 368 + i * 78, y - 240, 52, 28, 4, lamp, 2.5);
    lit(g, x - 300, y - 180, 150, 180, 4, tone(th, '#9aa1b0', 0.6), 0.25);
    g.fillStyle = 'rgba(43,34,51,.22)';
    for (let i = 1; i < 7; i++) g.fillRect(x - 298, y - 180 + i * 24, 146, 3);
    rr(g, x - 240, y - 14, 30, 6, 3, '#e9e3d8', 2);
    for (const [q, w, h, up] of [[-372, 46, 40, 0], [-364, 34, 30, 40]]) {
      g.save();
      g.translate(x + q + w / 2, y - up - h / 2);
      ART.box(g, w, h, {});
      g.restore();
    }
    poly(g, [[x - 318, y - 186], [x - 132, y - 186], [x - 122, y - 166], [x - 328, y - 166]], mix(color, '#ffffff', 0.25), 3);
    if (th.lit) g.drawImage(glow('#ffe9a0'), x - 285, y - 200, 120, 120);
  } else {
    /* casa clientului, cu grădiniță */
    lit(g, x - 415, y - 312, 24, 60, 3, tone(th, '#b98072', 0.6));
    lit(g, x - 480, y - 230, 230, 230, 6, tone(th, '#f6e4ca', 0.6), 0.4, 0.12);
    poly(g, [[x - 505, y - 225], [x - 365, y - 318], [x - 225, y - 225]], color);
    poly(g, [[x - 365, y - 313], [x - 233, y - 227], [x - 300, y - 227]], 'rgba(43,34,51,.16)', 0);
    line(g, [[x - 490, y - 231], [x - 369, y - 311]], 4, 'rgba(255,255,255,.45)');
    lit(g, x - 395, y - 110, 60, 110, 5, '#8a5f4e', 0.25);
    rr(g, x - 385, y - 98, 40, 32, 4, lamp, 2);
    circ(g, x - 345, y - 50, 3.5, '#ffc93c', 1.8);
    rr(g, x - 405, y - 7, 80, 9, 3, '#c9c0b4', 2.5);
    for (const q of [x - 462, x - 308]) {
      rr(g, q, y - 187, 48, 52, 4, '#fff', 2.5);
      rr(g, q + 5, y - 182, 38, 42, 2, lamp, 2);
      line(g, [[q + 24, y - 182], [q + 24, y - 140]], 3, '#fff');
      poly(g, [[q + 6, y - 181], [q + 16, y - 181], [q + 6, y - 160]], 'rgba(255,255,255,.55)', 0);
      lit(g, q - 4, y - 137, 56, 10, 3, '#a5654a', 0.25);
      for (let i = 0; i < 5; i++) circ(g, q + 4 + i * 10, y - 140, 5, ['#e4706a', '#ffd873', '#f6a0b0'][i % 3], 1.5);
    }
    for (const q of [-455, -425, -290, -268]) {
      circ(g, x + q, y - 12, 17, tone(th, '#5ba561', 0.6), 2.5);
      circ(g, x + q - 5, y - 18, 5, tone(th, '#8bcb7b', 0.6), 0);
    }
  }
  if (tag !== null) badge(g, tag, x - 365, y - 258, 24);
}
/* linia pe care oprești și, deasupra, săgeata */
const stopColor = (s) => (stopTag(s) === null ? '#ffc93c' : ADDRESS[stopTag(s)].color);
function stopLine(s, x, y) {
  g.globalAlpha = s.done ? 0.35 : 1;
  rr(g, x - s.half - REAR, y + 3, s.half * 2 + REAR + FRONT, 13, 4, stopColor(s), 2);
  g.globalAlpha = 1;
}
function stopArrow(s) {
  if (s.done || s.busy || s !== nextStop() || Math.abs(X - s.x) > ROUTE.arrowNear) return;
  /* pe ecrane joase nu intră sub bara de sus */
  const x = s.x - X + (FRONT - REAR) / 2,
    top = (84 - CH * cam.f) / cam.s + 76,
    y = Math.max(-(H(s.x) - cam.y) - 205, top) + Math.sin(T * 5) * 7;
  poly(g, [[x - 11, y - 34], [x + 11, y - 34], [x + 11, y - 10], [x + 27, y - 10], [x, y + 18], [x - 27, y - 10], [x - 11, y - 10]], stopColor(s));
  g.font = `800 25px ${LANGS[lang].font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const text = tr('stopHereSign'),
    w = g.measureText(text).width + 28;
  rr(g, x - w / 2, y - 76, w, 38, 10, '#fff');
  g.fillStyle = INK;
  g.fillText(text, x, y - 55);
}
function gate(s, x, y) {
  const open = s.done ? 1 : 0;
  s.swing = (s.swing || 0) + (open - (s.swing || 0)) * 0.08;
  /* trei stâlpi care intră în asfalt după ce ai livrat */
  for (let i = 0; i < 3; i++) {
    const px = x + i * 9,
      py = y + 8 + i * 20,
      h = 58 * (1 - s.swing);
    g.beginPath();
    g.ellipse(px, py, 13, 5, 0, 0, 7);
    g.fillStyle = '#2b2433';
    g.fill();
    if (h < 3) continue;
    lit(g, px - 8, py - h, 16, h + 2, 5, '#3f7fd0', 0.4);
    box(g, px - 6.5, py - h * 0.72, 13, h * 0.2, '#ffffff');
    circ(g, px, py - h, 4, Math.sin(T * 6) > 0 ? '#ff5a45' : '#8f2a26', 2);
  }
}

/* ---------- tot drumul: ce e în spatele camionului ---------- */
function drawRoute(wx, wy, l, r) {
  const seen = (x, far = 100) => wx(x) > l - far && wx(x) < r + far;
  const at = (x) => [wx(x), wy(H(x))];
  for (const q of route.picks) if (seen(q.x, 330)) drawPick(q, ...at(q.x));
  for (const q of route.blocks) if (seen(q.x, 900)) drawBlockage(q, ...at(q.x));
  for (const q of route.booms) if (seen(q.x, 520)) drawCrossing(q, ...at(q.x));
  for (const s of route.stops) {
    if (seen(s.x, 700)) {
      house(s, ...at(s.x));
      stopLine(s, ...at(s.x));
    }
    if (seen(s.gate, 200)) gate(s, ...at(s.gate));
  }
  for (const d of dropped) {
    g.save();
    g.translate(wx(d.x), wy(d.y));
    g.rotate(d.a);
    paintItem(g, d.o.def, d.o);
    g.restore();
  }
  for (const s of route.signs) if (seen(s.x)) sign(...at(s.x), s.list);
  for (const q of route.lights) if (seen(q.x)) trafficLight(q, ...at(q.x));
  for (const c of route.cps)
    if (seen(c.x)) {
      const [x, y] = at(c.x);
      drawCheckpoint(c, x, y);
    }
}
/* obiectele date la o parte cât lucrează macaraua, în sistemul camionului */
function drawAside() {
  for (const p of aside) {
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.a);
    paintItem(g, p.o.def, p.o);
    g.restore();
  }
}
