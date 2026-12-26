/*
  driver.js: șoferul din cabină. Ținutele lui se aleg în garaj (config.js, la style.driver).
  Ochelarii îi stau pe nas cât e totul bine; când se sperie, îi cad și i se văd ochii.
  (0, 0) = mijlocul capului. Privește spre dreapta.
*/
const SKIN = { base: '#d99a6c', dark: '#a96845', light: '#f2bd8d' };
const OUTFITS = {
  road: { jacket: '#26262f', trim: '#c9402f', shirt: '#d8d4cc', hair: '#2b1d18' },
  rocker: { jacket: '#1b1b22', trim: '#b9bec8', shirt: '#7c1f24', hair: '#5b2a17' },
  cowboy: { jacket: '#5a3a24', trim: '#d9a441', shirt: '#3d5a73', hair: '#8a5a2c' },
  pilot: { jacket: '#5d3b26', trim: '#e8dcc2', shirt: '#4c5a3c', hair: '#241a18' },
  racer: { jacket: '#b3261e', trim: '#f3f3f3', shirt: '#17171d', hair: '#241a18' },
  boss: { jacket: '#23263a', trim: '#e2b53e', shirt: '#f1f1f1', hair: '#15131a' },
};
const curve = (c, fill, start, ...segs) => {
  c.beginPath();
  c.moveTo(...start);
  for (const s of segs) s.length > 4 ? c.bezierCurveTo(...s) : s.length > 2 ? c.quadraticCurveTo(...s) : c.lineTo(...s);
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
};
const outline = (c, w = 1.1, color = '#120d14') => {
  c.lineWidth = w;
  c.strokeStyle = color;
  c.stroke();
};

