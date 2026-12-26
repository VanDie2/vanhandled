/*
  winterdraw.js: desenul lucrurilor din lumea 3: gheață, focuri, păsări, bulgărele, aurora, sosirile
  și obiectele noi (brad, cadou, glob, lebădă). Regulile lor sunt în winter.js.
*/

/* ---------- semnele ---------- */
PICTO.ice = (c) => {
  c.lineWidth = 3.4;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6,
      p = (r, d) => [Math.cos(a + d) * r, 1 + Math.sin(a + d) * r];
    c.moveTo(0, 1);
    c.lineTo(...p(15, 0));
    c.moveTo(...p(14, 0.36));
    c.lineTo(...p(8, 0));
    c.lineTo(...p(14, -0.36));
  }
  c.stroke();
};
const flame = (c, x, y, h, color) => {
  c.beginPath();
  c.moveTo(x, y - h);
  c.bezierCurveTo(x + h * 0.12, y - h * 0.62, x + h * 0.5, y - h * 0.5, x + h * 0.34, y - h * 0.14);
  c.quadraticCurveTo(x + h * 0.2, y, x, y);
  c.quadraticCurveTo(x - h * 0.3, y, x - h * 0.36, y - h * 0.22);
  c.bezierCurveTo(x - h * 0.4, y - h * 0.5, x - h * 0.08, y - h * 0.6, x, y - h);
  c.fillStyle = color;
  c.fill();
};
PICTO.warm = (c) => {
  flame(c, 0, 14, 31, INK);
  flame(c, 0, 14, 14, '#ffb03b');
};
PICTO.birds = (c) => {
  c.fillStyle = INK;
  c.beginPath();
  c.ellipse(-1, 2, 12, 8, -0.25, 0, 7);
  c.arc(9, -5, 6, 0, 7);
  c.fill();
  poly(c, [[14, -7], [21, -4], [14, -2]], INK, 0);
  poly(c, [[-10, 2], [-21, 9], [-9, 8]], INK, 0);
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(-2, 9);
  c.lineTo(-2, 14);
  c.moveTo(4, 8);
  c.lineTo(4, 14);
  c.stroke();
};
PICTO.lift = (c) => {
  c.lineWidth = 4.5;
  c.beginPath();
  c.moveTo(-20, 6);
  c.lineTo(-7, 6);
  c.moveTo(9, 6);
  c.lineTo(20, 6);
  c.moveTo(9, 6);
  c.lineTo(-1, -14);
  c.stroke();
  c.lineWidth = 2.5;
  c.beginPath();
  for (const x of [-6, 0, 6]) {
    c.moveTo(x - 3, 13);
    c.quadraticCurveTo(x, 10, x + 3, 13);
  }
  c.stroke();
};
PICTO.ball = (c) => {
  circ(c, 5, 3, 10, INK, 0);
  c.lineWidth = 3;
  c.beginPath();
  for (const [x, y, n] of [[-10, -4, 8], [-9, 3, 10], [-10, 10, 8]]) {
    c.moveTo(x, y);
    c.lineTo(x - n, y);
  }
  c.stroke();
};

