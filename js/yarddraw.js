/*
  yarddraw.js: desenul macaralelor conduse de jucător, al obstacolelor și al țintei. Regulile lor sunt în yard.js.
*/
/* ---------- desenul ---------- */
/* cârligul și cablul: b = de unde atârnă */
function yardHook(px, py, x, y) {
  line(g, [[px, py], [x, y - 14]], 3, INK);
  lit(g, x - 8, y - 24, 16, 13, 3, '#ffc93c', 0.4);
  g.beginPath();
  g.arc(x, y - 2, 7, -1.4, 2.6);
  g.lineWidth = 6.5;
  g.strokeStyle = INK;
  g.stroke();
  g.lineWidth = 3;
  g.strokeStyle = '#d5dae0';
  g.stroke();
}
function yardBoom(x0, x1, y) {
  const a = Math.min(x0, x1),
    w = Math.abs(x1 - x0);
  /* grinzi în zigzag, ca la o macara adevărată */
  g.beginPath();
  for (let q = a, i = 0; q < a + w - 4; q += 17, i++) {
    g.moveTo(q, y + (i % 2 ? 8 : -8));
    g.lineTo(Math.min(a + w, q + 17), y + (i % 2 ? -8 : 8));
  }
  g.lineWidth = 3;
  g.strokeStyle = '#d99a1c';
  g.stroke();
  for (const dy of [-10, 7]) lit(g, a - 4, y + dy, w + 8, 5, 2, '#ffc93c', 0.45);
}
/* macaraua de lângă drum: turnul stă în spatele drumului. x, y = locul de pe drum */
function drawPick(q, x, y) {
  const top = y - YARD.tower,
    mast = x + 118;
  box(g, mast - 34, y - 30, 68, 26, '#8c8794');
  lit(g, mast - 34, y - 34, 68, 26, 3, '#a9a5b3', 0.3);
  g.beginPath();
  for (let q2 = y - 34, i = 0; q2 > top; q2 -= 28, i++) {
    g.moveTo(mast + (i % 2 ? 12 : -12), q2);
    g.lineTo(mast + (i % 2 ? -12 : 12), Math.max(top, q2 - 28));
  }
  g.lineWidth = 3.5;
  g.strokeStyle = '#d99a1c';
  g.stroke();
  for (const dx of [-15, 9]) lit(g, mast + dx, top - 26, 6, YARD.tower - 6, 2, '#ffc93c', 0.4);
  yardBoom(x - YARD.boom, mast + 74, top);
  /* contragreutatea și cabina */
  lit(g, mast + 42, top - 4, 34, 34, 3, '#6d6878', 0.25);
  lit(g, mast - 17, top + 10, 34, 32, 5, '#e4483a', 0.35);
  rr(g, mast - 13, top + 15, 18, 15, 3, TH[L.th].lit ? '#ffdf8f' : '#bfe3ee', 2);
  /* pe drum: dreptunghiul în care oprești */
  if (!q.done || q.busy) {
    const w = YARD.half + 40;
    g.fillStyle = `rgba(255,201,60,${0.42 + 0.16 * Math.sin(T * 5)})`;
    for (let i = -w; i < w; i += 40) poly(g, [[x + i, y + 10], [x + i + 20, y + 10], [x + i + 12, y + 26], [x + i - 8, y + 26]], g.fillStyle, 0);
  }
  if (q.done) return;
  /* marfa care te așteaptă */
  const d = IT[q.kind],
    sx = Math.sin(T * 1.3) * 26,
    py = top + 74 + halfTall(d);
  yardHook(x, top + 6, x + sx, py - halfTall(d));
  g.save();
  g.translate(x + sx, py);
  g.rotate(-sx / 260);
  paintItem(g, d, { extra: true });
  g.restore();
}
/* săgeata mare de deasupra locului: OPREȘTE: BONUS */
function pickArrow(q) {
  if (q.done || Math.abs(X + bedMid() - q.x) > ROUTE.arrowNear) return;
  const x = q.x - X,
    y = -(H(q.x) - cam.y) - 118 + Math.sin(T * 5) * 7;
  poly(g, [[x - 11, y - 30], [x + 11, y - 30], [x + 11, y - 8], [x + 26, y - 8], [x, y + 18], [x - 26, y - 8], [x - 11, y - 8]], '#ffc93c');
  g.font = `800 22px ${LANGS[lang].font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const text = tr('pickSign'),
    w = g.measureText(text).width + 26;
  rr(g, x - w / 2, y - 66, w, 34, 9, '#fff');
  g.fillStyle = INK;
  g.fillText(text, x, y - 47.5);
}
/* steluța de pe marfa primită pe drum */
function extraMark(c, d) {
  const x = halfWide(d) * 0.62,
    y = -halfTall(d) * 0.55;
  circ(c, x, y, 10, '#ffc93c', 2.2);
  c.fillStyle = INK;
  c.font = '800 13px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('★', x, y + 0.5);
}
const BLOCKS = {
  /* o mașină stricată, cu capota ridicată */
  city(w) {
    lit(g, -w / 2, -42, w, 28, 8, '#4f86b8', 0.4);
    poly(g, [[-w / 2 + 20, -40], [-w / 2 + 34, -66], [w / 2 - 44, -66], [w / 2 - 28, -40]], '#3f709d', 2.5);
    poly(g, [[-w / 2 + 28, -43], [-w / 2 + 38, -61], [-6, -61], [-6, -43]], '#bfe0ec', 1.5);
    poly(g, [[0, -43], [0, -61], [w / 2 - 47, -61], [w / 2 - 36, -43]], '#a9cfde', 1.5);
    poly(g, [[-w / 2 + 2, -42], [-w / 2 - 10, -72], [-w / 2 - 3, -74], [-w / 2 + 20, -42]], '#5a93c5', 2);
    rr(g, -w / 2 - 3, -24, 12, 7, 2, '#c9ced4', 2);
    rr(g, w / 2 - 8, -34, 7, 9, 2, '#e4483a', 2);
    for (const x of [-w / 2 + 25, w / 2 - 25]) circ(g, x, -13, 13, '#2b2633', 2.5), circ(g, x, -13, 6, '#b9bec6', 1.5);
  },
  /* un container de șantier */
  night(w) {
    lit(g, -w / 2, -68, w, 60, 3, '#d9762f', 0.35);
    g.fillStyle = 'rgba(43,30,40,.24)';
    for (let x = -w / 2 + 9; x < w / 2 - 8; x += 15) g.fillRect(x, -62, 6, 48);
    rr(g, -w / 2 - 2, -72, w + 4, 8, 2, '#b85c1f', 2);
    rr(g, -w / 2 - 2, -13, w + 4, 8, 2, '#b85c1f', 2);
    circ(g, 0, -80, 6, Math.sin(T * 7) > 0 ? '#ffd66b' : '#a3542b', 2);
    if (Math.sin(T * 7) > 0) g.drawImage(glow('#ffc93c'), -34, -114, 68, 68);
  },
  /* un trunchi căzut, cu crengi */
  forest(w) {
    line(g, [[-10, -34], [-26, -66]], 9, INK);
    line(g, [[-10, -34], [-26, -66]], 5, '#8a6444');
    line(g, [[20, -34], [34, -60]], 8, INK);
    line(g, [[20, -34], [34, -60]], 4, '#8a6444');
    for (const [x, y, r] of [[-32, -70, 14], [-18, -76, 11], [38, -66, 13]]) circ(g, x, y, r, '#5b9a4c', 2.2);
    lit(g, -w / 2, -40, w, 36, 10, '#94694a', 0.3);
    for (const y of [-30, -20, -12]) line(g, [[-w / 2 + 14, y], [w / 2 - 34, y + 2]], 2, 'rgba(60,38,28,.45)');
    circ(g, w / 2 - 12, -22, 17, '#d9b483', 2.5);
    circ(g, w / 2 - 12, -22, 10, '#c79b68', 1.5);
    circ(g, w / 2 - 12, -22, 4, '#a87c4d', 0);
  },
  /* un bloc de gheață */
  winter(w) {
    poly(g, [[-w / 2, -4], [-w / 2 + 6, -52], [-20, -78], [24, -66], [w / 2 - 6, -44], [w / 2, -4]], '#a9dcf0', 3);
    poly(g, [[-20, -78], [24, -66], [4, -4], [-34, -4]], '#c8ecf8', 0);
    poly(g, [[24, -66], [w / 2 - 6, -44], [w / 2, -4], [4, -4]], '#83c2de', 0);
    line(g, [[-w / 2 + 14, -46], [-26, -68]], 3.5, 'rgba(255,255,255,.9)');
    line(g, [[-10, -50], [-18, -22]], 2.5, 'rgba(255,255,255,.7)');
    poly(g, [[-w / 2 - 6, -2], [-w / 2 + 14, -13], [0, -8], [w / 2 - 16, -14], [w / 2 + 6, -2]], '#ffffff', 2);
  },
  /* o barcă răsturnată de valuri */
  coast(w) {
    poly(g, [[-w / 2 - 4, -44], [w / 2 + 8, -50], [w / 2 - 14, -8], [-w / 2 + 16, -8]], '#e8573f', 3);
    poly(g, [[-w / 2 + 1, -34], [w / 2 + 2, -39], [w / 2 - 2, -30], [-w / 2 + 6, -26]], '#fff4e2', 0);
    line(g, [[-w / 2 - 6, -45], [w / 2 + 10, -51]], 7, INK);
    line(g, [[-w / 2 - 6, -45], [w / 2 + 10, -51]], 4, '#c08a55');
    lit(g, -14, -76, 36, 28, 4, '#f7f2e6', 0.3);
    rr(g, -8, -71, 14, 12, 2, '#8fd0e0', 2);
    line(g, [[-30, -46], [-64, -14]], 6, INK);
    line(g, [[-30, -46], [-64, -14]], 3, '#d9a466');
  },
};
function drawBlockage(q, x, y) {
  if (q.done) return;
  const u = q.up;
  if (!u) {
    g.fillStyle = 'rgba(20,14,28,.28)';
    g.beginPath();
    g.ellipse(x, y + 10, q.w * 0.62, 8, 0, 0, 7);
    g.fill();
  }
  g.save();
  g.translate(x + (u ? u.x : 0), y + 12 - (u ? u.y : 0));
  if (u) {
    g.translate(0, -34);
    g.rotate(u.a);
    g.scale(u.s, u.s);
    g.translate(0, 34);
  }
  BLOCKS[q.look](q.w);
  g.restore();
}
/* în sistemul camionului: marfa din cârlig sau cârligul care caută obstacolul, și locul unde trebuie apăsat */
function drawYard() {
  const y = yard;
  if (!y) return;
  const on = y.phase === 'swing',
    beat = 0.5 + 0.5 * Math.sin(T * 9);
  if (y.kind === 'block') {
    const top = -YARD.hookHigh - 96,
      ok = on && Math.abs(y.x - y.mid) < YARD.grab + tier('crane') * 3;
    lit(g, BED1 + 7, top, 14, -96 - top, 3, '#ffc93c', 0.45);
    yardBoom(BED1 + 14, y.mid + 40, top);
    yardHook(y.mid + (y.x - y.mid) * 0.35, top + 10, y.x, y.y);
    if (on) {
      g.setLineDash([6, 8]);
      line(g, [[y.x, y.y + 12], [y.x, -8]], 2.5, ok ? 'rgba(70,200,110,.95)' : 'rgba(255,255,255,.8)');
      g.setLineDash([]);
    }
    if (on || y.phase === 'come') yardMark(y.mid, 62 - 98, YARD.grab + tier('crane') * 3, ok, beat);
    return;
  }
  if (y.phase === 'fall') return;
  const h = halfTall(y.def),
    /* pe drum, brațul e cel al turnului; doar peste o grămadă foarte înaltă urcă mai sus */
    tower = 62 - YARD.tower,
    top = y.kind === 'pick' ? Math.min(tower, y.hang - h - 70) : y.hang - h - 110,
    ok = on && Math.abs(y.x - y.spot.x) < YARD.exactAt;
  if (y.kind === 'rescue') {
    lit(g, BED1 + 7, top, 14, -96 - top, 3, '#ffc93c', 0.45);
    yardBoom(BED1 + 14, BED0 + 10, top);
  } else if (top < tower) {
    lit(g, y.q.x - X + 111, top, 14, tower - top, 3, '#ffc93c', 0.45);
    yardBoom(y.q.x - X + 118, BED0 - 50, top);
  }
  yardHook(y.mid + (y.x - y.mid) * 0.55, top + 10, y.x, y.y - h);
  g.save();
  g.translate(y.x, y.y);
  g.rotate((y.kind === 'rescue' ? y.spot.a : 0) - (Math.cos(y.a) * y.wide) / 900);
  paintItem(g, y.def, y.o || { extra: !L.endless });
  g.restore();
  yardMark(y.spot.x, y.spot.y + y.spot.half, YARD.exactAt + 6, ok, beat);
  /* linia punctată: unde ar cădea acum */
  g.setLineDash([6, 8]);
  line(g, [[y.x, y.y + h + 6], [y.x, y.spot.y + y.spot.half - 4]], 2.5, ok ? 'rgba(70,200,110,.95)' : 'rgba(255,255,255,.7)');
  g.setLineDash([]);
}
/* ținta: două săgeți care se fac verzi când e momentul */
function yardMark(x, y, half, ok, beat) {
  const c = ok ? '#46c86e' : '#ffc93c',
    r = half + 6 + beat * 4;
  for (const s of [-1, 1]) poly(g, [[x + s * r, y - 8], [x + s * (r + 24), y - 23], [x + s * (r + 24), y + 7]], c, 3);
  g.globalAlpha = ok ? 0.75 : 0.4;
  box(g, x - half, y - 3, half * 2, 5, c);
  g.globalAlpha = 1;
}
PICTO.pick = (c) => {
  line(c, [[0, -14], [0, -2]], 4, INK);
  c.beginPath();
  c.arc(0, 5, 7, -1.5, 2.7);
  c.stroke();
};
PICTO.block = (c) => {
  poly(c, [[-15, 13], [-12, 0], [-2, -8], [10, -3], [15, 13]], INK, 0);
};
