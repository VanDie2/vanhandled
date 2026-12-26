/*
  map.js: harta din meniu: 5 zone, un drum și camionul care merge de la un nivel la altul.
  Pământul, casele și drumul se desenează o dată, pe bucăți; pe hartă se mișcă doar ce e viu.
  Butoanele nivelurilor sunt butoane adevărate din pagină (merg și cu Tab), puse peste desen.
*/

/* zonele hărții. from = primul nivel din zonă (de la 0). */
const ZONES = [
  { th: 'day', from: 0, land: ['#7f9f62', '#6d8f55'], sky: ['#4f8fb5', '#e8d2a6'] },
  { th: 'night', from: 6, land: ['#2f3f5a', '#27354d'], sky: ['#1b1e48', '#4a477c'] },
  { th: 'woods', from: 12, land: ['#4f7a47', '#426a3d'], sky: ['#5f9db0', '#cfdcb4'] },
  { th: 'winter', from: 18, land: ['#dfe9ef', '#c9d8e2'], sky: ['#7fabc8', '#e6eef2'] },
  { th: 'coast', from: 24, land: ['#dcc48e', '#cbb077'], sky: ['#4796be', '#f0cf9c'] },
];
/* unde începe și unde se termină o zonă, după numele ei */
const zoneNr = (th) => ZONES.findIndex((z) => z.th === th);
/* unde e fiecare nivel pe hartă, în unitățile hărții */
const STEP0 = 176;
const nodeX = (i) => 190 + i * STEP0;
const MAP_W = nodeX(LV.length - 1) + 230;
const roadY = (x) => 62 * Math.sin(x / 148) + 26 * Math.sin(x / 61 + 1); // 0 = mijlocul drumului
const zoneEnds = ZONES.map((z, k) => (ZONES[k + 1] ? nodeX(ZONES[k + 1].from) - STEP0 / 2 : MAP_W + 2000));
const zoneStart = (k) => (k ? zoneEnds[k - 1] : -2000);

/* x = unde e camionul, to = unde merge, open = nivelul care pornește când ajunge
   sel = nivelul ales, view = marginea din stânga a ecranului, drag = tragi harta cu mâna */
const map = { x: nodeX(0), to: nodeX(0), open: null, sel: 0, view: 0, viewTo: 0, v: 0, drag: null, left: false };
const mapScale = () => Math.max(0.72, Math.min(1.25, CH / 590));
const mapMid = () => CH * (CH <= 480 ? 0.56 : 0.57); // unde e mijlocul drumului pe ecran
const mapTop = () => mapMid() - 175 * mapScale(); // orizontul