/* ---------- pe drum, în spatele camionului: gheața, focurile, păsările, ghirlandele ---------- */
function roadShape(wx, wy, a, b, dy) {
  g.beginPath();
  for (let x = a; x < b; x += 8) g.lineTo(x, wy(H(x + X)) + dy);
  g.lineTo(b, wy(H(b + X)) + dy);
}
function drawIce(th, wx, wy, l, r, bot) {
  for (const q of route.ice) {
    const a = Math.max(l, wx(q.a)),
      b = Math.min(r, wx(q.b));
    if (b <= a) continue;
    /* lacul: gheața drumului se întinde și în fața lui */
    roadShape(wx, wy, a, b, 0);
    g.lineTo(b, bot + 900);
    g.lineTo(a, bot + 900);
    g.closePath();
    g.fillStyle = tone(th, '#9fd3ea', 0.7);
    g.fill();
    g.save();
    g.clip();
    const band = (dy, w, color) => {
      roadShape(wx, wy, a, b, dy);
      g.lineWidth = w;
      g.strokeStyle = color;
      g.stroke();
    };
    band(12, 24, tone(th, '#c9ecf8', 0.6));
    band(1, 5, '#ffffff');
    band(60, 3, 'rgba(255,255,255,.55)');
    band(110, 40, 'rgba(255,255,255,.12)');
    /* luciri piezișe și crăpături, mereu în aceleași locuri */
    for (let i = Math.floor((X + a) / 110) - 1; i <= (X + b) / 110; i++) {
      const x = i * 110 + rnd(i) * 70,
        y = wy(H(x)),
        px0 = wx(x);
      poly(g, [[px0, y + 8], [px0 + 16, y + 8], [px0 - 18, y + 54], [px0 - 34, y + 54]], 'rgba(255,255,255,.38)', 0);
      poly(g, [[px0 + 24, y + 8], [px0 + 29, y + 8], [px0 - 5, y + 54], [px0 - 10, y + 54]], 'rgba(255,255,255,.38)', 0);
      if (rnd(i + 5) < 0.55) line(g, [[px0 + 50, y + 22], [px0 + 66, y + 30], [px0 + 62, y + 40], [px0 + 84, y + 48], [px0 + 90, y + 62]], 1.8, 'rgba(255,255,255,.85)');
      if (rnd(i + 5) < 0.3) line(g, [[px0 + 66, y + 30], [px0 + 80, y + 27]], 1.8, 'rgba(255,255,255,.85)');
    }
    g.restore();
    /* malul: zăpadă la capete */
    for (const [x, s] of [[wx(q.a), 1], [wx(q.b), -1]])
      if (x > l - 40 && x < r + 40) {
        const y = wy(H(x + X));
        poly(g, [[x - s * 3, y - 1], [x + s * 12, y - 1], [x + s * 5, y + 18], [x + s * 15, y + 40], [x + s * 4, y + 62], [x + s * 16, y + 95], [x + s * 6, bot + 900], [x - s * 3, bot + 900]], tone(th, th.grass[1]), 0);
      }
  }
}
/* podul mobil: o platformă de lemn prinsă de malul din dreapta, cu semafor și cu secundele rămase */
function drawLifts(wx, wy, l, r) {
  for (const q of route.lifts) {
    const a = wx(q.a),
      b = wx(q.b),
      y = wy(q.land);
    if (b < l - 60 || a > r + 60) continue;
    const u = q.up * q.up * (3 - 2 * q.up),
      len = q.b - q.a;
    /* stâlpul cu cablu */
    rr(g, b + 10, y - 190, 14, 192, 2, '#8a5d3f', 2.8);
    rr(g, b + 4, y - 198, 26, 12, 3, '#b07d4f', 2.5);
    const ang = u * 1.22,
      tip = [b - Math.cos(ang) * len, y - Math.sin(ang) * len];
    line(g, [[b + 16, y - 188], [b - Math.cos(ang) * len * 0.8, y - Math.sin(ang) * len * 0.8]], 3, INK);
    g.save();
    g.translate(b, y);
    g.rotate(ang);
    rr(g, -len, 0, len + 4, 13, 2, '#b98a5c', 2.8);
    for (let x = -len + 20; x < -6; x += 22) box(g, x, 2, 2.5, 9, 'rgba(43,34,51,.4)');
    for (let x = -len + 4; x < -20 && !q.done; x += 40) box(g, x, 5, 18, 5, '#e4483a');
    g.restore();
    /* lumina de pe mal: roșu cât e sus, verde când poți trece */
    const lx = a - 34;
    rr(g, lx - 4, y - 96, 8, 98, 2, '#59606f', 2.5);
    rr(g, lx - 19, y - 158, 38, 64, 9, '#3d4352', 3);
    const on = q.done ? '#4fd07a' : '#ff5a4a';
    g.drawImage(glow(on), lx - 36, y - (q.done ? 148 : 178), 72, 72);
    circ(g, lx, y - 141, 10, q.done ? '#5a3a3a' : on, 2);
    circ(g, lx, y - 112, 10, q.done ? on : '#2f4a3a', 2);
    if (!q.done && q.t > 0) {
      const n = Math.max(1, Math.ceil(q.wait + WINTER.lift.down - q.t));
      g.font = `800 40px ${FONT}`;
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.lineWidth = 8;
      g.lineJoin = 'round';
      g.strokeStyle = '#fff';
      g.strokeText(n, lx, y - 172);
      g.fillStyle = '#e4483a';
      g.fillText(n, lx, y - 172);
    }
  }
}
/* pisica: se lasă în jos când pândește, se întinde în salt, se turtește puțin la aterizare și pășește când merge */
function catPose(o) {
  const crouch = o.crouch || 0,
    fly = o.fly > 0 || o.board > 0 ? 1 : 0,
    land = Math.max(0, o.land || 0),
    low = o.def.h / 2;
  o.stretch = (o.stretch || 0) + (fly - (o.stretch || 0)) * 0.16;
  const sx = 1 + crouch * 0.07 + o.stretch * 0.17 + Math.sin(land * Math.PI) * 0.1,
    sy = 1 - crouch * 0.17 - o.stretch * 0.1 - Math.sin(land * Math.PI) * 0.15;
  g.translate(crouch * Math.sin(T * 22) * 0.9, low);
  if (o.walk) g.translate(0, -Math.abs(Math.sin(T * 11)) * 1.8);
  /* privește spre ce o interesează: păsările sunt în față, locul ei e unde merge */
  o.turn = (o.turn ?? 1) + ((o.walk < 0 ? -1 : 1) - (o.turn ?? 1)) * 0.18;
  g.scale(sx * (Math.abs(o.turn) < 0.12 ? 0.12 : o.turn), sy);
  g.translate(0, -low);
}
/* pisica pe cabină: pândește când vede păsări, sare, se întoarce. Supărată dacă a scăpat pasărea */
function drawPuss(wx, wy) {
  if (!puss || wreck) return;
  const p = catPlace(),
    q = puss.q ? null : nextBird(),
    near = q && mode === 'drive' ? q.x - catSeat().x : 9999,
    o = puss;
  o.crouch = near < WINTER.cat.see && near > 0 ? 1 : 0;
  o.fly = puss.q ? 1 : 0;
  o.wear = puss.sulk > 0;
  o.def = PUSS;
  g.save();
  g.translate(wx(p.x), wy(p.y) - (mode === 'load' ? Math.sin(T * 2) * 0.6 : 0));
  g.rotate(p.a);
  catPose(o);
  paintItem(g, PUSS, o);
  /* pasărea prinsă, în bot */
  if (puss.q && puss.t >= 1) bullfinch(26, 2, 1, 0, 0);
  g.restore();
}
/* zona verde de pe drum: aici claxonezi. Se umple cât ești în ea */
function drawCatZones(wx, wy, l, r) {
  if (!puss) return;
  for (const q of route.birds) {
    const z = catZone(q),
      a = wx(z.a),
      b = wx(z.b);
    if (b < l || a > r || q.done) continue;
    const at = catSeat().x,
      inside = at > z.a && at < z.b;
    g.lineCap = 'butt';
    roadShape(wx, wy, a, b, 28);
    g.lineWidth = 50;
    g.strokeStyle = inside ? 'rgba(80,230,130,.85)' : 'rgba(63,206,122,.5)';
    g.stroke();
    for (const x of [a, b]) {
      const y = wy(H(x + X));
      rr(g, x - 4, y - 74, 8, 76, 3, '#f0f2f3', 2.5);
      circ(g, x, y - 80, 8, '#3fce7a', 2.5);
    }
  }
}
function drawFires(th, wx, wy, l, r) {
  for (const q of route.warm) {
    if (wx(q.b) < l - 80 || wx(q.a) > r + 80) continue;
    /* zăpada topită: drum ud și cald */
    const a = Math.max(l, wx(q.a)),
      b = Math.min(r, wx(q.b));
    if (b > a) {
      roadShape(wx, wy, a, b, 28);
      g.lineWidth = 52;
      g.strokeStyle = 'rgba(122,72,58,.32)';
      g.stroke();
    }
    const n = Math.max(2, Math.round((q.b - q.a) / 170));
    for (let i = 0; i <= n; i++) {
      const at = q.a + ((q.b - q.a) * i) / n,
        x = wx(at),
        y = wy(H(at)) - 4;
      if (x < l - 90 || x > r + 90) continue;
      const f = 1 + Math.sin(T * 11 + i * 2) * 0.09;
      g.globalAlpha = 0.75;
      g.drawImage(glow('#ff9a3b'), x - 85, y - 135, 170, 170);
      g.globalAlpha = 1;
      flame(g, x, y - 38, 52 * f, '#f0642e');
      flame(g, x - 9, y - 38, 34 * (2 - f), '#ff9a2e');
      flame(g, x + 5, y - 38, 28 * f, '#ffd75a');
      /* butoiul */
      rr(g, x - 18, y - 42, 36, 42, 4, '#59606f', 2.5);
      box(g, x - 16, y - 32, 32, 3, '#3d4352');
      box(g, x - 16, y - 14, 32, 3, '#3d4352');
      for (const k of [-9, 0, 9]) circ(g, x + k, y - 22, 2.6, '#ffb03b', 0);
    }
  }
}
/* mugurar: pasăre mică și roșie, de iarnă */
function bullfinch(x, y, s, t, i) {
  g.save();
  g.translate(x, y);
  g.scale(s, 1);
  const flap = t > 0 ? Math.sin(T * 34 + i) * 10 : 0;
  poly(g, [[-9, -5], [-21, 1], [-8, 1]], '#3d4256', 1.6);
  circ(g, 0, -7, 8.5, '#e8604c', 2);
  g.beginPath();
  g.arc(4, -14, 6.2, 0, 7);
  g.fillStyle = '#3d4256';
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = INK;
  g.stroke();
  poly(g, [[9, -15], [14.5, -13], [9, -11]], '#ffc93c', 1.4);
  circ(g, 6, -15.4, 1.3, '#fff', 0);
  if (t > 0) poly(g, [[-5, -9], [3, -9], [-4, -20 - flap]], '#7b829c', 1.8);
  else poly(g, [[-7, -10], [2, -10], [-9, -2]], '#7b829c', 1.6);
  g.restore();
}
function drawBirds(wx, wy, l, r) {
  for (const q of route.birds) {
    const x = wx(q.x),
      y = wy(H(q.x));
    if (x < l - 260 || x > r + 260) continue;
    /* căsuța cu semințe stă sus, cât să ajungă pisica la ea doar dacă sare */
    const up = WINTER.cat.feeder;
    rr(g, x - 4, y - up + 3, 8, up - 3, 2, '#8a5d3f', 2.5);
    rr(g, x - 40, y - up, 80, 8, 3, '#b07d4f', 2.5);
    for (const k of [-26, 22]) rr(g, x + k, y - up - 30, 5, 30, 1, '#b07d4f', 2);
    poly(g, [[x - 44, y - up - 28], [x, y - up - 55], [x + 44, y - up - 28]], '#c9584c', 2.5);
    poly(g, [[x - 42, y - up - 32], [x, y - up - 60], [x + 42, y - up - 32], [x + 26, y - up - 34], [x + 12, y - up - 42], [x - 10, y - up - 40], [x - 24, y - up - 32]], '#fff', 0);
    const t = q.fly ? Math.max(0, T - q.fly) : 0;
    if (t > 2.4) continue;
    [[-30, 1], [-12, -1], [9, 1], [31, -1]].forEach(([dx, s], i) => {
      if (q.caught && i === 2) return;
      const way = i % 2 ? 1 : -0.6,
        hop = t ? 0 : Math.max(0, Math.sin(T * 5 + i * 1.8)) * 2.5;
      bullfinch(x + dx + way * t * (60 + i * 14), y - up - hop - t * (95 + i * 16) - t * t * 40, t ? way > 0 ? 1 : -1 : s, t, i);
    });
  }
}
/* beculețe colorate deasupra străzii, la nivelul bradului */
function drawGarland(wx, wy, l, r) {
  const BULBS = ['#ff6b5a', '#ffd75a', '#6fd08c', '#6bbcf0'];
  for (let i = Math.floor((X + l) / 420) - 1; i <= (X + r) / 420; i++) {
    const x0 = i * 420 + 90,
      a = wy(landY(x0)) - 163,
      b = wy(landY(x0 + 420)) - 163,
      at = (u) => [wx(x0 + 420 * u), a + (b - a) * u + 46 * 4 * u * (1 - u)];
    g.beginPath();
    for (let k = 0; k <= 12; k++) g.lineTo(...at(k / 12));
    g.lineWidth = 2;
    g.strokeStyle = INK;
    g.stroke();
    for (let k = 1; k < 12; k++) {
      const [x, y] = at(k / 12),
        on = Math.sin(T * 3 + k * 2.1 + i) > -0.5;
      if (on && !lite) g.drawImage(glow(BULBS[k % 4]), x - 15, y - 9, 30, 30);
      circ(g, x, y + 6, 4.6, on ? BULBS[k % 4] : '#5a5470', 1.5);
    }
  }
}
function drawWinterRoad(th, wx, wy, l, r, bot) {
  drawIce(th, wx, wy, l, r, bot);
  drawLifts(wx, wy, l, r);
  if (th.garland) drawGarland(wx, wy, l, r);
  drawFires(th, wx, wy, l, r);
  drawCatZones(wx, wy, l, r);
  drawBirds(wx, wy, l, r);
}