/* capul, cu tot ce are pe el. mood = 'calm', 'scared' sau 'happy'. slip = cât i-au alunecat ochelarii (0-1). hop = cât sare pălăria */
function drawHead(c, kind, mood, slip, hop) {
  const o = OUTFITS[kind],
    scared = mood === 'scared';
  /* gâtul */
  curve(c, SKIN.dark, [-8, 4], [-9, 17], [6, 17], [5, 6]);
  /* părul de la ceafă */
  curve(c, o.hair, [-13, -8], [-15, 2, -10, 9], [-4, 8], [-2, -10]);
  if (kind === 'rocker') curve(c, o.hair, [-12, -4], [-19, 8, -14, 20], [-10, 15], [-7, 20], [-3, 8]);
  /* fața: frunte, nas, bărbie pătrată */
  curve(c, SKIN.base, [-9, -12], [-2, -16, 8, -13], [11, -7], [11.4, -3], [15.2, 1.8, 14.6, 3.2], [11.6, 4], [12, 7], [12.2, 12, 8.4, 13.6], [1, 14, -5.6, 8.6], [-11, 2, -9, -12]);
  outline(c, 1.1, '#4a2a20');
  c.save();
  c.clip();
  /* umbra din spate și sub pomeți, lumina de pe frunte */
  curve(c, 'rgba(120,58,38,.45)', [-14, -14], [-5, -14], [-3, 0, 1, 14], [-14, 14]);
  curve(c, SKIN.light, [6, -13], [11, -7], [11.4, -3], [7, -5]);
  /* barba: scurtă, pe tot maxilarul */
  if (kind !== 'boss') {
    curve(c, mix(o.hair, SKIN.dark, kind === 'road' || kind === 'racer' ? 0.35 : 0.1), [-9, -1], [-4, 3, -1, 4.6], [5, 6.6, 9, 4.6], [13, 5], [14, 15], [-10, 15]);
    curve(c, SKIN.base, [5.5, 6.6], [8, 5.6, 11.4, 6.6], [11.4, 9], [8, 10, 5.5, 8.6]);
  }
  c.restore();
  /* urechea */
  c.beginPath();
  c.ellipse(-6, 0.5, 2.9, 3.9, 0.15, 0, 7);
  c.fillStyle = SKIN.base;
  c.fill();
  outline(c, 1, '#4a2a20');
  line(c, [[-6.6, -1], [-5, 0.8], [-6.2, 2]], 0.9, SKIN.dark);
  if (kind === 'rocker') circ(c, -6, 4.8, 1.3, '#e9edf2', 0.8);
  /* gura */
  c.lineCap = 'round';
  if (scared) {
    curve(c, '#3a1214', [6, 7], [9, 4.8, 12, 7], [12, 11.4, 9, 11.8], [6, 11, 6, 7]);
    box(c, 7.2, 6.2, 4, 1.5, '#f4efe6');
  } else if (mood === 'happy') {
    curve(c, '#f7f3ea', [4, 5.6], [8, 8, 12, 5], [10.4, 10.4, 6.6, 10], [4.6, 8.6, 4, 5.6]);
    outline(c, 0.9, '#4a2018');
  } else {
    line(c, [[6, 8.2], [9, 8.3], [11.6, 7.2]], 1.3, '#5b2a20');
    /* o scobitoare în colțul gurii */
    if (kind === 'cowboy' || kind === 'road') line(c, [[11, 7.6], [17.5, 5.6]], 0.9, '#ecd9a8');
  }
  /* ochii se văd când îi cad ochelarii */
  if (slip > 0.25 || kind === 'racer') {
    for (const q of [3.8, 9.6]) {
      c.beginPath();
      c.ellipse(q, -3, 2.3, scared ? 2.8 : 1.6, 0, 0, 7);
      c.fillStyle = '#fbf8f2';
      c.fill();
      outline(c, 0.8, '#4a2a20');
      circ(c, q + 0.8, -2.9, scared ? 0.9 : 1.1, '#1d1418', 0);
    }
    /* sprâncenele */
    const up = scared ? -3 : 0;
    line(c, [[1.4, -6 + up * 0.4], [6, -6.6 + up]], 1.7, o.hair);
    line(c, [[8, -6.6 + up], [12, -6 + up * 0.4]], 1.7, o.hair);
  } else {
    line(c, [[1.2, -7.4], [6.2, -6.8]], 1.6, o.hair);
    line(c, [[8, -6.8], [12, -7.6]], 1.6, o.hair);
  }
  /* ochelarii */
  if (kind !== 'racer') {
    const gold = kind === 'pilot' || kind === 'boss' ? '#d9ad45' : '#17151c';
    c.save();
    c.translate(slip * 1.4, slip * 5.4);
    c.rotate(slip * 0.16);
    line(c, [[-6, -2], [1.4, -4.6]], 1.3, gold);
    for (const q of [1.2, 7.9]) {
      curve(c, '#0e1118', [q, -5], [q + 5.6, -5.2], [q + 5.6, -0.6, q + 3, 0.2], [q + 0.4, -0.2, q, -5]);
      outline(c, 0.9, gold);
      line(c, [[q + 1.1, -3.9], [q + 2.6, -3.9], [q + 1.4, -2]], 0.9, 'rgba(150,205,235,.9)');
    }
    line(c, [[6.4, -4.7], [8.2, -4.7]], 1.2, gold);
    c.restore();
  }
  /* ce poartă pe cap: sare la hopuri */
  c.translate(0, -hop);
  if (kind === 'road') {
    /* șapcă neagră, trasă pe ochi */
    curve(c, '#1d1e26', [-13, -6], [-14, -20, 0, -20.5], [11, -20.5, 12, -9], [0, -11, -13, -6]);
    outline(c);
    curve(c, '#33343f', [-9, -14], [-6, -19, 1, -19], [-3, -17, -6, -11.6]);
    curve(c, '#121219', [9, -11.6], [18, -11.4, 21, -7.4], [14, -8.8, 7, -8.6]);
    outline(c, 0.9);
    curve(c, o.trim, [1.6, -17], [8, -17], [8.4, -12.2], [1.8, -12.2]);
    line(c, [[3.2, -13.4], [5, -15.8], [6.8, -13.4]], 1, '#fff');
  } else if (kind === 'rocker') {
    curve(c, '#9c2424', [-13, -5.6], [-14, -18, 0, -18.4], [11, -18, 12, -7.6], [0, -10.6, -13, -5.6]);
    outline(c);
    for (const [x, y] of [[-8, -10], [-3, -14], [3, -12.6], [8, -11.4], [2, -16.4], [-8, -14.6]]) circ(c, x, y, 0.9, '#f3e6d6', 0);
    curve(c, '#7f1b1b', [-12, -7], [-21, -7, -23, -1], [-17, -3], [-19, 4], [-11, -3]);
    outline(c, 0.9);
  } else if (kind === 'cowboy') {
    curve(c, '#6d4527', [-10, -10], [-10, -25, -4, -24], [1, -21, 5, -24.4], [11, -24, 11, -10.6]);
    outline(c);
    curve(c, '#33211a', [-10, -10], [-10, -13.4], [11, -14], [11, -10.4]);
    curve(c, '#83552f', [-21, -14], [-10, -5, 2, -8.6], [14, -11, 21, -15.6], [18, -8, 8, -7.6], [-14, -3, -21, -14]);
    outline(c);
  } else if (kind === 'pilot') {
    curve(c, '#6a432a', [-13, 6], [-15, -19, 0, -19.4], [12, -19, 12, -8.6], [2, -10, -3, -7], [-4, 2, -8, 9]);
    outline(c);
    curve(c, '#e8dcc2', [-13.6, 6], [-9, 10, -5, 5], [-4, 8], [-10, 13, -14, 9]);
    line(c, [[-13, -12], [11, -13]], 2, '#2a1a14');
    for (const q of [-0.4, 6.2]) {
      circ(c, q + 1, -14, 3.3, '#c9a24a', 1);
      circ(c, q + 1, -14, 2.2, '#4d7f92', 0);
      line(c, [[q, -15], [q + 1.4, -15.2]], 0.8, '#e9f7fb');
    }
  } else if (kind === 'racer') {
    c.beginPath();
    c.moveTo(-6, 13);
    c.bezierCurveTo(-24, 6, -19, -22, 0, -21.6);
    c.bezierCurveTo(12, -21.6, 15.4, -14, 15, -9);
    c.lineTo(1, -8.6);
    c.bezierCurveTo(-3, -5, -3, 4, 0, 6.4);
    c.lineTo(14, 8.2);
    c.quadraticCurveTo(14, 14.6, 8, 15.4);
    c.closePath();
    c.fillStyle = '#d5281f';
    c.fill();
    outline(c);
    curve(c, '#fff', [-15, -10], [-9, -19, 1, -20.6], [5, -20], [-6, -16, -11, -7]);
    curve(c, 'rgba(20,24,34,.35)', [1, -8.4], [15, -9], [14.4, -6], [1, -5]);
  } else if (kind === 'boss') {
    /* păr dat pe spate */
    curve(c, o.hair, [-13, 0], [-17, -17, -3, -19], [8, -20.6, 12.4, -11], [4, -13, -3, -10], [-7, -7, -8, -2]);
    outline(c);
    for (const y of [-17, -14.6, -12.2]) line(c, [[7, y + 1], [-2, y], [-10, y + 5]], 0.8, 'rgba(190,200,235,.4)');
  }
  c.lineCap = 'butt';
}