/* ---------- desenul care nu se mișcă ---------- */
const CHUNK = 512; // cât de lată e o bucată, în pixeli de pagină
/* tot ce stă pe pământ, de la cel mai din spate la cel mai din față */
let decor = null;
function mapDecor() {
  const list = [];
  const S = mapScale(),
    low = (CH - mapMid()) / S + 40;
  for (let k = 0; k < ZONES.length; k++) {
    const z = ZONES[k];
    let n = k * 1000;
    for (let y = -158; y < low; y += 27)
      for (let x = (k ? zoneStart(k) : 0) + 22; x < Math.min(zoneEnds[k] - 18, MAP_W + 900); x += 46) {
        n++;
        const dx = x + rnd(n) * 30 - 12,
          dy = y + rnd(n + 0.5) * 18,
          away = dy - roadY(dx),
          kind = rnd(n + 0.25);
        /* drumul, butoanele și numele de sub ele rămân libere */
        const near = LV.some((_, i) => Math.abs(nodeX(i) - dx) < 76 && dy > roadY(nodeX(i)) - 40 && dy < roadY(nodeX(i)) + 190);
        const tall = z.th === 'day' || z.th === 'night' ? (kind < 0.34 ? 105 : 45) : 45;
        if (z.th === 'coast' && dy > 118 + Math.sin(dx / 70) * 12) continue; // marea
        if (away > -26 && away < 36 + tall) continue;
        if (near && kind < 0.75) continue;
        if (near && away > 0) continue;
        if (kind > 0.74) continue;
        list.push({ x: dx, y: dy, kind, n, z });
      }
  }
  return list.sort((a, b) => a.y - b.y);
}
function drawDecor(c, d, S) {
  const { th } = d.z,
    look0 = TH[th === 'coast' ? 'day' : th],
    kind = d.kind;
  const put = (s, w, h) => c.drawImage(s, d.x - w / 2, d.y - h, w, h);
  if (th === 'coast' && kind >= 0.36) return;
  c.fillStyle = 'rgba(43,34,71,.13)';
  c.beginPath();
  c.ellipse(d.x + 7, d.y, 17, 4, 0, 0, 7);
  c.fill();
  if ((th === 'day' || th === 'night') && kind < 0.34) {
    const s = building(Math.floor(rnd(d.n + 3) * 9), look0);
    return put(s, B_W * 0.36, B_H * 0.36);
  }
  if (th === 'hills' && kind < 0.1) {
    /* casă la țară */
    box(c, d.x - 14, d.y - 17, 28, 17, '#fbeed6');
    box(c, d.x + 8, d.y - 17, 6, 17, 'rgba(87,64,100,.18)');
    poly(c, [[d.x - 18, d.y - 16], [d.x - 8, d.y - 29], [d.x + 9, d.y - 29], [d.x + 18, d.y - 16]], '#d2705c', 0);
    box(c, d.x - 9, d.y - 12, 6, 6, '#7e93ad');
    box(c, d.x, d.y - 11, 6, 11, '#8f6a4e');
    return;
  }
  if (th === 'winter' && kind < 0.09) {
    /* cabană cu zăpadă */
    box(c, d.x - 14, d.y - 15, 28, 15, '#a5714f');
    poly(c, [[d.x - 19, d.y - 13], [d.x, d.y - 32], [d.x + 19, d.y - 13]], '#fff', 0);
    poly(c, [[d.x, d.y - 32], [d.x + 19, d.y - 13], [d.x + 8, d.y - 13]], '#d5e4ec', 0);
    box(c, d.x - 4, d.y - 10, 7, 7, '#ffdf8f');
    return;
  }
  if (th === 'coast') {
    if (kind < 0.16) {
      /* umbrelă de plajă */
      line(c, [[d.x, d.y], [d.x + 2, d.y - 24]], 2, '#a5714f');
      c.save();
      c.beginPath();
      c.ellipse(d.x + 2, d.y - 20, 17, 12, 0, Math.PI, 0);
      c.clip();
      for (let i = 0; i < 6; i++) box(c, d.x - 16 + i * 6, d.y - 34, 6, 20, i % 2 ? '#fff' : ['#e4706a', '#4fb3d9', '#ffc93c'][d.n % 3]);
      c.restore();
      box(c, d.x - 20, d.y - 2, 13, 3, '#4fa89c');
      return;
    }
    if (kind < 0.36) {
      /* palmier */
      c.strokeStyle = '#a5714f';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(d.x, d.y);
      c.quadraticCurveTo(d.x + 7, d.y - 20, d.x + 3, d.y - 38);
      c.stroke();
      c.lineWidth = 5;
      c.lineCap = 'round';
      for (const [a, b, q] of [[-20, 4, '#4c9670'], [20, 5, '#4c9670'], [-15, -10, '#6cb066'], [16, -9, '#6cb066'], [1, -15, '#6cb066']]) {
        c.strokeStyle = q;
        c.beginPath();
        c.moveTo(d.x + 3, d.y - 38);
        c.quadraticCurveTo(d.x + 3 + a * 0.6, d.y - 46 + b * 0.4, d.x + 3 + a, d.y - 38 + b);
        c.stroke();
      }
      c.lineCap = 'butt';
      return;
    }
    return;
  }
  if (kind > 0.62 && th !== 'winter') {
    for (let i = 0; i < 4; i++) circ(c, d.x - 9 + i * 6, d.y - 2 - rnd(d.n + i) * 6, 1.8, th === 'night' ? '#8b93c9' : ['#fff', '#ffd873', '#e4706a'][i % 3], 0);
    return;
  }
  const s = treeSprite(Math.floor(rnd(d.n + 8) * 3), look0),
    k = 0.4 + rnd(d.n + 5) * 0.12;
  put(s, 92 * k, 124 * k);
}
/* pământul unei zone, cu marginea din dreapta șerpuită */
const edge = (k, y) => zoneEnds[k] + Math.sin(y / 34 + k) * 13 + Math.sin(y / 15 + k * 2) * 4;
function mapChunk(i) {
  const S = mapScale();
  return sprite('map' + i, CHUNK / S + 2 / S, CH / S, DPR * S, (c) => {
    const x0 = (i * CHUNK) / S,
      x1 = x0 + CHUNK / S + 4,
      top = mapTop() / S,
      mid = mapMid() / S,
      bottom = CH / S;
    c.translate(-x0, 0);
    if (!decor) decor = mapDecor();
    const seen = (a, b) => b > x0 && a < x1;
    /* cerul trece lin de la o zonă la alta: fâșii înguste, fiecare cu amestecul ei */
    for (let x = x0; x < x1; x += 4) {
      const k = Math.max(0, zoneEnds.findIndex((b) => x < b)),
        from = ZONES[Math.max(0, k - 1)].sky,
        t = Math.min(1, (x - zoneStart(k)) / 150),
        q = c.createLinearGradient(0, 0, 0, top);
      ZONES[k].sky.forEach((color, n) => q.addColorStop(n, mix(from[n], color, t * t * (3 - 2 * t))));
      box(c, x, 0, 5, top + 30, q);
    }
    /* dealurile de la orizont */
    ZONES.forEach((z, k) => {
      const a = zoneStart(k),
        b = zoneEnds[k];
      if (!seen(a, b)) return;
      const th = TH[z.th === 'coast' ? 'hills' : z.th];
      for (const [h, color, w] of [[34, mix(th.far, z.sky[1], 0.25), 120], [16, mix(th.mid, z.sky[1], 0.15), 80]]) {
        c.beginPath();
        c.moveTo(a, top + 20);
        for (let x = Math.max(a, x0 - 20); x <= Math.min(b, x1 + 20); x += 8) {
          if (x < x0 - 12 && x > a) continue;
          c.lineTo(x, top - h - h * 0.5 * Math.sin(x / w) - h * 0.3 * Math.sin(x / (w * 0.37)));
        }
        c.lineTo(Math.min(b, x1 + 20), top + 20);
        c.fillStyle = color;
        c.fill();
      }
      if (z.th === 'winter')
        for (let n = 0; n < 5; n++) {
          const x = a + 40 + n * 74;
          poly(c, [[x - 48, top + 6], [x, top - 62 - rnd(n) * 26], [x + 48, top + 6]], '#b4cbdc', 0);
          poly(c, [[x - 17, top - 38], [x, top - 62 - rnd(n) * 26], [x + 17, top - 38], [x + 5, top - 32], [x - 6, top - 37]], '#fff', 0);
        }
      if (z.th === 'night') for (let n = 0; n < 40; n++) circ(c, a + 30 + rnd(n) * 900, rnd(n + 50) * (top - 50), 0.6 + rnd(n + 9), '#fff', 0);
    });
    /* pământul, de la ultima zonă spre prima, ca marginile să se suprapună */
    for (let k = ZONES.length - 1; k >= 0; k--) {
      const z = ZONES[k];
      if (!seen(zoneStart(k) - 40, zoneEnds[k] + 40)) continue;
      const shape = (dx) => {
        c.beginPath();
        c.moveTo(Math.max(-60, zoneStart(k) - 60), top);
        c.lineTo(edge(k, 0) + dx, top);
        for (let y = top; y <= bottom + 8; y += 8) c.lineTo(edge(k, y - top) + dx, y);
        c.lineTo(Math.max(-60, zoneStart(k) - 60), bottom + 8);
      };
      shape(5);
      c.fillStyle = 'rgba(43,34,71,.16)';
      c.fill();
      shape(0);
      c.fillStyle = z.land[0];
      c.fill();
      c.save();
      c.clip();
      /* pete mai închise, ca pământul să nu fie o singură culoare */
      c.fillStyle = z.land[1];
      for (let n = 0; n < 60; n++) {
        const x = Math.max(0, zoneStart(k)) + rnd(n + k * 70) * 1400;
        if (!seen(x - 90, x + 90)) continue;
        c.beginPath();
        c.ellipse(x, top + 14 + rnd(n + k * 70 + 0.5) * (bottom - top), 34 + rnd(n) * 50, 7 + rnd(n + 1) * 10, 0, 0, 7);
        c.fill();
      }
      if (z.th === 'coast') {
        /* marea */
        for (const [dy, color] of [[-7, '#f2ead2'], [0, '#5fb3c4'], [26, '#3f97b3'], [64, '#2b7898']]) {
          c.beginPath();
          c.moveTo(x0 - 10, bottom + 20);
          for (let x = x0 - 10; x <= x1 + 10; x += 8) c.lineTo(x, mid + 124 + dy + Math.sin(x / 70) * 12 + Math.sin(x / 23) * 3);
          c.lineTo(x1 + 10, bottom + 20);
          c.fillStyle = color;
          c.fill();
        }
      }
      /* iarbă, zăpadă sau nisip cu granulație, și umbră spre marginea de jos */
      const q = c.createPattern(grainTile(z.th === 'winter' ? TH.winter : z.th === 'coast' ? TH.beach : TH.day), 'repeat');
      q.setTransform(new DOMMatrix([0.4, 0, 0, 0.4, 0, 0]));
      c.globalAlpha = 0.75;
      box(c, x0 - 10, top, x1 - x0 + 20, bottom - top + 10, q);
      c.globalAlpha = 1;
      const low = c.createLinearGradient(0, top, 0, bottom);
      low.addColorStop(0, z.sky[1] + '66');
      low.addColorStop(0.3, z.sky[1] + '00');
      low.addColorStop(0.6, 'rgba(8,10,18,0)');
      low.addColorStop(1, 'rgba(8,10,18,.34)');
      box(c, x0 - 10, top, x1 - x0 + 20, bottom - top + 10, low);
      c.restore();
    }
    /* ce e în spatele drumului, drumul, apoi ce e în față */
    const local = (d) => ({ ...d, y: d.y + mid });
    for (const d of decor) if (d.y < roadY(d.x) && seen(d.x - 60, d.x + 60)) drawDecor(c, local(d), S);
    const end = nodeX(LV.length - 1) + 40;
    const road = (w, color, dy = 0) => {
      c.beginPath();
      for (let x = Math.max(-20, x0 - 40); x <= Math.min(end, x1 + 40); x += 6) c.lineTo(x, mid + roadY(x) + dy);
      c.lineWidth = w;
      c.strokeStyle = color;
      c.lineJoin = 'round';
      c.stroke();
    };
    c.lineCap = 'round';
    if (x0 - 40 < end) {
      road(33, 'rgba(43,34,71,.2)', 6);
      road(32, INK);
      road(26, '#4d4b52');
      road(26, '#3b3940', 3);
      road(1.2, 'rgba(0,0,0,.25)', -6);
      road(1.2, 'rgba(0,0,0,.25)', 7);
      c.setLineDash([11, 11]);
      c.lineDashOffset = Math.max(-20, x0 - 40);
      road(2.6, '#f3e9d2');
      c.setLineDash([]);
    }
    c.lineCap = 'butt';
    for (const d of decor) if (d.y >= roadY(d.x) && seen(d.x - 60, d.x + 60)) drawDecor(c, local(d), S);
  });
}
addEventListener('resize', () => (decor = null));