/* ---------- în fața camionului: bulgărele, zăpada care te-a prins, semnele de la pisică și lebădă ---------- */
const ballSprite = () =>
  sprite('snowball', 220, 220, sharp(), (c) => {
    c.translate(110, 110);
    circ(c, 0, 0, 104, '#f6fbfe', 0);
    c.save();
    c.beginPath();
    c.arc(0, 0, 104, 0, 7);
    c.clip();
    /* urme de rostogolire, pete și câteva lucruri luate de pe drum */
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.arc(0, 0, 22 + i * 9, i * 1.9, i * 1.9 + 1.1 + rnd(i));
      c.lineWidth = 6;
      c.strokeStyle = i % 2 ? '#dbe9f2' : '#c9dce8';
      c.stroke();
    }
    for (let i = 0; i < 14; i++) circ(c, (rnd(i) - 0.5) * 170, (rnd(i + 20) - 0.5) * 170, 4 + rnd(i + 9) * 9, i % 2 ? '#ffffff' : '#d2e3ee', 0);
    line(c, [[40, -58], [78, -80]], 6, '#7a5444');
    line(c, [[62, -71], [66, -88]], 4, '#7a5444');
    poly(c, [[-74, 30], [-52, 22], [-46, 44], [-68, 52]], '#4b8a78', 2.5);
    line(c, [[-20, 78], [6, 84]], 5, '#c98a50');
    c.restore();
    circ(c, 0, 0, 104, null, 4);
  });
