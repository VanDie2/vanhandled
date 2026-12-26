/*
  cargoart.js: desenele mărfii din zone: noaptea, pădurea, iarna, litoralul. Datele lor sunt în items.js.
  Ca în art.js: c = pânza, w și h = mărimea, o = obiectul (o.wear = lovit, o.broken = spart). Mijlocul e în (0, 0).
*/
/* scoarță: un trunchi culcat, cu inelele la un capăt */
function timber(c, w, h, bark, inside, seed = 1) {
  const x = -w / 2,
    y = -h / 2;
  rr(c, x, y, w, h, h * 0.38, bark, 0);
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, h * 0.38);
  c.clip();
  box(c, x, y, w, h * 0.22, 'rgba(255,235,200,.28)');
  box(c, x, y + h * 0.72, w, h * 0.3, 'rgba(43,24,20,.3)');
  c.lineWidth = 1.8;
  c.strokeStyle = 'rgba(50,28,20,.55)';
  c.beginPath();
  for (let i = 0; i < w / 17; i++) {
    const a = x + 8 + i * 17 + rnd(i + seed) * 9,
      b = y + 5 + rnd(i + seed + 30) * (h - 11);
    c.moveTo(a, b);
    c.quadraticCurveTo(a + 7, b + 2, a + 13, b - 1);
  }
  c.stroke();
  c.restore();
  rr(c, x, y, w, h, h * 0.38, null);
  c.beginPath();
  c.ellipse(w / 2 - h * 0.24, 0, h * 0.24, h / 2 - 1, 0, 0, 7);
  c.fillStyle = inside;
  c.fill();
  c.lineWidth = 2.4;
  c.strokeStyle = INK;
  c.stroke();
  c.lineWidth = 1.2;
  c.strokeStyle = 'rgba(130,80,40,.7)';
  for (const q of [0.66, 0.34]) {
    c.beginPath();
    c.ellipse(w / 2 - h * 0.24, 0, h * 0.24 * q, (h / 2 - 1) * q, 0, 0, 7);
    c.stroke();
  }
}
/* fața unui personaj sculptat, pentru totem */
function carved(c, y, h, color, mood) {
  lit(c, -27, y, 54, h, 7, color, 0.3);
  for (const s of [-1, 1]) {
    circ(c, s * 11, y + h * 0.36, 6.5, '#fff3df', 2);
    circ(c, s * 11 + 1, y + h * 0.36 + 1, 2.6, INK, 0);
    line(c, [[s * 18, y + h * 0.13], [s * 5, y + h * (mood ? 0.22 : 0.1)]], 3, INK);
  }
}
Object.assign(ART, {
  /* ---------- noaptea ---------- */
  speaker(c, w, h, o) {
    lit(c, -w / 2, -h / 2, w, h, 5, '#3a3350', 0.2);
    const beat = 1 + (calm() ? 0 : Math.max(0, Math.sin(T * 9)) * 0.06);
    for (const [y, r] of [[-22, 12], [14, 19]]) {
      circ(c, 0, y, r, '#5a5275', 2.5);
      circ(c, 0, y, r * 0.72 * beat, '#2a2440', 2);
      circ(c, 0, y, r * 0.28 * beat, '#ff5fb8', 1.5);
      c.beginPath();
      c.arc(0, y, r * 0.86, 3.5, 4.7);
      c.lineWidth = 2;
      c.strokeStyle = 'rgba(255,255,255,.5)';
      c.stroke();
    }
    for (const x of [-1, 1]) for (const y of [-1, 1]) circ(c, x * (w / 2 - 5), y * (h / 2 - 5), 1.8, '#a8a2c0', 0);
    if (o.wear) line(c, [[-12, 26], [-2, 14], [4, 20], [12, 4]], 2, '#ffd34f');
  },
  arcade(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    poly(c, [[x, y + 4], [w / 2 - 10, y], [w / 2 - 2, y + 20], [w / 2 - 12, y + 26], [w / 2 - 12, y + 52], [w / 2, y + 62], [w / 2, h / 2], [x, h / 2]], '#5a35c9');
    poly(c, [[x + 2, y + 6], [x + 9, y + 5], [x + 9, h / 2 - 2], [x + 2, h / 2 - 2]], 'rgba(255,255,255,.3)', 0);
    rr(c, x + 6, y + 5, w - 18, 13, 3, o.broken ? '#7a7488' : '#ffd34f', 2);
    /* ecranul: o navă mică trage în stele */
    rr(c, x + 7, y + 24, w - 25, 30, 3, o.broken ? '#2a2440' : '#14204d', 2.5);
    if (o.broken) cracks(c, -6, y + 38, 18, 8, '#cfd8ff');
    else {
      const t = calm() ? 1 : T;
      for (let i = 0; i < 5; i++) box(c, x + 11 + i * 6, y + 28 + ((t * 9 + i * 7) % 20), 2.4, 2.4, ['#7ff0ff', '#ff8ad0', '#fff36b'][i % 3]);
      poly(c, [[x + 18 + Math.sin(t * 2) * 7, y + 50], [x + 22 + Math.sin(t * 2) * 7, y + 43], [x + 26 + Math.sin(t * 2) * 7, y + 50]], '#5dffb0', 0);
    }
    poly(c, [[x + 6, y + 58], [w / 2 - 6, y + 62], [w / 2 - 4, y + 68], [x + 6, y + 66]], '#2a2440', 1.5);
    line(c, [[x + 14, y + 61], [x + 12, y + 52]], 2.4, INK);
    circ(c, x + 12, y + 51, 3.6, '#ff5a6e', 1.6);
    for (const [q, color] of [[4, '#7ff0ff'], [12, '#fff36b']]) circ(c, q, y + 63, 2.6, color, 1.2);
    for (let i = 0; i < 3; i++) poly(c, [[x + 8 + i * 13, h / 2 - 4], [x + 14 + i * 13, y + 74], [x + 20 + i * 13, h / 2 - 4]], ['#ff5fb8', '#7ff0ff', '#ffd34f'][i], 0);
  },
  neon(c, w, h, o) {
    lit(c, -w / 2, -h / 2, w, h, 7, '#2a2440', 0.18);
    const on = !o.broken && (calm() || Math.sin(T * 3) > -0.92),
      pink = on ? '#ff6cc4' : '#6d5a72',
      blue = on ? '#6ff4ff' : '#56636f';
    for (const k of on ? [[8, 0.28], [2.8, 1]] : [[2.8, 1]]) {
      c.globalAlpha = k[1];
      c.lineWidth = k[0];
      c.lineCap = c.lineJoin = 'round';
      c.strokeStyle = pink;
      c.beginPath();
      /* o notă și un fulger */
      c.moveTo(-36, 8);
      c.lineTo(-36, -10);
      c.lineTo(-22, -13);
      c.lineTo(-22, 5);
      c.moveTo(-36, 9);
      c.arc(-40, 9, 4, 0, 6.3);
      c.moveTo(-22, 6);
      c.arc(-26, 6, 4, 0, 6.3);
      c.stroke();
      c.strokeStyle = blue;
      c.beginPath();
      c.arc(4, 0, 11, 0, 6.3);
      c.moveTo(36, -12);
      c.lineTo(27, 1);
      c.lineTo(37, 1);
      c.lineTo(29, 13);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.lineCap = 'butt';
    if (o.wear) cracks(c, 18, 4, 12, 6, '#cfd8ff');
  },
  disco(c, r, _, o) {
    circ(c, 0, 0, r, '#b9c4e6', 0);
    c.save();
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.clip();
    const tones = ['#ffffff', '#9fb0df', '#ff9ede', '#8ff1ff', '#d9e0f5', '#7f8fc4', '#ffe28a'];
    for (let y = -3; y < 3; y++) for (let x = -3; x < 3; x++) box(c, x * 9 + 0.8, y * 9 + 0.8, 7.6, 7.6, tones[Math.floor(rnd(x * 7 + y * 13 + 60 + (calm() ? 0 : Math.floor(T * 3))) * 7)]);
    c.fillStyle = 'rgba(43,34,71,.25)';
    c.beginPath();
    c.arc(9, 10, r * 1.02, 0, 7);
    c.arc(-3, -4, r * 1.05, 0, 7, true);
    c.fill('evenodd');
    if (o.broken) cracks(c, 4, -2, r * 1.2, 9, INK);
    else if (o.wear) cracks(c, 8, -6, 14, 6, INK);
    c.restore();
    circ(c, 0, 0, r, null, 3);
  },
  /* ---------- pădurea ---------- */
  log(c, w, h, o) {
    timber(c, w, h, '#8a5a3a', '#e8bf86', 3);
    /* un ciot de creangă și mușchi */
    rr(c, -52, -h / 2 - 5, 13, 9, 3, '#7a4c30', 2);
    c.fillStyle = '#7fae4a';
    for (const [x, q] of [[10, 11], [24, 8], [-88, 9]]) {
      c.beginPath();
      c.ellipse(x, -h / 2 + 3, q, 3.6, 0, 0, 7);
      c.fill();
    }
    if (o.wear) line(c, [[-20, -h / 2 + 2], [-14, 0], [-24, 6], [-18, h / 2 - 3]], 2.4, INK);
  },
  trunk(c, r, _, o) {
    circ(c, 0, 0, r, '#7d5135', 3);
    circ(c, 0, 0, r * 0.82, '#ecc68e', 0);
    c.strokeStyle = 'rgba(140,86,42,.75)';
    c.lineWidth = 1.4;
    for (const q of [0.66, 0.48, 0.3]) {
      c.beginPath();
      c.ellipse(1, 0, r * q, r * q * 0.94, 0.4, 0, 7);
      c.stroke();
    }
    circ(c, 1, 0, 2, '#9a6336', 0);
    line(c, [[r * 0.2, -r * 0.1], [r * 0.78, -r * 0.34]], 1.8, 'rgba(100,58,30,.8)');
    line(c, [[-r * 0.2, r * 0.2], [-r * 0.6, r * 0.55]], 1.6, 'rgba(100,58,30,.8)');
    if (o.wear) line(c, [[0, 0], [-r * 0.3, -r * 0.8]], 2.6, INK);
  },
  planks(c, w, h, o) {
    for (let i = 0; i < 3; i++) {
      const y = -h / 2 + (i * h) / 3,
        out = [0, 3, -2][i];
      rr(c, -w / 2 + 2 + out, y, w - 4, h / 3, 1.5, ['#f0c98f', '#e3b373', '#d9a463'][i], 2.2);
      line(c, [[-w / 2 + 12, y + 4], [w / 2 - 30, y + 4.6]], 1, 'rgba(130,80,40,.55)');
      circ(c, -20 + i * 33, y + 4.4, 1.8, 'rgba(120,70,34,.7)', 0);
    }
    /* benzile care le țin legate */
    for (const x of [-w * 0.3, w * 0.3]) rr(c, x - 4, -h / 2 - 1.5, 8, h + 3, 2, '#3f9c8f', 2);
    if (o.wear) poly(c, [[w / 2 - 16, -h / 2], [w / 2 - 5, -h / 2 - 5], [w / 2 - 8, -h / 2 + 5]], '#f6dcae', 1.6);
  },
  stump(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    c.beginPath();
    c.moveTo(x + 8, y + 6);
    c.quadraticCurveTo(x + 9, h / 2 - 12, x, h / 2);
    c.lineTo(x + 17, h / 2 - 5);
    c.lineTo(x + 28, h / 2);
    c.lineTo(x + 39, h / 2 - 5);
    c.lineTo(w / 2, h / 2);
    c.quadraticCurveTo(w / 2 - 9, h / 2 - 12, w / 2 - 8, y + 6);
    c.closePath();
    c.fillStyle = '#80543a';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.lineJoin = 'round';
    c.stroke();
    for (const q of [-12, 0, 11]) line(c, [[q, y + 13], [q - 2, h / 2 - 9]], 1.8, 'rgba(50,28,20,.5)');
    c.beginPath();
    c.ellipse(0, y + 7, w / 2 - 8, 7, 0, 0, 7);
    c.fillStyle = '#ecc68e';
    c.fill();
    c.stroke();
    c.lineWidth = 1.3;
    c.strokeStyle = 'rgba(140,86,42,.75)';
    for (const q of [0.62, 0.3]) {
      c.beginPath();
      c.ellipse(0, y + 7, (w / 2 - 8) * q, 7 * q, 0, 0, 7);
      c.stroke();
    }
    /* două ciuperci pe coajă */
    for (const [q, v, k] of [[15, 8, 1], [20, 13, 0.7]]) {
      box(c, q - 1.5, v, 3, 6 * k, '#fff3df');
      c.beginPath();
      c.arc(q, v + 1, 5.5 * k, Math.PI, 0);
      c.fillStyle = '#e4583f';
      c.fill();
      c.lineWidth = 1.4;
      c.strokeStyle = INK;
      c.stroke();
    }
    if (o.wear) line(c, [[-14, y + 12], [-8, 4], [-15, 10], [-10, h / 2 - 7]], 2.4, INK);
  },
  beehive(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    for (const q of [x + 6, w / 2 - 13]) box(c, q, h / 2 - 8, 7, 8, '#7a5138');
    lit(c, x + 4, y + 29, w - 8, 22, 3, '#ffd873', 0.4);
    lit(c, x + 4, y + 9, w - 8, 21, 3, '#fff0c4', 0.4);
    lit(c, x, y, w, 11, 3, '#4fa89c', 0.35);
    rr(c, -9, y + 42, 18, 4, 2, INK, 0);
    for (const q of [y + 17, y + 37]) rr(c, -7, q, 14, 3.4, 1.7, 'rgba(110,66,32,.55)', 0);
    if (o.broken) {
      cracks(c, 4, 2, 24, 8, INK);
      c.fillStyle = '#f0a020';
      for (const q of [-12, -3, 8]) c.fillRect(q, 9, 4, 10 + ((q + 13) % 7));
    } else if (o.wear) line(c, [[8, y + 12], [14, y + 20], [9, y + 27]], 2, INK);
    /* albinele: câteva, sau un roi supărat dacă s-a spart */
    for (let i = 0; i < (o.broken ? 7 : 3); i++) {
      const t = (calm() ? 0 : T) * (o.broken ? 5 : 2.2) + i * 2.1,
        a = Math.cos(t) * (24 + i * 4),
        b = -14 + Math.sin(t * 1.4) * (16 + i * 3);
      c.fillStyle = 'rgba(255,255,255,.85)';
      c.beginPath();
      c.ellipse(a, b - 3, 2.2, 3, 0, 0, 7);
      c.fill();
      circ(c, a, b, 2.8, '#ffc93c', 1.2);
      box(c, a - 0.6, b - 2.6, 1.6, 5.2, INK);
    }
  },
  canoe(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 16, y + 11, 0, y + 11);
    c.quadraticCurveTo(w / 2 - 16, y + 11, w / 2, y);
    c.quadraticCurveTo(w / 2 - 8, h / 2, w / 2 - 44, h / 2);
    c.lineTo(x + 44, h / 2);
    c.quadraticCurveTo(x + 8, h / 2, x, y);
    c.closePath();
    c.fillStyle = grad('canoe', 0, y, 0, h / 2, '#e07b39', '#a84a24');
    c.fill();
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.strokeStyle = INK;
    c.stroke();
    line(c, [[x + 16, y + 17], [w / 2 - 16, y + 17]], 3, '#fff3df');
    for (let i = 0; i < 5; i++) poly(c, [[-48 + i * 22, y + 21], [-37 + i * 22, y + 21], [-42 + i * 22, y + 29]], '#ffd873', 0);
    for (const q of [-34, 26]) rr(c, q, y + 6, 13, 6, 2, '#d9a463', 2);
    line(c, [[-60, y + 3], [44, y + 9]], 4.5, INK);
    line(c, [[-60, y + 3], [44, y + 9]], 2, '#f0c98f');
    if (o.wear) line(c, [[50, y + 14], [56, y + 22], [48, y + 28]], 2.4, INK);
  },
  totem(c, w, h, o) {
    /* trei capete unul peste altul: ursul, vulpea și bufnița. Capul de sus se leagănă */
    const lean = (o.lean || 0) * 0.16,
      y = -h / 2;
    carved(c, h / 2 - 42, 42, '#9a5f3c', 1);
    circ(c, 0, h / 2 - 14, 6, '#5f3a28', 2);
    c.save();
    c.rotate(lean * 0.5);
    carved(c, y + 40, 41, '#e07b39', 0);
    poly(c, [[-7, y + 66], [7, y + 66], [0, y + 74]], '#fff3df', 2);
    c.rotate(lean);
    for (const s of [-1, 1]) {
      poly(c, [[s * 14, y + 5], [s * 27, y - 1], [s * 26, y + 14]], '#3f9c8f', 2.4);
      /* aripile */
      poly(c, [[s * 25, y + 16], [s * 29, y + 30], [s * 25, y + 38]], '#ffd873', 2);
    }
    carved(c, y + 3, 38, '#4fa89c', 0);
    poly(c, [[-5, y + 21], [5, y + 21], [0, y + 31]], '#ffc93c', 2);
    c.restore();
    if (o.broken) cracks(c, 2, 0, 38, 9, INK);
    else if (o.wear) line(c, [[-16, 6], [-8, 14], [-15, 22]], 2.4, INK);
  },
  /* ---------- iarna ---------- */
  sled(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    c.lineCap = c.lineJoin = 'round';
    for (const [k, color] of [[7.5, INK], [3.4, '#c9ccd6']]) {
      c.lineWidth = k;
      c.strokeStyle = color;
      c.beginPath();
      c.moveTo(x + 7, h / 2 - 4);
      c.lineTo(w / 2 - 18, h / 2 - 4);
      c.quadraticCurveTo(w / 2 - 1, h / 2 - 5, w / 2 - 5, y + 8);
      c.stroke();
    }
    c.lineCap = 'butt';
    for (const q of [x + 20, 0, w / 2 - 34]) line(c, [[q, h / 2 - 6], [q, y + 11]], 5.5, INK), line(c, [[q, h / 2 - 6], [q, y + 11]], 2.4, '#d9a463');
    lit(c, x, y + 3, w - 12, 9, 4, '#e4483a', 0.45);
    lit(c, x + 4, y, w - 24, 6, 3, '#f7746a', 0.45);
    line(c, [[w / 2 - 7, y + 9], [w / 2 - 14, y + 1], [w / 2 - 26, y + 4]], 2, '#f0c98f');
    if (o.wear) line(c, [[-16, y + 2], [-10, y + 11]], 2.4, INK);
  },
  snowman(c, w, h, o) {
    const y = -h / 2;
    for (const [v, r] of [[h / 2 - 24, 24], [y + 33, 16]]) {
      circ(c, 0, v, r, '#f4fafd', 2.8);
      c.beginPath();
      c.arc(0, v, r - 2, 0.1, 1.9);
      c.arc(-r * 0.24, v - r * 0.2, r * 0.92, 1.7, 0.3, true);
      c.fillStyle = 'rgba(110,150,190,.3)';
      c.fill();
    }
    for (const s of [-1, 1]) line(c, [[s * 15, y + 44], [s * 25, y + 34]], 3, '#7a5444');
    c.save();
    if (o.broken) {
      /* capul i-a căzut la picioare. Zâmbește oricum */
      c.translate(13, h / 2 - y - 26);
      c.rotate(0.7);
    }
    circ(c, 0, y + 16, 12, '#ffffff', 2.8);
    for (const s of [-4, 4]) circ(c, s, y + 13, 1.7, INK, 0);
    poly(c, [[1, y + 16], [14, y + 18.5], [1, y + 20]], '#f0843c', 1.5);
    rr(c, -11, y + 3, 22, 3.6, 1.5, '#3b3347', 1.6);
    rr(c, -7.5, y - 1, 15, 6, 1.5, '#3b3347', 1.6);
    c.restore();
    rr(c, -13, y + 24, 26, 6, 3, '#3f9c8f', 2);
    rr(c, 5, y + 27, 6, 15, 2.5, '#3f9c8f', 2);
    for (const q of [y + 48, y + 58, y + 68]) circ(c, 0, q, 1.9, INK, 0);
    if (o.wear && !o.broken) cracks(c, -8, h / 2 - 20, 12, 6, '#8fb2cc');
  },
  fishBox(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    /* cozile ies din gheață */
    for (const [q, a, color] of [[-17, -0.3, '#7fb7d9'], [-2, 0.1, '#f2a07a'], [15, 0.35, '#7fb7d9']]) {
      c.save();
      c.translate(q, y + 9);
      c.rotate(a);
      poly(c, [[-3, 2], [-8, -12], [0, -7], [8, -12], [3, 2]], color, 2);
      c.restore();
    }
    for (let i = 0; i < 7; i++) circ(c, x + 7 + i * 8, y + 9, 5, i % 2 ? '#e4f5fc' : '#ffffff', 0);
    lit(c, x, y + 10, w, h - 10, 3, '#5fa9cf', 0.35);
    box(c, x + 2, y + 24, w - 4, 2.4, 'rgba(30,60,90,.4)');
    /* un pește pe etichetă */
    c.beginPath();
    c.ellipse(-2, y + 26, 11, 6, 0, 0, 7);
    c.fillStyle = '#fff';
    c.fill();
    poly(c, [[8, y + 26], [16, y + 20], [16, y + 32]], '#fff', 0);
    circ(c, -8, y + 24, 1.4, INK, 0);
    if (o.wear) line(c, [[x + 6, y + 14], [x + 12, y + 20], [x + 7, y + 25]], 2, INK);
  },
  /* ---------- litoralul ---------- */
  surfboard(c, w, h, o) {
    const x = -w / 2;
    c.beginPath();
    c.moveTo(x, 1);
    c.quadraticCurveTo(x + 30, -h / 2, 0, -h / 2);
    c.quadraticCurveTo(w / 2 - 26, -h / 2, w / 2, -h / 2 + 1);
    c.quadraticCurveTo(w / 2 - 22, h / 2 - 1, 0, h / 2 - 1);
    c.quadraticCurveTo(x + 26, h / 2 - 1, x, 1);
    c.closePath();
    c.fillStyle = grad('surf', x, 0, w / 2, 0, '#ffd23f', '#ff7a59', '#e8357f');
    c.fill();
    c.lineWidth = 2.8;
    c.strokeStyle = INK;
    c.stroke();
    line(c, [[x + 14, 0], [w / 2 - 14, -1]], 2, '#ffffff');
    poly(c, [[x + 16, 3], [x + 30, 4], [x + 20, h / 2 + 4]], '#3b3347', 1.5);
    if (o.wear) line(c, [[22, -h / 2], [27, 0], [22, h / 2 - 1]], 2.4, INK);
  },
  chest(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    /* aurul se vede pe sub capac */
    for (let i = 0; i < 8; i++) circ(c, x + 9 + i * 8, y + 21, 5, i % 2 ? '#ffd84a' : '#ffb52e', 1.5);
    c.beginPath();
    c.moveTo(x, y + 18);
    c.quadraticCurveTo(x, y, x + 16, y);
    c.lineTo(w / 2 - 16, y);
    c.quadraticCurveTo(w / 2, y, w / 2, y + 18);
    c.closePath();
    c.fillStyle = grad('lid', 0, y, 0, y + 18, '#b5713f', '#85492a');
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = INK;
    c.stroke();
    lit(c, x, y + 23, w, h - 23, 3, '#9a5a34', 0.25);
    for (const q of [x + 8, w / 2 - 16]) {
      box(c, q, y + 2, 8, 16, '#ffc93c');
      box(c, q, y + 25, 8, h - 27, '#ffc93c');
    }
    rr(c, -8, y + 15, 16, 17, 3, '#ffd84a', 2.4);
    circ(c, 0, y + 22, 2.6, INK, 0);
    box(c, -1.1, y + 22, 2.2, 6, INK);
    if (o.wear) line(c, [[14, y + 28], [20, y + 36], [13, y + 43]], 2.2, INK);
  },
  cooler(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    c.beginPath();
    c.moveTo(-15, y + 8);
    c.quadraticCurveTo(0, y - 6, 15, y + 8);
    c.lineWidth = 4;
    c.strokeStyle = '#e9eef1';
    c.stroke();
    lit(c, x + 2, y + 13, w - 4, h - 13, 5, '#2f9fd0', 0.35);
    lit(c, x, y + 4, w, 12, 5, '#ffffff', 0.4);
    poly(c, [[-9, y + 22], [9, y + 22], [0, y + 37]], '#ffffff', 0); // o felie de pepene pe etichetă
    poly(c, [[-6.5, y + 23.5], [6.5, y + 23.5], [0, y + 34]], '#ff6b7a', 0);
    for (const q of [-2.5, 2.5]) circ(c, q, y + 26, 1, INK, 0);
    if (o.wear) dent(c, 18, 9, 6);
  },
  /* pisica nu e marfă: stă pe cabină (vezi winter.js) */
});
for (const k in IT) IT[k].draw = ART[k];
const PUSS = { w: 46, h: 32, draw: ART.cat };