/* ---------- la fiecare cadru ---------- */
function drawMap(dt) {
  const S = mapScale(),
    mid = mapMid(),
    wide = MAP_W * S;
  /* camionul merge spre nivelul ales; drumul lung se face mai repede */
  const gap = map.to - map.x,
    want = Math.sign(gap) * Math.min(Math.max(240, Math.abs(gap) * 3.2, map.open === null ? 0 : 520), 1700);
  map.v += (want - map.v) * Math.min(1, dt * 9);
  if (Math.abs(gap) < Math.max(3, Math.abs(map.v) * dt)) {
    map.x = map.to;
    map.v = 0;
    if (map.open !== null) {
      const i = map.open;
      map.open = null;
      return openLevel(i);
    }
  } else map.x += map.v * dt;
  if (map.v) map.left = map.v < 0;
  /* ecranul urmărește camionul sau degetul */
  const max = Math.max(0, wide - CW);
  if (!map.drag && (map.v || map.open !== null)) map.viewTo = map.x * S - CW * 0.42;
  map.viewTo = Math.max(0, Math.min(max, map.viewTo));
  if (cam.init) map.view = map.viewTo;
  cam.init = false;
  map.view += (map.viewTo - map.view) * (map.drag ? 1 : 1 - Math.exp(-dt * 7));
  const view = snap1(map.view);

  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (let i = Math.floor(view / CHUNK); i * CHUNK < view + CW; i++) stamp(mapChunk(i), i * CHUNK - view, 0);
  if (!calm()) mapLife(S, mid, view);

  /* camionul, cu marfă */
  const y = roadY(map.x),
    slope = (roadY(map.x + 8) - roadY(map.x - 8)) / 16,
    k = 0.38 * S;
  /* pe hartă merge mașina zonei prin care trece */
  setRig(RIGS[zoneEnds.findIndex((b) => map.x < b)]);
  gaps = [62, 62];
  roll[0] = roll[1] = Math.abs(map.x) / 11;
  if (map.v) Object.assign(face, { mood: 'happy', until: T + 0.4 });
  g.save();
  g.translate(map.x * S - view, mid + y * S);
  g.fillStyle = 'rgba(43,34,51,.3)';
  g.beginPath();
  g.ellipse(4 * S, 3 * S, 68 * S, 5 * S, 0, 0, 7);
  g.fill();
  g.scale(map.left ? -k : k, k);
  g.rotate(Math.max(-0.3, Math.min(0.3, slope * 0.7 * (map.left ? -1 : 1))));
  g.translate(0, -60 + (map.v ? Math.sin(T * 26) * 1.6 : Math.sin(T * 9) * 0.5));
  drawTruck();
  for (const [name, x, y0] of MAP_LOAD[rigId]) {
    g.save();
    g.translate(x, y0);
    paintItem(g, IT[name], {});
    g.restore();
  }
  drawSideWall();
  g.restore();

  /* butoanele se mișcă odată cu harta */
  const at = `translate3d(${-view}px,0,0)`;
  if (map.at !== at) $('levels').style.transform = map.at = at;
}
/* marfa de pe mașina din hartă */
const MAP_LOAD = {
  city: [['sofa', -66, -29], ['fridge', 32, -56], ['box', -38, -74]],
  night: [['speaker', -152, -46], ['arcade', -92, -53], ['speaker', -34, -46], ['disco', 24, -29]],
  forest: [['log', -150, -20], ['log', -146, -52], ['stump', 10, -26]],
  winter: [['sled', -58, -21], ['gift', -80, -58], ['snowman', 30, -46]],
  coast: [['chest', -160, -30], ['cooler', -88, -25], ['deckchair', -16, -19], ['ball', -86, -73]],
};
/* ce e viu pe hartă: nori, fum, valuri, moara, fulgi, stele */
function mapLife(S, mid, view) {
  const seen = (x) => x * S - view > -120 && x * S - view < CW + 120,
    top = mapTop();
  for (let i = 0; i < 9; i++) {
    const span = MAP_W + 500,
      x = ((rnd(i) * span + T * (5 + rnd(i + 3) * 5)) % span) - 250,
      night = x > zoneStart(zoneNr('night')) - 60 && x < zoneEnds[zoneNr('night')] - 60;
    if (!seen(x) || lite) continue;
    const s = cloudSprite(i % 6, night ? TH.night : TH.day);
    stamp(s, x * S - view, top * (0.12 + rnd(i + 7) * 0.45));
  }
  /* fum din câteva case de la țară și o moară */
  const mill = zoneStart(zoneNr('woods')) + 62,
    my = mid + (roadY(mill) - 62) * S;
  if (seen(mill)) {
    g.save();
    g.translate(mill * S - view, my);
    g.scale(S, S);
    poly(g, [[-10, 0], [-6, -44], [6, -44], [10, 0]], '#fbeed6', 0);
    poly(g, [[2, 0], [2, -44], [6, -44], [10, 0]], 'rgba(87,64,100,.16)', 0);
    poly(g, [[-8, -43], [0, -55], [8, -43]], '#c9584c', 0);
    box(g, -3, -11, 6, 11, '#8f6a4e');
    g.translate(0, -45);
    g.rotate(T * 0.8);
    for (let k = 0; k < 4; k++) {
      g.rotate(Math.PI / 2);
      box(g, -1, -28, 2, 28, '#7d6353');
      box(g, 1, -27, 5, 19, '#fffaf0');
    }
    g.restore();
  }
  /* valurile și o barcă */
  const a = zoneStart(zoneNr('coast')),
    b = Math.min(MAP_W, zoneEnds[zoneNr('coast')]);
  if (seen(a) || seen(b) || seen((a + b) / 2)) {
    g.strokeStyle = 'rgba(255,255,255,.65)';
    g.lineWidth = 2 * S;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const x = a + 34 + rnd(i + 3) * (b - a - 80) + Math.sin(T * 0.7 + i) * 9,
        y = 154 + rnd(i + 40) * 120,
        q = (x * S) - view,
        w = 9 * S;
      g.moveTo(q - w, mid + y * S);
      g.quadraticCurveTo(q - w / 2, mid + (y - 4) * S, q, mid + y * S);
      g.quadraticCurveTo(q + w / 2, mid + (y - 4) * S, q + w, mid + y * S);
    }
    g.stroke();
    g.lineCap = 'butt';
    g.save();
    g.translate((a + 130 + Math.sin(T * 0.12) * 60) * S - view, mid + (188 + Math.sin(T * 1.4) * 2) * S);
    g.scale(S, S);
    g.rotate(Math.sin(T * 1.2) * 0.05);
    poly(g, [[-20, 0], [20, 0], [13, 10], [-14, 10]], '#e4706a', 2);
    poly(g, [[0, -3], [0, -32], [17, -5]], '#fff', 2);
    poly(g, [[-3, -3], [-3, -26], [-14, -5]], '#ffe3a0', 2);
    g.restore();
  }
  /* fulgi doar peste zona de iarnă */
  const wa = zoneStart(zoneNr('winter')) + 14,
    ww = zoneEnds[zoneNr('winter')] - wa - 14;
  if (seen(wa) || seen(wa + ww) || seen(wa + ww / 2)) {
    g.fillStyle = '#fff';
    g.beginPath();
    for (let i = 0; i < 44; i++) {
      const x = (wa + ((rnd(i) * ww + Math.sin(T * 0.7 + i) * 9 + ww) % ww)) * S - view,
        y = (rnd(i + 40) * CH + T * (26 + rnd(i) * 26)) % CH,
        q = 1.2 + rnd(i + 5) * 1.8;
      g.moveTo(x + q, y);
      g.arc(x, y, q, 0, 7);
    }
    g.fill();
  }
}