function drawBall(q, wx, wy, l, r) {
  const x = wx(q.at),
    y = wy(H(q.at) + q.r) + 6;
  if (x < l - q.r || x > r + q.r) return;
  g.fillStyle = 'rgba(43,34,71,.2)';
  g.beginPath();
  g.ellipse(x + 8, y + q.r - 2, q.r * 0.95, 9, 0, 0, 7);
  g.fill();
  g.save();
  g.translate(x, y);
  g.rotate(q.spin);
  const s = (q.r * 110) / 104;
  g.drawImage(ballSprite(), -s, -s, s * 2, s * 2);
  g.restore();
  /* umbra stă jos, nu se învârte */
  g.beginPath();
  g.arc(x, y, q.r - 1, 0.1, 2.4);
  g.arc(x - q.r * 0.24, y - q.r * 0.22, q.r * 0.98, 2.2, 0.35, true);
  g.fillStyle = 'rgba(86,120,160,.24)';
  g.fill();
}
/* grămada de zăpadă peste camionul prins */
function drawPile(wx, wy) {
  const u = Math.min(1, wreck.t / 0.35),
    y = wy(H(X)) + 26;
  g.save();
  for (const [dx, r, c] of [[-150, 74, '#dce9f2'], [130, 66, '#dce9f2'], [-60, 104, '#eaf3f9'], [50, 96, '#eaf3f9'], [-108, 62, '#fff'], [-5, 84, '#fff'], [98, 58, '#fff']]) {
    g.beginPath();
    g.ellipse(dx, y, r * (0.7 + 0.3 * u), r * u, 0, Math.PI, 0);
    g.fillStyle = c;
    g.fill();
  }
  box(g, -224, y - 2, 420, 14, '#fff');
  g.restore();
}
function drawWinter(th, wx, wy, l, r) {
  drawPuss(wx, wy);
  for (const q of route.balls) if (q.on && !q.done) drawBall(q, wx, wy, l, r);
  if (wreck && wreck.snow) drawPile(wx, wy);
  if (mode !== 'drive' || wreck) return;
  for (const o of items) {
    if (!o.def.melts) continue;
    const p = toWorld(o.b.position),
      x = wx(p.x),
      y = wy(p.y);
    if (o.def.melts && !o.broken) {
      /* câtă gheață a mai rămas */
      const left = Math.max(0, 1 - (o.melt || 0)),
        hot = nearFire(),
        top = y - 66 * meltSize(o.melt);
      rr(g, x - 36, top - 10, 72, 13, 6, '#fff', 2.5);
      if (left > 0.04) rr(g, x - 34, top - 8, 68 * left, 9, 4, left < 0.2 || hot ? '#ff7a4a' : '#5cc3e8', 0);
      if (hot) flame(g, x + 48, top + 6 + Math.sin(T * 14), 24, '#f0642e');
    }
  }
}
/* bulgărele care nu se vede încă: cât de departe e, în marginea din stânga */
function drawWinterHud() {
  const q = chasing();
  if (!q || wreck) return;
  const x = CW / 2 + (q.at + q.r - X - cam.x) * cam.s;
  if (x > 30) return;
  const near = ballGap(q) < 420,
    y = CH * 0.44,
    beat = near ? 1 + Math.sin(T * 14) * 0.05 : 1;
  g.save();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.translate(62, y);
  g.scale(beat, beat);
  rr(g, -50, -26, 116, 52, 16, near ? '#ffb3a6' : '#ffffff', 3);
  poly(g, [[-44, 0], [-32, -9], [-32, 9]], INK, 0);
  g.save();
  g.translate(-8, 0);
  g.rotate(q.spin);
  g.drawImage(ballSprite(), -19, -19, 38, 38);
  g.restore();
  g.font = `800 21px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = INK;
  g.fillText(tr('meters', { n: Math.max(1, Math.round(ballGap(q) / 40)) }), 37, 2);
  g.restore();
}

/* ---------- aurora, pe cer ---------- */
function drawAurora() {
  const s = sprite('auroraBand', 300, 200, 1, (c) => {
    for (let x = 0; x < 300; x += 3) {
      const y = 40 + Math.sin(x / 300 * 6.283) * 18,
        a = 0.45 + 0.4 * Math.sin((x / 300) * 6.283 * 5) * Math.sin((x / 300) * 6.283 * 2),
        q = c.createLinearGradient(0, y - 34, 0, y + 130);
      q.addColorStop(0, 'rgba(160,120,255,0)');
      q.addColorStop(0.25, `rgba(130,240,190,${a.toFixed(2)})`);
      q.addColorStop(1, 'rgba(90,220,210,0)');
      c.fillStyle = q;
      c.fillRect(x, 0, 3, 200);
    }
  });
  const W = Math.max(520, CW * 0.7),
    o = (X * 0.01 + T * 6) % W;
  g.globalAlpha = 0.75 + Math.sin(T * 0.7) * 0.15;
  for (let x = -o; x < CW; x += W) g.drawImage(s, x, CH * 0.05 + Math.sin(T * 0.3) * 8, W + 1, CH * 0.42);
  g.globalAlpha = 1;
}

/* ---------- la sosire ---------- */
function bigTree(x, y, k) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  rr(g, -9, -24, 18, 26, 2, '#7a5444', 2.5);
  for (let i = 3; i >= 0; i--) {
    const top = -176 + i * 34,
      w = 30 + i * 15;
    poly(g, [[0, top], [w, top + 58], [-w, top + 58]], i % 2 ? '#3f8a6c' : '#4b9a78', 2.8);
    poly(g, [[0, top], [w * 0.5, top + 29], [w * 0.1, top + 24], [-w * 0.42, top + 26]], '#fff', 0);
    for (let j = 0; j < 3 + i; j++) circ(g, -w * 0.7 + (j * w * 1.4) / (2 + i), top + 50 - (j % 2) * 9, 4.4, ['#ff6b5a', '#ffd75a', '#6bbcf0', '#f6a0b0'][(i + j + Math.floor(T * 2)) % 4], 1.5);
  }
  g.drawImage(glow('#ffe9a0'), -34, -214, 68, 68);
  g.beginPath();
  for (let i = 0; i < 10; i++) g.lineTo(Math.sin((i * Math.PI) / 5) * (i % 2 ? 6 : 14), -180 - Math.cos((i * Math.PI) / 5) * (i % 2 ? 6 : 14));
  g.closePath();
  g.fillStyle = '#ffd75a';
  g.fill();
  g.lineWidth = 2.4;
  g.strokeStyle = INK;
  g.stroke();
  g.restore();
}
function winterArrival(x, y) {
  if (L.finish === 'fisher') {
    /* cabana pescarului și copca din gheață */
    const at = x + 190;
    lit(g, at, y - 88, 120, 88, 3, '#b07d4f', 0.3);
    for (let i = 1; i < 5; i++) box(g, at + 2, y - 88 + i * 18, 116, 2, 'rgba(43,34,51,.28)');
    poly(g, [[at - 14, y - 84], [at + 60, y - 134], [at + 134, y - 84]], '#8a4f3d', 2.8);
    poly(g, [[at - 12, y - 88], [at + 60, y - 140], [at + 132, y - 88], [at + 104, y - 92], [at + 84, y - 104], [at + 58, y - 100], [at + 34, y - 94], [at + 14, y - 92]], '#fff', 0);
    rr(g, at + 18, y - 62, 30, 28, 3, '#ffdf8f', 2.5);
    rr(g, at + 72, y - 60, 32, 60, 3, '#7a4f35', 2.5);
    person(x + 340, y + 2, '#d9773f', { wave: 1, hat: 1, hair: '#6b4030' });
    line(g, [[x + 358, y - 28], [x + 398, y - 66], [x + 402, y + 6]], 2.4, INK);
    g.beginPath();
    g.ellipse(x + 402, y + 9, 18, 4.5, 0, 0, 7);
    g.fillStyle = '#2f6f92';
    g.fill();
  }
  if (L.finish === 'square') {
    /* piața: bradul mare, tarabă cu ceai și oameni */
    bigTree(x + 210, y + 4, 1.35);
    person(x + 98, y + 2, '#c9584c', { wave: 2, hair: '#3d2b26', skin: '#c98d63' });
    person(x + 128, y + 2, '#4f8fc9', { skirt: 1, wave: 1, hair: '#e2c071' });
    person(x + 312, y + 2, '#6ba55c', { wave: 1, hat: 1, hair: '#a5532c' });
    rr(g, x + 345, y - 46, 110, 48, 3, '#b07d4f', 2.8);
    for (const q of [350, 443]) rr(g, x + q, y - 118, 7, 74, 1, '#8a5d3f', 2.2);
    for (let i = 0; i < 6; i++) rr(g, x + 338 + i * 21, y - 136, 21, 24, [3, 3, 9, 9], i % 2 ? '#fff' : '#e4483a', 2);
    for (const q of [366, 392, 418]) rr(g, x + q, y - 58, 13, 13, 2, '#ffd873', 2);
  }
  if (L.finish === 'palace') {
    /* palatul de gheață */
    const at = x + 150,
      tower = (dx, w, h) => {
        lit(g, at + dx, y - h, w, h + 2, 3, '#a9def2', 0.6, 0.12);
        for (let i = 0; i < w - 8; i += 14) rr(g, at + dx + i, y - h - 9, 9, 11, 1, '#c9ecf8', 2);
        poly(g, [[at + dx - 5, y - h - 8], [at + dx + w / 2, y - h - 70], [at + dx + w + 5, y - h - 8]], '#7cc6e6', 2.8);
        poly(g, [[at + dx + 4, y - h - 13], [at + dx + w / 2, y - h - 62], [at + dx + w / 2 - 2, y - h - 13]], 'rgba(255,255,255,.55)', 0);
        rr(g, at + dx + w / 2 - 8, y - h + 26, 16, 28, [8, 8, 2, 2], '#fff3c0', 2.4);
      };
    g.drawImage(glow('#bff4ff'), at - 90, y - 330, 480, 400);
    lit(g, at + 40, y - 112, 190, 114, 3, '#bfe8f7', 0.6, 0.1);
    for (let i = 0; i < 13; i++) rr(g, at + 43 + i * 14.4, y - 121, 9, 11, 1, '#d8f3fb', 2);
    tower(0, 50, 168);
    tower(110, 52, 208);
    tower(222, 50, 168);
    rr(g, at + 106, y - 78, 60, 80, [30, 30, 2, 2], '#4d8fb5', 2.8);
    rr(g, at + 116, y - 64, 40, 66, [20, 20, 2, 2], '#fff3c0', 0);
    person(x + 104, y + 2, '#8f6fb8', { skirt: 1, wave: 2, hair: '#e2c071' });
    person(x + 420, y + 2, '#2f74c9', { wave: 1, hat: 1, hair: '#3d2b26' });
  }
}

/* ---------- obiectele noi ---------- */
Object.assign(ART, {
  /* bradul stă culcat: trunchiul în dreapta, vârful în stânga, legat cu sfoară */
  tree(c, w, h, o) {
    lit(c, w / 2 - 30, -7, 30, 14, 3, '#8a5d3f', 0.3);
    circ(c, w / 2 - 3, 0, 6.5, '#d9a874', 2);
    const n = 5;
    for (let i = 0; i < n; i++) {
      const x = w / 2 - 20 - i * 41,
        half = (h / 2) * (1 - i * 0.13),
        next = x - 62;
      poly(c, [[x, -half], [Math.max(-w / 2 + 6, next), 0], [x, half], [x - 9, half * 0.45], [x - 3, 0], [x - 9, -half * 0.45]], i % 2 ? '#3f8a6c' : '#4b9a78', 2.6);
      poly(c, [[x - 6, half * 0.72], [x - 40, half * 0.12], [x - 12, half * 0.28]], 'rgba(20,50,60,.22)', 0);
      line(c, [[x - 5, -half * 0.7], [x - 30, -half * 0.3]], 3, 'rgba(255,255,255,.75)');
    }
    /* sfoara */
    for (const x of [w / 2 - 62, w / 2 - 122, w / 2 - 176]) line(c, [[x, -h * 0.36], [x - 5, 0], [x, h * 0.36]], 2.6, '#e9c48f');
    c.beginPath();
    for (let i = 0; i < 10; i++) c.lineTo(-w / 2 + 7 + Math.sin((i * Math.PI) / 5) * (i % 2 ? 4 : 9), Math.cos((i * Math.PI) / 5) * (i % 2 ? 4 : 9));
    c.closePath();
    c.fillStyle = '#ffd75a';
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = INK;
    c.stroke();
    if (o.wear) line(c, [[10, -h / 2 + 2], [16, -h / 2 + 14], [6, -h / 2 + 17]], 3, '#8a5d3f');
  },
  gift(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    lit(c, x, y + 6, w, h - 6, 3, '#d9485a', 0.3);
    for (const [q, v] of [[8, 16], [33, 14], [9, 32], [34, 31]]) circ(c, x + q, y + v, 2.4, 'rgba(255,255,255,.55)', 0);
    rr(c, -5, y + 6, 10, h - 6, 0, '#ffd75a', 2);
    lit(c, x - 2, y + 5, w + 4, 9, 2, '#e8606f', 0.35);
    rr(c, -5, y + 5, 10, 9, 0, '#ffd75a', 2);
    for (const s of [-1, 1]) poly(c, [[0, y + 6], [s * 13, y - 1], [s * 13, y + 9]], '#ffd75a', 2);
    circ(c, 0, y + 5, 3.4, '#ffe9a0', 1.8);
    if (o.wear) poly(c, [[x + 4, y + 20], [x + 13, y + 17], [x + 11, y + 27]], '#fff3df', 1.6);
  },
  bauble(c, r, _, o) {
    if (o.broken) {
      /* cioburi subțiri */
      for (const [x, y, a] of [[-12, 10, 0.3], [2, 12, 2], [13, 9, 1.1], [-3, 4, 4]]) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        poly(c, [[-8, 5], [0, -9], [9, 4]], '#8f6fd0', 2);
        c.restore();
      }
      return rr(c, -5, 14, 10, 7, 2, '#ffd75a', 2);
    }
    rr(c, -5, -r - 3, 10, 8, 2, '#ffd75a', 2);
    circ(c, 0, 0, r - 1, '#8f6fd0', 0);
    c.save();
    c.beginPath();
    c.arc(0, 0, r - 1, 0, 7);
    c.clip();
    box(c, -r, -5, r * 2, 10, '#ffd75a');
    for (let i = -2; i < 3; i++) poly(c, [[i * 11 - 5, 0], [i * 11, -4], [i * 11 + 5, 0], [i * 11, 4]], '#e4483a', 0);
    c.beginPath();
    c.arc(6, 6, r + 2, 0, 7);
    c.arc(-5, -5, r + 2, 0, 7, true);
    c.fillStyle = 'rgba(43,34,71,.3)';
    c.fill('evenodd');
    c.restore();
    c.beginPath();
    c.ellipse(-8, -10, 6, 4, -0.7, 0, 7);
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.fill();
    if (o.wear) cracks(c, 6, 6, 9, 5, '#fff');
    circ(c, 0, 0, r - 1, null, 2.8);
  },
  /* lebăda: gât curbat, aripă și un soclu. Topită = o baltă */
  swan(c, w, h, o) {
    const y = h / 2,
      melt = o.melt || 0,
      ICE = '#bfe8f7',
      EDGE = '#5aa9cf';
    if (o.broken) {
      c.beginPath();
      c.ellipse(0, y - 4, w * 0.5, 7, 0, 0, 7);
      c.fillStyle = '#8fd4ee';
      c.fill();
      c.lineWidth = 2.5;
      c.strokeStyle = INK;
      c.stroke();
      if (melt < 1) for (const [x, q, a] of [[-26, 13, 0.4], [-4, 17, 1.6], [20, 14, 2.7], [35, 9, 0.9]]) {
        c.save();
        c.translate(x, y - 9);
        c.rotate(a);
        poly(c, [[-q, q * 0.5], [-q * 0.3, -q * 0.8], [q, -q * 0.2], [q * 0.5, q * 0.7]], ICE, 2.2);
        c.restore();
      }
      return;
    }
    lit(c, -w / 2 + 4, y - 12, w - 8, 12, 4, '#9fd8ee', 0.6, 0.1);
    const shape = () => {
      c.beginPath();
      c.moveTo(-40, y - 38);
      c.quadraticCurveTo(-30, y - 12, -4, y - 11);
      c.quadraticCurveTo(26, y - 10, 29, y - 30);
      c.bezierCurveTo(31, y - 44, 13, y - 50, 19, y - 64);
      c.quadraticCurveTo(22, y - 71, 29, y - 68);
      c.lineTo(41, y - 62);
      c.quadraticCurveTo(39, y - 75, 27, y - 82);
      c.bezierCurveTo(10, y - 86, 2, y - 68, 7, y - 55);
      c.quadraticCurveTo(9, y - 47, 4, y - 42);
      c.quadraticCurveTo(-14, y - 56, -34, y - 56);
      c.quadraticCurveTo(-30, y - 47, -40, y - 38);
      c.closePath();
    };
    shape();
    c.fillStyle = ICE;
    c.fill();
    c.save();
    c.clip();
    box(c, -46, y - 26, 92, 18, 'rgba(70,150,195,.28)');
    line(c, [[-30, y - 50], [-6, y - 40], [10, y - 26]], 5, 'rgba(255,255,255,.85)');
    line(c, [[-28, y - 38], [-10, y - 31], [4, y - 21]], 4, 'rgba(255,255,255,.6)');
    line(c, [[13, y - 72], [11, y - 58]], 4, 'rgba(255,255,255,.9)');
    if (o.wear) cracks(c, -8, y - 30, 14, 6, '#fff');
    c.restore();
    shape();
    c.lineWidth = 4.6;
    c.strokeStyle = INK;
    c.lineJoin = 'round';
    c.stroke();
    c.lineWidth = 1.6;
    c.strokeStyle = EDGE;
    c.stroke();
    circ(c, 27, y - 74, 2, INK, 0);
    /* picături care curg, tot mai multe */
    for (let i = 0; i < 1 + melt * 5; i++) {
      const u = (T * 0.8 + rnd(i)) % 1;
      circ(c, -30 + rnd(i + 4) * 58, y - 26 + u * 22, 2.4, '#e9f9ff', 1);
    }
  },
});
for (const k in IT) IT[k].draw = ART[k];