/* privește drumul, se sperie, rânjește, se uită în spate la marșarier, moțăie la drumul lung */
function driver() {
  const back = (dirn < 0 && mode === 'drive') || face.back > 0,
    asleep = nap.asleep && mode === 'drive',
    kind = lookNow().driver,
    o = OUTFITS[kind],
    hop = face.jump * 5,
    bob = Math.max(-3.4, Math.min(3.4, W * 5 + heave * 0.22)) + Math.sin(T * 9) * (mode === 'drive' ? 0.35 : 0.12),
    [seatX, seatY] = RIG_ART[rigId].seat,
    x = CAB + 46,
    y = -72 + bob - hop * 0.8,
    wheelTurn = Math.max(-0.3, Math.min(0.3, lean * 5)) + (mode === 'drive' ? Math.sin(T * 3.1) * 0.05 : 0);
  face.slip = (face.slip || 0) + ((face.mood === 'scared' ? 1 : 0) - (face.slip || 0)) * 0.16;
  g.save();
  g.translate(seatX, seatY);
  /* scaunul cu tetieră */
  rr(g, CAB + 24, -88, 12, 17, 4, '#2c2a33', 2);
  rr(g, CAB + 21, -73, 15, 34, 5, '#3a3742', 2);
  /* trunchiul în geacă */
  curve(g, o.jacket, [x - 20, -40], [x - 21, -56 + bob * 0.4, x - 9, -60 + bob * 0.5], [x + 5, -61 + bob * 0.5], [x + 16, -57 + bob * 0.4, x + 17, -40]);
  outline(g, 1.2);
  curve(g, o.shirt, [x + 1, -60 + bob * 0.5], [x + 10, -57 + bob * 0.5], [x + 8, -40], [x + 5, -40]);
  curve(g, mix(o.jacket, '#ffffff', 0.16), [x - 4, -62 + bob * 0.5], [x + 3, -60 + bob * 0.5], [x + 6, -46], [x - 2, -54]);
  if (kind === 'racer' || kind === 'boss') line(g, [[x - 14, -56], [x - 8, -40]], 2.4, o.trim);
  if (kind === 'boss') line(g, [[x + 2, -58], [x + 6, -52], [x + 10, -57]], 1.6, '#f0c64e');
  /* volanul și brațul, cu mănușă */
  g.save();
  g.translate(CAB + 67, -57);
  g.rotate(0.32 + wheelTurn);
  g.beginPath();
  g.ellipse(0, 0, 3.4, 11.5, 0, 0, 7);
  g.lineWidth = 3;
  g.strokeStyle = '#15131a';
  g.stroke();
  g.restore();
  g.lineCap = g.lineJoin = 'round';
  const grip = [CAB + 64 - wheelTurn * 9, -62 + wheelTurn * 14];
  line(g, [[x - 9, -53 + bob * 0.4], [x + 3, -45], grip], 9, '#0f0d13');
  line(g, [[x - 9, -53 + bob * 0.4], [x + 3, -45], grip], 7, mix(o.jacket, '#ffffff', 0.08));
  line(g, [[x - 9, -55 + bob * 0.4], [x + 2, -47.4]], 1.6, 'rgba(255,255,255,.22)');
  circ(g, ...grip, 4.2, '#4a3020', 1.6);
  g.lineJoin = 'miter';
  g.lineCap = 'butt';
  g.save();
  g.translate(x, y + (asleep ? 5 : 0));
  if (back) g.scale(-1, 1);
  g.rotate(asleep ? 0.42 : lean * -1.6 + Math.max(-0.08, Math.min(0.08, W * 0.14)));
  g.scale(1.06, 1.06);
  drawHead(g, kind, face.mood, asleep ? 0 : face.slip, hop * 0.7);
  g.restore();
  g.restore();
}