/* ---------- butoanele și alegerea nivelului ---------- */
const LOCK = '<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M5 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="2" y="9" width="16" height="12" rx="3" fill="currentColor"/></svg>';
function buildMap() {
  const S = mapScale(),
    mid = mapMid(),
    cur = LV.findIndex((_, i) => isOpen(i) && (save.stars[i] || 0) < CONFIG.rewards.passStars);
  $('levels').innerHTML =
    ZONES.map((z, k) => `<h2 style="left:${((k ? zoneStart(k) : 60) + (k ? 34 : 0)) * S}px;top:${mapTop() + 8}px" class="${z.th}">${isOpen(z.from) ? tr('world_' + (k + 1)) : LOCK + ' ???'}</h2>`).join('') +
    LV.map((_, i) => {
      const open = isOpen(i),
        n = save.stars[i] || 0;
      return `<button data-i="${i}" ${open ? '' : 'disabled'} class="${i === cur ? 'now' : n >= CONFIG.rewards.passStars ? 'done' : ''}" style="left:${nodeX(i) * S}px;top:${mid + (roadY(nodeX(i)) + 24) * S}px"><b>${open ? i + 1 : LOCK}</b>${open ? `<span class="st" aria-label="${tr('starsLabel', { n })}">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>` : ''}<span class="name">${open ? tr('level_' + (i + 1)) : '???'}</span></button>`;
    }).join('');
  map.at = '';
  const open = endlessOpen(),
    best = save.endless.score,
    rank = rankOf(save.endless.total);
  $('toEndless').classList.toggle('shut', !open);
  $('toEndless').innerHTML = `<b>${open ? '∞' : LOCK}</b><span>${tr('endless')}<small>${open ? (best ? (rank ? medal(rank) : '') + tr('recordAt', { n: best }) : tr('noRecord')) : tr('endlessLocked', { n: TOUR.stars })}</small></span>`;
  markSel();
}
function markSel() {
  document.querySelectorAll('#levels button').forEach((b) => b.classList.toggle('sel', +b.dataset.i === map.sel));
}
/* intrarea în meniu: camionul pornește de la ultimul nivel jucat spre următorul deschis */
function enterMap() {
  let next = LV.findIndex((_, i) => isOpen(i) && (save.stars[i] || 0) < CONFIG.rewards.passStars);
  /* după cursa infinită, camionul se întoarce lângă ultimul nivel */
  const from = lv === ENDLESS ? LV.length - 1 : lv;
  if (next < 0) next = from;
  map.open = null;
  map.x = nodeX(from);
  map.v = 0;
  selectLevel(next);
  map.viewTo = map.x * mapScale() - CW * 0.42;
  buildMap();
}
function selectLevel(i, open) {
  map.sel = i;
  map.to = nodeX(i);
  if (open) map.open = i;
  markSel();
}
/* săgețile aleg nivelul, ENTER sau SPACE îl pornește */
function mapKey(code) {
  const dir = code === 'ArrowRight' || code === 'KeyD' ? 1 : code === 'ArrowLeft' || code === 'KeyA' ? -1 : 0;
  if (dir) {
    const i = map.sel + dir;
    if (LV[i] && isOpen(i) && map.open === null) selectLevel(i);
    return true;
  }
  if (code === 'KeyE' || code === 'KeyB') {
    code === 'KeyE' ? startEndless() : openBoard();
    return true;
  }
  if (code === 'KeyI') {
    openManual();
    return true;
  }
  if (code !== 'Enter' && code !== 'Space') return false;
  selectLevel(map.sel, true);
  return true;
}
/* cât e închisă, butonul spune ce mai lipsește */
const startEndless = () => (endlessOpen() ? openLevel(ENDLESS) : openBoard());
$('toEndless').onclick = startEndless;
$('levels').onclick = (e) => {
  const b = e.target.closest('button');
  if (b && !b.disabled && !map.moved) selectLevel(+b.dataset.i, true);
};
/* cu Tab, harta se mută la butonul ales */
$('levels').addEventListener('focusin', (e) => {
  const b = e.target.closest('button');
  if (b && b.matches(':focus-visible')) map.viewTo = parseFloat(b.style.left) - CW / 2;
});
/* harta se trage cu mouse-ul sau degetul și se mișcă cu rotița */
addEventListener('pointerdown', (e) => {
  map.moved = false;
  if (mode === 'menu' && (e.target === cv || e.target.closest('#levels'))) map.drag = { x: e.clientX, view: map.view };
}, true);
addEventListener('pointermove', (e) => {
  if (!map.drag) return;
  const d = e.clientX - map.drag.x;
  if (Math.abs(d) > 8) map.moved = true;
  if (map.moved && map.open === null) map.viewTo = map.drag.view - d;
});
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => (map.drag = null));
addEventListener('wheel', (e) => {
  if (mode === 'menu' && !e.target.closest('.modal')) map.viewTo += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
}, { passive: true });
addEventListener('resize', () => {
  if (mode !== 'menu') return;
  buildMap();
  map.viewTo = map.x * mapScale() - CW * 0.42;
  cam.init = true;
});
