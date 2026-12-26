/*
  backdrop.js: fundalul din 5 planuri care se mișcă fiecare cu altă viteză:
  1. cerul, soarele, norii și balonul   2. dealurile și orașul din zare   3. blocurile din mijloc
  4. blocurile apropiate, cu rufe și ferestre care se aprind   5. parcul cu copaci, bănci și tufișurile din față
  Ce nu se mișcă se desenează o singură dată, pe o „ștampilă” (sprite), apoi doar se lipește. Așa merge repede.
*/

/* ---------- ștampilele ---------- */
let sprites = {};
addEventListener('resize', () => (sprites = {}));
/* w, h = mărimea în unitățile desenului; res = câți pixeli are o unitate */
function sprite(key, w, h, res, paint) {
  let s = sprites[key];
  if (!s) {
    s = sprites[key] = document.createElement('canvas');
    s.width = Math.ceil(w * res);
    s.height = Math.ceil(h * res);
    const c = s.getContext('2d');
    c.scale(res, res);
    s.meta = paint(c);
  }
  return s;
}
/* Fundalul are mereu aceeași mărime pe un ecran dat, chiar dacă scena se apropie sau se depărtează.
   Așa ștampilele se lipesc pixel cu pixel, fără redimensionare: mai clar și mult mai repede. */
const backScale = () => (CW > CH ? Math.min(CH / 500, 1.3) : Math.min(CW / 640, CH / 560, 1.35));
const sharp = () => DPR * backScale();
/* lipește o ștampilă fix pe pixeli */
const snap1 = (v) => Math.round(v * DPR) / DPR;
const stamp = (s, x, y) => g.drawImage(s, snap1(x), snap1(y), s.width / DPR, s.height / DPR);
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/* amestecă două culori: t = 0 e prima, t = 1 e a doua */
function mix(a, b, t) {
  const p = hex(a),
    q = hex(b);
  return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const box = (c, x, y, w, h, color) => {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
};

/* lumina zilei: seara și noaptea totul se colorează la fel. amount = cât de tare (1 = întreg) */
function dye(c, th, amount = 1) {
  if (!th.tint) return;
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = Math.min(1, th.tint[1] * amount);
  c.fillStyle = th.tint[0];
  c.fillRect(-20, -20, 4000, 2000);
  c.restore();
}
/* aceeași lumină, pentru o singură culoare */
const tone = (th, color, amount = 1) => (th.tint ? mix(color, th.tint[0], th.tint[1] * amount) : color);

/* cerul cu soarele: o singură imagine, cât ecranul de lată */
function skySprite(th) {
  return sprite('sky' + th.id, CW, Math.ceil(CH * 0.72), DPR, (c) => {
    const sk = c.createLinearGradient(0, 0, 0, CH * 0.62);
    sk.addColorStop(0, th.sky[0]);
    sk.addColorStop(0.45, mix(th.sky[0], th.sky[1], 0.4));
    sk.addColorStop(1, th.sky[1]);
    box(c, 0, 0, CW, CH, sk);
    const dark = th.night || th.stars; // cer cu lună și stele
    if (dark)
      for (let i = 0; i < 70; i++) {
        c.globalAlpha = 0.35 + rnd(i + 9) * 0.65;
        circ(c, rnd(i) * CW, rnd(i + 50) * CH * 0.5, 0.7 + rnd(i + 20) * 1.1, '#fff', 0);
      }
    c.globalAlpha = 1;
    if (th.rain) return;
    /* soarele (sau luna) stă în stânga-sus, de unde vine toată lumina. Seara e mai jos și mai mare */
    const low = th.lit && !dark,
      x = CW * 0.27,
      y = CH * (low ? 0.27 : 0.19),
      R = Math.min(230, CH * 0.34) * (low ? 1.3 : 1);
    c.globalAlpha = dark ? 0.4 : 0.75;
    c.drawImage(glow(dark ? '#c9d2ff' : th.sun), x - R, y - R, R * 2, R * 2);
    c.globalAlpha = 1;
    if (dark) {
      circ(c, x, y, 29, '#f6efcf', 0);
      for (const [a, b, q] of [[-9, -7, 6], [8, 4, 8], [-5, 12, 4]]) circ(c, x + a, y + b, q, '#e3d9b4', 0);
    } else circ(c, x, y, low ? 37 : 31, low ? '#ffe9bd' : '#fffbe8', 0);
  });
}
function drawSky(th) {
  stamp(skySprite(th), 0, 0);
  if (th.aurora) drawAurora();
  for (let i = 0; i < 6; i++) {
    const s = cloudSprite(i, th),
      span = CW + 260,
      x = ((((i / 6) * span + rnd(i) * 120 - X * (0.02 + rnd(i + 5) * 0.02) - T * (4 + rnd(i) * 4)) % span) + span) % span;
    stamp(s, x - 230, CH * (0.09 + rnd(i + 7) * 0.24) - 20);
  }
}
/* câteva stele care clipesc și un avion */
function twinkle() {
  g.fillStyle = '#fff';
  for (let i = 0; i < 9; i++) {
    const a = Math.sin(T * (0.8 + rnd(i) * 1.2) + i * 2);
    if (a < 0.2) continue;
    const x = rnd(i + 90) * CW,
      y = rnd(i + 70) * CH * 0.36,
      q = a * 4;
    g.fillRect(x - q, y - 0.7, q * 2, 1.4);
    g.fillRect(x - 0.7, y - q, 1.4, q * 2);
  }
  const x = ((T * 32) % (CW + 900)) - 100;
  circ(g, x, CH * 0.14 + x * 0.02, 1.8, '#dfe5ff', 0);
  if (T % 1 < 0.45) circ(g, x - 9, CH * 0.14 + x * 0.02, 2.4, '#ff6a5a', 0);
}
/* balonul din zare și păsările care trec */
function drawFlyers(th, S, hz) {
  if (lite) return;
  if (th.night) return twinkle();
  if (th.rain) return;
  if (L.festival) return drawFestival(th, S);
  const span = CW + 500,
    bx = ((((CW * 0.78 - X * 0.035 + T * 3) % span) + span) % span) - 200,
    by = hz - 275 * S + Math.sin(T * 0.5) * 7,
    s = sprite('balloon' + th.id, 43, 62, sharp(), (c) => {
      c.scale(0.85, 0.85);
      c.beginPath();
      c.arc(25, 24, 22, 0, 7);
      c.save();
      c.clip();
      ['#f29a86', '#fbe3bd', '#f29a86', '#fbe3bd', '#f29a86'].forEach((q, i) => box(c, 3 + i * 9, 0, 9, 50, q));
      box(c, 32, 0, 20, 50, 'rgba(43,34,51,.1)');
      c.restore();
      c.strokeStyle = '#a88f8a';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(12, 42);
      c.lineTo(20, 58);
      c.moveTo(38, 42);
      c.lineTo(30, 58);
      c.stroke();
      box(c, 19, 57, 12, 9, '#b98d6d');
      dye(c, th, 0.7);
    });
  stamp(s, bx, by);
  g.strokeStyle = 'rgba(66,72,100,.75)';
  g.lineWidth = 2;
  g.lineCap = 'round';
  g.beginPath();
  for (let f = 0; f < 2; f++) {
    const w = CW + 700,
      fx0 = ((((f * w * 0.55 - X * 0.05 + T * (26 + f * 9)) % w) + w) % w) - 250,
      fy = CH * (0.16 + f * 0.1);
    for (let i = 0; i < 4 - f; i++) {
      const x = fx0 - i * 24,
        y = fy + (i % 2 ? 11 : -7) * (i * 0.6) + Math.sin(T * 1.3 + i) * 4,
        up = Math.sin(T * 8 + i * 1.7) * 5;
      g.moveTo(x - 8, y - up);
      g.quadraticCurveTo(x - 3, y - 3, x, y);
      g.quadraticCurveTo(x + 3, y - 3, x + 8, y - up);
    }
  }
  g.stroke();
  g.lineCap = 'butt';
}

/* ---------- planurile 2 și 3: benzi care se repetă ---------- */
const FAR_W = 1300,
  MID_W = 1220;
/* munții cu zăpadă, iarna */
function mountains(c, th) {
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 185 - rnd(i) * 40,
      h = 95 + rnd(i + 4) * 55,
      w = h * 1.05,
      y = 185,
      left = Math.max(2, x - w),
      right = Math.min(FAR_W - 2, x + w);
    poly(c, [[left, y], [x, y - h], [right, y]], '#b4cbdc', 0);
    poly(c, [[x, y - h], [right, y], [x + w * 0.12, y]], '#9cb7cc', 0);
    poly(c, [[x, y - h], [x + w * 0.34, y - h * 0.66], [x + w * 0.17, y - h * 0.7], [x + w * 0.05, y - h * 0.58], [x - w * 0.12, y - h * 0.72], [x - w * 0.3, y - h * 0.7]], '#ffffff', 0);
  }
}
function farStrip(th) {
  return sprite('far' + th.id, FAR_W, 230, sharp(), (c) => {
    const haze = th.sky[1];
    const hill = (color, base, amp, n, off) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, 230);
      for (let x = 0; x <= FAR_W + 10; x += 10) {
        const u = (x / FAR_W) * Math.PI * 2;
        c.lineTo(x, base - amp * (Math.sin(u * n + off) + 0.5 * Math.sin(u * (n + 3) + 1)));
      }
      c.lineTo(FAR_W + 10, 230);
      c.fill();
    };
    hill(mix(th.far, haze, 0.35), 105, 26, 2, 0);
    if (th.snow) mountains(c, th);
    if (th.b) {
      /* orașul din zare: doar siluete */
      const city = mix(th.far, th.night ? '#1c1e46' : '#7fa6c4', 0.35);
      for (let i = 0; i < 40; i++) {
        const w = 20 + rnd(i + 200) * 20,
          x = i * 32 + rnd(i) * 8,
          h = 24 + rnd(i + 300) ** 2 * 92 * (0.45 + 0.55 * Math.sin(i * 0.4) ** 2);
        if (x + w > FAR_W) break;
        box(c, x, 160 - h, w, h + 40, city);
        box(c, x, 160 - h, 3, h + 40, mix(city, '#ffffff', 0.18));
        if (rnd(i + 400) > 0.75) box(c, x + w / 2 - 1, 160 - h - 14, 2, 14, city);
        if (th.lit)
          for (let k = 0; k < h / 5; k++) if (rnd(i * 11 + k) < th.lit) box(c, x + 5 + rnd(i * 5 + k) * (w - 10), 163 - h + rnd(i + k * 3) * h, 2.4, 2.4, '#ffdf9a');
      }
      /* macaraua de șantier */
      box(c, 402, 50, 4, 110, city);
      box(c, 372, 54, 96, 4, city);
      box(c, 384, 58, 8, 8, city);
      box(c, 456, 58, 1.5, 34, city);
    } else {
      hill(mix(th.far, haze, 0.12), 138, 20, 3, 1);
      for (let i = 0; i < 46; i++) circ(c, 14 + rnd(i) * (FAR_W - 28), 142 + rnd(i + 5) * 16, 3 + rnd(i + 9) * 4, mix(th.mid, haze, 0.3), 0);
    }
    hill(mix(th.mid, haze, 0.3), 176, 13, 3, 2);
  });
}
/* la țară: dealuri cu ogoare, căpițe și case mici */
function fieldStrip(th) {
  return sprite('mid' + th.id, MID_W, 250, sharp(), (c) => {
    const wave = (u, n) => Math.sin((u / MID_W) * Math.PI * 2 * n);
    const top = (x) => 128 - 26 * wave(x, 2) - 11 * wave(x + 90, 5);
    c.beginPath();
    c.moveTo(0, 250);
    for (let x = 0; x <= MID_W + 10; x += 10) c.lineTo(x, top(x % MID_W));
    c.lineTo(MID_W + 10, 250);
    c.fillStyle = mix(th.field ? mix(th.field, '#ffffff', 0.12) : '#9ccb78', th.sky[1], 0.35);
    c.fill();
    c.save();
    c.clip();
    /* ogoare în dungi */
    (th.snow ? [[90, '#ffffff'], [420, '#d3e4ee'], [700, '#ffffff'], [1010, '#cfe1ec']] : [[90, '#e9d58a'], [420, '#c4d97e'], [700, '#e2c67c'], [1010, '#b2d285']]).forEach(([x, color], i) => {
      c.save();
      c.translate(x, top(x) + 44);
      c.rotate(-0.12 + i * 0.07);
      c.beginPath();
      c.ellipse(0, 0, 88, 24, 0, 0, 7);
      c.fillStyle = mix(color, th.sky[1], 0.25);
      c.fill();
      c.clip();
      for (let k = -9; k < 10; k++) line(c, [[k * 14 - 20, -30], [k * 14 + 20, 30]], 3, th.snow ? 'rgba(90,130,160,.14)' : 'rgba(150,120,50,.2)');
      c.restore();
    });
    c.restore();
    for (const x of [250, 560, 905]) {
      const y = top(x) + 3,
        q = mix('#fbf0da', th.sky[1], 0.2);
      box(c, x, y - 22, 34, 24, q);
      box(c, x + 27, y - 22, 7, 24, 'rgba(87,64,100,.18)');
      poly(c, [[x - 5, y - 21], [x + 17, y - 38], [x + 39, y - 21]], th.snow ? '#ffffff' : mix('#d2705c', th.sky[1], 0.2), 0);
      box(c, x + 7, y - 14, 7, 7, '#8fa9b8');
      box(c, x + 19, y - 12, 7, 14, '#a5765f');
    }
    for (let i = 0; th.snow && i < 34; i++) {
      /* iarna, pădure de brazi */
      const x = 20 + rnd(i + 70) * (MID_W - 40),
        y = top(x) + 6 + rnd(i + 7) * 22,
        q = 15 + rnd(i) * 13;
      poly(c, [[x, y - q * 1.7], [x + q * 0.55, y], [x - q * 0.55, y]], mix('#5b9188', th.sky[1], 0.3), 0);
      poly(c, [[x, y - q * 1.7], [x + q * 0.28, y - q * 0.85], [x - q * 0.28, y - q * 0.8]], '#ffffff', 0);
    }
    for (let i = 0; !th.snow && i < 30; i++) {
      const x = 16 + rnd(i + 70) * (MID_W - 32),
        y = top(x);
      circ(c, x, y - 4, 7 + rnd(i) * 6, mix(th.leaf ? th.leaf[1] : '#6db26c', th.sky[1], 0.25), 0);
      circ(c, x + 8, y, 6 + rnd(i + 2) * 4, mix(th.leaf ? th.leaf[0] : '#62a566', th.sky[1], 0.25), 0);
    }
    dye(c, th);
  });
}
function midStrip(th) {
  if (!th.b) return fieldStrip(th);
  return sprite('mid' + th.id, MID_W, 250, sharp(), (c) => {
    for (let i = 0, x = 6; x < MID_W - 110; i++) {
      const w = 62 + rnd(i + 20) * 34,
        h = 85 + rnd(i + 60) * 118,
        col = mix(tone(th, th.b[Math.floor(rnd(i + 90) * 3)]), mix(th.sky[0], th.sky[1], 0.5), 0.45),
        y = 250 - h,
        dark = mix(col, '#5a5a86', 0.2);
      box(c, x, y, w, h, col);
      box(c, x + w * 0.82, y, w * 0.18, h, mix(col, '#5a5a86', 0.12));
      box(c, x, y, 3, h, mix(col, '#ffffff', 0.35));
      if (i % 3 === 1) {
        c.fillStyle = mix(col, '#c0604f', 0.35);
        c.beginPath();
        c.moveTo(x - 4, y);
        c.lineTo(x + w * 0.5, y - 20);
        c.lineTo(x + w + 4, y);
        c.fill();
      } else box(c, x - 2, y - 4, w + 4, 5, dark);
      for (let r = 0; r * 17 < h - 30; r++)
        for (let q = 0; q < 4; q++) box(c, x + w * (0.1 + q * 0.18), y + 11 + r * 17, w * 0.1, 9, rnd(i * 9 + r * 5 + q) > 1 - (th.lit || 0.14) * 0.8 ? (th.lit ? '#ffdf9a' : '#fff0c9') : dark);
      if (th.snow) rr(c, x - 4, y - (i % 3 === 1 ? 4 : 9), w + 8, 8, 4, '#fff', 0);
      x += w + 8 + rnd(i) * 34;
    }
    const q = c.createLinearGradient(0, 60, 0, 250);
    q.addColorStop(0, th.sky[1] + '00');
    q.addColorStop(1, th.sky[1] + (th.night ? '40' : 'cc'));
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = q;
    c.fillRect(0, 0, MID_W, 250);
  });
}
/* lipește o bandă de câte ori încape. bottom = unde îi e baza pe ecran */
function drawStrip(s, w, h, S, par0, bottom) {
  const W = s.width / DPR,
    o = (((X * par0 * S) % W) + W) % W;
  for (let x = -o; x < CW; x += W) stamp(s, x, bottom - h * S);
}

/* ---------- planul 4: blocurile apropiate ---------- */
const B_W = 128, // lățimea unui loc
  B_H = 300;
const GLASS = '#7e93ad';
const CLOTHES = ['#ffffff', '#e4706a', '#ffd873', '#6fb7d6', '#8ccfb8', '#d99ac0'];
function drawBuildings(th, S, bottom) {
  const w = B_W * S,
    o = X * 0.3 * S,
    i0 = Math.floor(o / w) - 1;
  for (let i = i0; i < i0 + CW / w + 3; i++) {
    /* același fel de clădire nu apare de două ori la rând */
    const v = (((i * 4 + Math.floor(rnd(i) * 2) * 3) % 9) + 9) % 9,
      s = building(v, th),
      x = i * w - o,
      y = bottom - B_H * S;
    if (x > CW || x + w < 0) continue;
    stamp(s, x, y);
    if (lite) continue;
    /* ferestrele care se aprind și se sting */
    g.fillStyle = th.lit ? '#ffdf8f' : '#ffeaa8';
    const list = s.meta.windows;
    for (let k = 0; k < 5; k++) {
      const q = list[Math.floor(rnd(i * 7 + k) * list.length)],
        on = Math.sin(T * 0.35 + rnd(i * 5 + k) * 40) * 6;
      if (on <= 0) continue;
      g.globalAlpha = Math.min(1, on);
      g.fillRect(x + q[0] * S, y + q[1] * S, q[2] * S, q[3] * S);
    }
    g.globalAlpha = 1;
    /* rufele la uscat, mișcate de vânt */
    s.meta.ropes.forEach(([rx, ry, len], n) => {
      if (!len) return;
      const X0 = x + rx * S,
        Y0 = y + ry * S;
      g.strokeStyle = 'rgba(60,45,70,.5)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(X0 - 21 * S, Y0);
      g.lineTo(X0 + 7 * S, Y0);
      g.stroke();
      for (let k = 0; k < 3; k++) {
        const sway = Math.sin(T * 2.2 + i * 2 + k * 0.8 + n) * 2.4 * S,
          cx = X0 + (-19 + k * 8.6) * S,
          cw = 6.8 * S,
          ch = (k % 2 ? 8 : 11) * S;
        g.fillStyle = CLOTHES[Math.floor(rnd(i * 3 + k + n * 7) * CLOTHES.length)];
        g.beginPath();
        g.moveTo(cx, Y0);
        g.lineTo(cx + cw, Y0);
        g.lineTo(cx + cw + sway, Y0 + ch);
        g.lineTo(cx + sway, Y0 + ch);
        g.fill();
      }
    });
  }
}

/* planul 4 la țară: un deal cu fermă și mori de vânt care se învârt */
const FARM_W = 1150;
function farmStrip(th) {
  return sprite('farm' + th.id, FARM_W, 190, sharp(), (c) => {
    const top = (x) => 118 - 22 * Math.sin((x / FARM_W) * 6.2832) - 8 * Math.sin((x / FARM_W) * 18.85 + 1);
    c.beginPath();
    c.moveTo(0, 190);
    for (let x = 0; x <= FARM_W; x += 10) c.lineTo(x, top(x));
    c.lineTo(FARM_W, 190);
    c.fillStyle = th.field || '#86c06a';
    c.fill();
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      for (let x = 480; x <= 820; x += 20) c.lineTo(x, top(x) + 14 + i * 9);
      c.lineWidth = 3;
      c.strokeStyle = th.snow ? (i % 2 ? '#ffffff' : '#bcd3e1') : i % 2 ? '#74ae5c' : '#d9cf7c';
      c.stroke();
    }
    /* grajdul */
    const x = 230,
      y = top(265) + 10;
    box(c, x, y - 50, 84, 52, '#c9584c');
    box(c, x, y - 50, 5, 52, '#e58476');
    box(c, x + 70, y - 50, 14, 52, 'rgba(60,20,50,.2)');
    poly(c, [[x - 7, y - 48], [x + 8, y - 74], [x + 42, y - 86], [x + 76, y - 74], [x + 91, y - 48]], th.snow ? '#ffffff' : '#8a5a52', 0);
    poly(c, [[x + 42, y - 86], [x + 76, y - 74], [x + 91, y - 48], [x + 60, y - 48]], 'rgba(60,20,50,.18)', 0);
    box(c, x + 26, y - 30, 32, 32, '#fdf1dc');
    box(c, x + 29, y - 27, 26, 29, '#a8463c');
    line(c, [[x + 29, y - 27], [x + 55, y + 2]], 3, '#fdf1dc');
    line(c, [[x + 55, y - 27], [x + 29, y + 2]], 3, '#fdf1dc');
    box(c, x + 35, y - 66, 14, 12, '#fdf1dc');
    box(c, x + 37, y - 64, 10, 9, '#6d4a4a');
    /* casa */
    const hx = 356,
      hy = top(390) + 12;
    box(c, hx, hy - 38, 68, 40, '#fbeed6');
    box(c, hx + 57, hy - 38, 11, 40, 'rgba(87,64,100,.18)');
    box(c, hx + 48, hy - 72, 9, 20, '#b98072');
    poly(c, [[hx - 7, hy - 36], [hx + 12, hy - 62], [hx + 58, hy - 62], [hx + 75, hy - 36]], th.snow ? '#ffffff' : '#d2705c', 0);
    windowAt(c, hx + 10, hy - 27, 13, 13, '#fff');
    windowAt(c, hx + 45, hy - 27, 13, 13, '#fff');
    box(c, hx + 28, hy - 26, 12, 28, '#8f6a4e');
    /* turnurile morilor */
    for (const mx of [690, 980]) {
      const my = top(mx) + 8;
      poly(c, [[mx - 15, my], [mx - 9, my - 66], [mx + 9, my - 66], [mx + 15, my]], '#fbeed6', 0);
      poly(c, [[mx + 3, my], [mx + 3, my - 66], [mx + 9, my - 66], [mx + 15, my]], 'rgba(87,64,100,.16)', 0);
      poly(c, [[mx - 12, my - 65], [mx, my - 82], [mx + 12, my - 65]], th.snow ? '#ffffff' : '#c9584c', 0);
      box(c, mx - 5, my - 18, 10, 18, '#8f6a4e');
      windowAt(c, mx - 4, my - 48, 8, 9, '#fff');
    }
    for (let i = 0; i < 22; i++) {
      const q = 20 + rnd(i + 30) * (FARM_W - 40);
      if (q > 205 && q < 445) continue;
      const v = top(q) + 6 + rnd(i) * 26;
      if (th.snow) {
        poly(c, [[q, v - 40], [q + 13, v], [q - 13, v]], '#4f8d80', 0);
        poly(c, [[q, v - 40], [q + 7, v - 19], [q + 1, v - 15], [q - 6, v - 20]], '#ffffff', 0);
        continue;
      }
      circ(c, q, v - 9, 9 + rnd(i + 3) * 5, th.leaf ? th.leaf[i % 3] : '#5ba561', 0);
      circ(c, q - 3, v - 12, 5, th.leaf ? mix(th.leaf[i % 3], '#ffffff', 0.22) : '#83c477', 0);
    }
    dye(c, th);
    return { mills: [690, 980].map((mx) => [mx, top(mx) + 8 - 68]), chimney: [hx + 52, hy - 74] };
  });
}
function drawFarms(th, S, bottom) {
  const s = farmStrip(th),
    W = s.width / DPR;
  drawStrip(s, FARM_W, 190, S, 0.3, bottom + 14 * S);
  const o = X * 0.3 * S,
    top = bottom + 14 * S - 190 * S;
  for (let i = Math.floor(o / W) - 1; i <= (o + CW) / W; i++) {
    for (const [mx, my] of s.meta.mills) {
      const x = i * W - o + mx * S;
      if (x < -60 * S || x > CW + 60 * S) continue;
      g.save();
      g.translate(x, top + my * S);
      g.scale(S, S);
      g.rotate(T * 0.8 + mx);
      for (let k = 0; k < 4; k++) {
        g.rotate(Math.PI / 2);
        box(g, -1.2, -44, 2.4, 44, '#7d6353');
        box(g, 1.2, -43, 8, 31, 'rgba(255,250,238,.92)');
      }
      circ(g, 0, 0, 3.4, '#7d6353', 0);
      g.restore();
    }
    const x = i * W - o + s.meta.chimney[0] * S,
      y = top + s.meta.chimney[1] * S;
    if (x < -40 || x > CW + 40) continue;
    for (let k = 0; k < 3; k++) {
      const u = (T * 0.32 + k / 3) % 1,
        q = (4 + u * 11) * S;
      g.globalAlpha = (1 - u) * 0.6;
      g.drawImage(puffSprite('smoke'), x + u * 22 * S - q, y - u * 42 * S - q, q * 2, q * 2);
    }
    g.globalAlpha = 1;
  }
}

/* ---------- planul 5: parcul de lângă drum ---------- */
const leaf = (c, x, y, r, base) => {
  circ(c, x, y, r, base, 0);
};
const PARK_W = 720;
/* la țară, în loc de parc: gard de lemn, căpițe și flori */
function farmYard(c, snow) {
  for (let x = 6; x < 300; x += 42) {
    box(c, x, 26, 6, 38, '#b58a62');
    box(c, x, 26, 2, 38, '#d9b48c');
  }
  box(c, 0, 33, 264, 5, '#c99e74');
  box(c, 0, 46, 264, 5, '#c99e74');
  box(c, 0, 37, 264, 1.5, 'rgba(70,40,24,.3)');
  if (snow) {
    /* iarna: zăpadă pe gard și un om de zăpadă */
    box(c, 0, 29, 264, 5, '#ffffff');
    for (let x = 6; x < 300; x += 42) rr(c, x - 2, 22, 10, 6, 3, '#fff', 0);
    for (const [y, q] of [[52, 14], [33, 10.5], [17, 8]]) {
      circ(c, 392, y, q, '#cfe0eb', 0);
      circ(c, 390.5, y - 1, q - 1, '#ffffff', 0);
    }
    box(c, 382, 6, 18, 3, '#4d4459');
    box(c, 385, -1, 12, 8, '#4d4459');
    for (const q of [388, 394]) circ(c, q, 15, 1.2, '#2b2233', 0);
    poly(c, [[391, 17], [402, 19], [391, 20.5]], '#f0843c', 0);
    box(c, 383, 24, 15, 3.5, '#e4483a');
    line(c, [[381, 32], [368, 24]], 2, '#7a5444');
    line(c, [[400, 32], [413, 25]], 2, '#7a5444');
    for (const [x, q] of [[470, 20], [520, 26], [650, 22]]) circ(c, x, 72, q, '#ffffff', 0);
    return;
  }
  for (const x of [355, 408]) {
    c.fillStyle = '#e2bd62';
    c.beginPath();
    c.arc(x, 64, 25, Math.PI, 0);
    c.fill();
    c.strokeStyle = 'rgba(150,100,30,.45)';
    c.lineWidth = 2;
    for (const q of [9, 16]) {
      c.beginPath();
      c.arc(x, 64, q, Math.PI, 0);
      c.stroke();
    }
  }
  for (let i = 0; i < 22; i++) {
    const x = 450 + rnd(i) * 255,
      y = 46 + rnd(i + 5) * 14;
    line(c, [[x, y], [x - 1, 64]], 1.8, '#4f9452');
    circ(c, x, y, 3.4, ['#e4706a', '#fff', '#ffd873', '#a78bd0'][i % 4], 0);
  }
}
function parkStrip(th) {
  return sprite('park' + th.id, PARK_W, 64, sharp(), (c) => {
    /* gard viu, bănci, coș de gunoi, cutie poștală */
    const bush = (x, r, col) => {
      circ(c, x + 2, 66 - r * 0.4, r, mix(col, '#2b4a58', 0.28), 0);
      circ(c, x, 64 - r * 0.4, r - 1.5, col, 0);
      if (th.snow) {
        c.beginPath();
        c.ellipse(x, 58 - r * 0.8, r * 0.95, r * 0.55, 0, 0, 7);
        c.fillStyle = '#fff';
        c.fill();
      } else circ(c, x - r * 0.3, 60 - r * 0.7, r * 0.35, mix(col, '#f6f2a0', 0.35), 0);
    };
    if (!th.b) {
      if (th.wood) woodFloor(c, th);
      else farmYard(c, th.snow);
      dye(c, th);
      return;
    }
    for (let i = 0; i < 9; i++) bush(28 + i * 17, 13 + rnd(i) * 5, '#62a968');
    for (let i = 0; i < 6; i++) bush(420 + i * 18, 12 + rnd(i + 9) * 6, '#55a06a');
    for (const x of [215, 590]) {
      box(c, x, 38, 62, 5, '#c98a50');
      box(c, x, 30, 62, 5, '#d99c62');
      box(c, x - 2, 47, 66, 5, '#b67842');
      for (const q of [x + 6, x + 52]) box(c, q, 30, 4, 34, '#574c66');
    }
    rr(c, 318, 38, 17, 26, 4, '#5a8f8a', 0);
    box(c, 316, 36, 21, 5, '#3f6d6b');
    box(c, 321, 44, 3, 18, 'rgba(255,255,255,.3)');
    rr(c, 368, 26, 22, 38, 5, '#de6056', 0);
    box(c, 372, 34, 14, 3, '#8f2a26');
    box(c, 370, 29, 3, 32, 'rgba(255,255,255,.35)');
    if (th.snow) {
      for (const x of [215, 590]) rr(c, x - 2, 26, 66, 6, 3, '#fff', 0);
      rr(c, 314, 31, 25, 7, 3.5, '#fff', 0);
      rr(c, 366, 21, 26, 8, 4, '#fff', 0);
    }
    dye(c, th);
  });
}
/* oi care pasc */
function sheep(th, S, bottom) {
  const span = 640 * S,
    o = X * 0.5 * S;
  for (let i = Math.floor(o / span) - 1; i < (o + CW) / span + 1; i++)
    for (let k = 0; k < 3; k++) {
      const x = i * span - o + (290 + k * 46 + rnd(i * 3 + k) * 20) * S,
        y = bottom + (k % 2 ? 1 : -9) * S,
        eat = Math.sin(T * 0.7 + i * 2 + k * 1.9) > -0.2;
      g.save();
      g.translate(x, y);
      g.scale(S * (k % 2 ? 1 : -1), S);
      box(g, -7, -7, 3, 8, '#4a4152');
      box(g, 5, -7, 3, 8, '#4a4152');
      g.fillStyle = tone(th, '#fffaf0');
      g.beginPath();
      for (const [a, b, q] of [[-7, -12, 6], [0, -14, 7], [7, -12, 6], [0, -9, 7]]) {
        g.moveTo(a + q, b);
        g.arc(a, b, q, 0, 7);
      }
      g.fill();
      g.beginPath();
      g.ellipse(14, eat ? -4 + Math.sin(T * 6 + k) : -15, 3.6, 5, eat ? 0.5 : -0.5, 0, 7);
      g.fillStyle = '#4a4152';
      g.fill();
      g.restore();
    }
}
function drawPark(th, S, bottom) {
  /* gazonul */
  const top = bottom - 34 * S;
  g.fillStyle = tone(th, th.grass[0]);
  g.fillRect(0, top, CW, CH - top);
  g.fillStyle = tone(th, th.snow ? '#cfdde6' : th.b ? '#d9cbb4' : th.field || '#8fbc66');
  g.fillRect(0, top, CW, 7 * S);
  g.fillStyle = 'rgba(87,64,100,.16)';
  g.fillRect(0, top, CW, 3 * S);
  drawStrip(parkStrip(th), PARK_W, 64, S, 0.5, bottom + 2);
  if (!th.b && !th.snow && !th.wood) sheep(th, S, bottom);
  const sp = (th.b ? 176 : th.wood ? 92 : th.peaks ? 105 : 250) * S,
    o = X * 0.56 * S,
    i0 = Math.floor(o / sp) - 1;
  for (let i = i0; i < i0 + CW / sp + 3; i++) {
    const v = Math.floor(rnd(i + 11) * 3),
      s = treeSprite(v, th),
      k = s.width / DPR / 92,
      x = i * sp - o + rnd(i) * sp * 0.45,
      y = bottom + 6 * S;
    /* umbra, spre dreapta */
    g.fillStyle = 'rgba(43,74,60,.22)';
    g.beginPath();
    g.ellipse(x + 14 * k, y, 34 * k, 4.5 * k, 0, 0, 7);
    g.fill();
    /* coroana se leagănă puțin, trunchiul stă pe loc */
    const cut = Math.round(s.height * 0.62),
      left = snap1(x - 46 * k),
      topY0 = snap1(y - 124 * k),
      sway = (Math.sin(T * (1.1 + gust * 3) + i) * (1.6 + gust * 3) - gust * 7) * S;
    g.drawImage(s, 0, cut, s.width, s.height - cut, left, topY0 + cut / DPR, s.width / DPR, (s.height - cut) / DPR);
    g.drawImage(s, 0, 0, s.width, cut + 1, left + sway, topY0, s.width / DPR, (cut + 1) / DPR);
  }
}

/* tot fundalul, de la cer până la parc. sy = unde e drumul pe ecran */
function drawBackdrop(th, sy) {
  const S = backScale();
  const lift0 = (cam.y - 62) * S;
  drawSky(th);
  if (!th.sea) drawStrip(farStrip(th), FAR_W, 230, S, 0.05, sy + lift0 * 0.05 + 10 * S);
  drawFlyers(th, S, sy + lift0 * 0.06);
  if (th.rain) drawBolt();
  if (!th.sea) drawStrip(midStrip(th), MID_W, 250, S, 0.14, sy + lift0 * 0.09 - 20 * S);
  const bottom = sy + lift0 * 0.12 - 6 * S;
  if (th.sea) return drawSeaside(th, S, bottom);
  if (th.b) drawBuildings(th, S, bottom - 26 * S);
  else if (th.wood) drawWoods(th, S, bottom - 26 * S);
  else drawFarms(th, S, bottom - 26 * S);
  drawHaze(th, bottom - 30 * S, S);
  drawPark(th, S, bottom);
}

/* tufișurile din fața drumului: trec mai repede decât camionul */
function drawFront(th) {
  if (lite) return;
  const S = backScale();
  const s = sprite('front' + th.id, 640, 74, sharp(), (c) => {
    if (th.sea) return duneFront(c, th);
    if (th.snow) {
      /* iarna: nămeți */
      for (const [x, y, q] of [[60, 88, 48], [120, 94, 44], [210, 102, 46], [390, 92, 50], [460, 98, 40], [560, 104, 46]]) {
        circ(c, x, y, q, '#cfdfe9', 0);
        circ(c, x - 3, y + 3, q - 1, '#f3f9fc', 0);
      }
      return;
    }
    const leaf = grade(th.leaf ? th.leaf[2] : '#3f6d4a', 0.8, 0.35);
    c.filter = 'blur(1.2px)';
    for (const x0 of [40, 330]) foliage(c, [[x0, 76, 24], [x0 + 34, 70, 28], [x0 + 72, 78, 26], [x0 + 102, 84, 20]], leaf, x0, 0.8);
    c.strokeStyle = leaf;
    c.lineWidth = 3;
    c.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = 180 + (i < 13 ? i * 9 : 300 + (i - 13) * 9);
      c.beginPath();
      c.moveTo(x, 76);
      c.quadraticCurveTo(x, 62, x + 5 - rnd(i) * 10, 50 + rnd(i + 5) * 14);
      c.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const x = 190 + (i < 5 ? i * 24 : 200 + i * 24),
        y = 48 + rnd(i) * 12;
      line(c, [[x, y], [x - 2, 76]], 1.8, leaf);
      for (let k = 0; k < 5; k++) circ(c, x + Math.cos(k * 1.257) * 2.6, y + Math.sin(k * 1.257) * 2.6, 2, i % 2 ? '#e9e4d8' : '#d9a63a', 0);
      circ(c, x, y, 1.7, i % 2 ? '#c99a35' : '#7d4f1e', 0);
    }
    dye(c, th);
  });
  drawStrip(s, 640, 74, S, 1.35, CH + 6);
}

/* ---------- drumul și ce e lângă el, în lume ---------- */
function drawRoad(th, wx, wy, l, r, bot) {
  flatPlates = true;
  /* drumul e o linie întreruptă în dreptul podurilor și al rupturilor (cuts, din hillsdraw.js) */
  const holes = cuts()
    .map((q) => [wx(q.a), wx(q.b), q])
    .filter(([a, b]) => b > l && a < r)
    .sort((a, b) => a[0] - b[0]);
  const parts = [];
  let from = l;
  for (const [a, b] of [...holes, [r + 8, r + 8]]) {
    if (a > from) {
      const path = new Path2D();
      for (let x = from; x < a; x += 8) path.lineTo(x, wy(H(x + X)));
      path.lineTo(a, wy(H(a + X)));
      parts.push([path, from, a]);
    }
    from = Math.max(from, b);
  }
  const strip = (dy, w, color) => {
    g.save();
    g.translate(0, dy);
    g.lineWidth = w;
    g.strokeStyle = color;
    for (const [path] of parts) g.stroke(path);
    g.restore();
  };
  for (const [, , q] of holes) drawRavine(th, q, wx, wy, l, r, bot);
  /* trotuarul din spate */
  if (th.b) {
    strip(-7, 14, tone(th, th.snow ? '#dfe9f0' : '#d8cdbf', 0.8));
    strip(-13, 2.5, tone(th, th.snow ? '#ffffff' : '#f1e9dc', 0.8));
  } else strip(-6, 12, th.snow ? tone(th, '#ffffff', 0.7) : th.field ? tone(th, th.field) : '#7cb560');
  /* iarba din față */
  const grass = new Path2D();
  for (const [path, a, b] of parts) {
    const q = new Path2D(path);
    q.lineTo(b, bot + 900);
    q.lineTo(a, bot + 900);
    grass.addPath(q);
  }
  g.fillStyle = tone(th, th.grass[1]);
  g.fill(grass);
  g.save();
  g.translate(0, 92);
  g.fillStyle = tone(th, th.grass[2]);
  g.fill(grass);
  g.restore();
  if (!lite) {
    g.fillStyle = grainAt(turf(th), -(X % 260), wy(0) % 120);
    g.fill(grass);
  }
  /* asfaltul: mai deschis sus, unde bate lumina */
  strip(28, 54, th.road);
  strip(6, 9, mix(th.road, '#ffffff', th.rain ? 0.2 : 0.1));
  strip(50, 12, mix(th.road, '#0a0810', 0.28));
  if (!lite) strip(28, 54, grainAt(asphalt(), -(X % 240), wy(0) % 60));
  strip(1.5, 3, th.snow ? '#eef6fb' : mix(th.road, '#0a0810', 0.55));
  /* bordura din față */
  strip(57, 9, mix(th.road, '#0a0810', 0.6));
  strip(55.5, 5, tone(th, th.snow ? '#f7fbfd' : th.b ? '#cfc7bd' : '#a58a6c', 0.8));
  strip(62, 4, 'rgba(43,34,51,.22)');
  if (!th.wood) {
  g.save();
  g.translate(0, 30);
  g.setLineDash([36, 28]);
  g.lineWidth = 3.6;
  g.strokeStyle = mix(tone(th, '#e9dfc9', 0.5), th.road, 0.18);
  for (const [path, a] of parts) {
    g.lineDashOffset = a === l ? X % 64 : 0;
    g.stroke(path);
  }
  g.setLineDash([]);
  g.restore();
  } else for (const dy of [21, 41]) strip(dy, 7, 'rgba(43,24,20,.2)'); // drum de pământ, cu urme de roți
  for (const q of route.bridges) drawBridge(th, q, wx, wy, l, r);
  drawWinterRoad(th, wx, wy, l, r, bot);
  drawCoastRoad(th, wx, wy, l, r, bot);
  flatPlates = false;
  drawNightRoad(th, wx, wy, l, r);
  if (lite) return;
  /* petice, crăpături, guri de canal, smocuri de iarbă și flori, mereu în aceleași locuri */
  for (let i = Math.floor((X + l) / 130); i <= (X + r) / 130; i++) {
    const x = i * 130 + rnd(i) * 80,
      y = wy(H(x)),
      a = -Math.atan((H(x + 8) - H(x - 8)) / 16),
      kind = rnd(i + 31);
    if (isCut(x) || isCut(x + 45) || [route.ice, route.sand, route.pontoons].some((z) => inZone(z, x) || inZone(z, x + 45)) || (L.ferry && x < 380)) continue;
    g.save();
    g.translate(wx(x), y);
    g.rotate(a);
    if (th.snow) {
      /* zăpadă bătătorită */
      g.beginPath();
      g.ellipse(0, 20 + kind * 24, 26 + kind * 22, 4, 0, 0, 7);
      g.fillStyle = 'rgba(255,255,255,.45)';
      g.fill();
    } else if (kind < 0.3) box(g, 0, 15, 44, 10, 'rgba(43,34,51,.2)');
    else if (kind < 0.42 && th.b) {
      g.beginPath();
      g.ellipse(0, 43, 15, 5, 0, 0, 7);
      g.fillStyle = '#37313f';
      g.fill();
      g.lineWidth = 1.6;
      g.strokeStyle = '#6d6780';
      g.stroke();
    } else if (kind < 0.7) line(g, [[0, 16], [10, 20], [17, 17], [30, 22]], 1.8, 'rgba(30,24,38,.55)');
    g.restore();
    if (th.snow) continue;
    const n = rnd(i + 57);
    g.translate(wx(x) + 40, y + 74 + n * 16);
    g.strokeStyle = tone(th, '#3f7f55');
    g.lineWidth = 2.6;
    g.beginPath();
    for (const q of [-7, 0, 7]) {
      g.moveTo(q * 0.5, 8);
      g.lineTo(q, -5 + Math.abs(q) * 0.4);
    }
    g.stroke();
    if (n > 0.45) circ(g, 0, -7, 3.6, tone(th, n > 0.75 ? '#ffe28a' : '#ffffff', 0.7), 0);
    g.translate(-wx(x) - 40, -(y + 74 + n * 16));
  }
}
/* noroiul din gropi, puțin peste roți, ca să pară că intră în el */
function drawMud(wx, wy, l, r) {
  const snow = TH[L.th].snow;
  for (const m of route.mud) {
    const a = wx(m.a),
      b = wx(m.b);
    if (b < l || a > r) continue;
    const y = wy(m.top);
    /* asfaltul murdar din jur */
    g.fillStyle = snow ? 'rgba(255,255,255,.35)' : 'rgba(74,57,42,.42)';
    g.beginPath();
    g.ellipse((a + b) / 2, y + 15, (b - a) * 0.6, 8, 0, 0, 7);
    g.fill();
    g.beginPath();
    g.moveTo(a, y);
    for (let x = a; x < b; x += 6) g.lineTo(x, wy(H(x + X)) + 5 + Math.sin(x * 0.4 + m.a) * 1.2);
    g.lineTo(b, y);
    g.closePath();
    g.fillStyle = snow ? '#c3d5e0' : '#5f4a37';
    g.fill();
    /* luciul de deasupra: noroiul e ud */
    line(g, [[a + 4, y + 0.6], [b - 4, y + 0.6]], 2, snow ? '#fff' : '#9a8065');
    line(g, [[a + (b - a) * 0.22, y + 3.4], [a + (b - a) * 0.46, y + 3.4]], 1.6, 'rgba(255,246,225,.5)');
  }
}
/* o bucată de zăpadă pusă pe ceva */
const cap = (x, y, w) => rr(g, x, y, w, 6, 3, '#fff', 0);

/* stâlpii de lumină din oraș sau stâlpii de lemn de la țară. Pe câțiva stă câte un porumbel */
function drawLamps(th, wx, wy, l, r) {
  if (th.sea || th.wood) return; // la mare nu sunt stâlpi, doar palmieri; în pădure sunt destui copaci
  /* niciun stâlp nu stă într-o ruptură */
  const poleX = (i) => {
    const x = i * 420 + 90,
      q = route.gaps.find((q) => x > q.a - 20 && x < q.b + 20);
    return q ? q.b + 40 : x;
  };
  const first = Math.floor((X + l) / 420),
    last = Math.ceil((X + r) / 420);
  if (!th.b) {
    /* firele dintre stâlpi */
    g.lineWidth = 1.6;
    g.strokeStyle = 'rgba(43,34,51,.6)';
    g.beginPath();
    for (let i = first - 1; i <= last; i++) {
      const x = poleX(i),
        x2 = poleX(i + 1);
      for (const q of [-17, 17]) {
        const a = wy(landY(x)) - 150,
          b = wy(landY(x2)) - 150;
        g.moveTo(wx(x) + q, a);
        g.quadraticCurveTo(wx((x + x2) / 2) + q, (a + b) / 2 + 34, wx(x2) + q, b);
      }
    }
    g.stroke();
  }
  for (let i = first; i <= last; i++) {
    const x = poleX(i),
      q = wx(x),
      y = wy(landY(x));
    if (q > l - 90 && q < r + 90) th.b ? cityLamp(th, q, y) : woodPole(q, y);
    if (!perched.has(i)) continue;
    if (!perched.get(i) && mode === 'drive' && Math.abs(x - X) < 250) perched.set(i, T);
    const t = perched.get(i) ? T - perched.get(i) : 0;
    if (t < 2.2) pigeon(q + 4 + t * 90 + t * t * 80, y - (th.b ? 164 : 154) - t * 130 - t * t * 35, t, i);
  }
}
function woodPole(q, y) {
  rr(g, q - 5, y - 158, 10, 160, 2, '#a27a58', 2.5);
  box(g, q - 3.5, y - 156, 3, 154, 'rgba(255,235,200,.4)');
  rr(g, q - 24, y - 146, 48, 7, 2, '#8a6549', 2.5);
  for (const a of [-17, 17]) rr(g, q + a - 3, y - 153, 6, 8, 2, '#e9f1f4', 1.6);
}
function cityLamp(th, q, y) {
  if (th.lamps) {
    /* conul de lumină, până pe trotuar */
    const cone = sprite('cone', 150, 160, 1, (c) => {
      const p = c.createLinearGradient(0, 0, 0, 160);
      p.addColorStop(0, 'rgba(255,232,160,.5)');
      p.addColorStop(1, 'rgba(255,232,160,.06)');
      c.fillStyle = p;
      c.beginPath();
      c.moveTo(64, 0);
      c.lineTo(86, 0);
      c.lineTo(146, 160);
      c.lineTo(4, 160);
      c.fill();
    });
    g.drawImage(cone, q - 42, y - 152);
  }
  g.lineCap = 'round';
  for (const [w, color] of [[7, INK], [2, '#7c748c']]) {
    const d = w < 4 ? 1.2 : 0;
    g.beginPath();
    g.moveTo(q - d, y - 4);
    g.lineTo(q - d, y - 140);
    g.quadraticCurveTo(q, y - 157, q + 16, y - 157);
    g.lineTo(q + 24, y - 157);
    g.lineWidth = w;
    g.strokeStyle = color;
    g.stroke();
  }
  g.lineCap = 'butt';
  rr(g, q - 7, y - 16, 14, 17, 3, '#4d4459', 2.5);
  rr(g, q + 19, y - 162, 27, 9, 4, '#4d4459', 2.5);
  rr(g, q + 23, y - 154, 19, 4, 2, th.lamps ? '#fff3b8' : '#fff0c0', 0);
  if (th.lamps) g.drawImage(glow('#ffe9a0'), q - 1, y - 184, 66, 66);
  if (th.snow) cap(q + 18, y - 167, 29);
}
function pigeon(x, y, t, i) {
  g.save();
  g.translate(x, y);
  g.lineWidth = 2;
  g.strokeStyle = INK;
  g.fillStyle = '#a9b0c6';
  g.beginPath();
  g.ellipse(0, -4, 9, 5.5, -0.25, 0, 7);
  g.moveTo(-6, -4);
  g.lineTo(-16, -1);
  g.lineTo(-7, -7);
  g.stroke();
  g.fill();
  circ(g, 7.5, -10 + (t ? 0 : Math.sin(T * 4 + i) > 0.85 ? 3 : 0), 4, '#7f89a8', 1.8);
  const flap = t ? Math.sin(t * 32) * 12 : -1;
  g.beginPath();
  g.moveTo(-5, -5);
  g.quadraticCurveTo(-7, -7 - flap, -11, -6 - flap * 1.2);
  g.lineTo(4, -4);
  g.closePath();
  g.fillStyle = '#c9cfdf';
  g.fill();
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
}
/* un steag care flutură: rows x cols pătrățele sau o singură culoare */
function waveFlag(x, y, w, h, paint) {
  const n = 9;
  const at = (i) => Math.sin(T * 5.5 - i * 0.75) * (i / n) * 5;
  for (let i = 0; i < n; i++) paint(i, x + (i * w) / n, y + at(i), w / n + 0.6, h);
  g.beginPath();
  for (let i = 0; i <= n; i++) g.lineTo(x + (i * w) / n, y + at(i));
  for (let i = n; i >= 0; i--) g.lineTo(x + (i * w) / n, y + h + at(i));
  g.closePath();
  g.lineWidth = 3;
  g.strokeStyle = INK;
  g.stroke();
}
function drawFinish(x, y) {
  rr(g, x - 13, y - 9, 26, 12, 4, '#8c8a99');
  rr(g, x - 4, y - 172, 8, 166, 3, '#f0f2f3');
  circ(g, x, y - 176, 7, '#ffc93c');
  waveFlag(x + 5, y - 166, 81, 54, (i, a, b, w, h) => {
    for (let q = 0; q < 4; q++) box(g, a, b + (q * h) / 4, w, h / 4 + 0.6, (q + Math.floor(i / 1.5)) % 2 ? '#fff' : INK);
  });
  /* linia de sosire, pe asfalt */
  for (let q = 0; q < 8; q++) for (let p = 0; p < 2; p++) box(g, x + p * 9, y + 5 + q * 6, 9, 6, (p + q) % 2 ? '#fff' : INK);
}
function drawCheckpoint(c, x, y) {
  rr(g, x - 9, y - 7, 18, 9, 3, '#8c8a99', 2.5);
  rr(g, x - 3, y - 150, 6, 146, 2, '#f0f2f3', 2.5);
  const color = c.hit ? '#3fce7a' : '#ffc93c';
  waveFlag(x + 4, y - 147, 58, 36, (i, a, b, w, h) => {
    box(g, a, b, w, h, color);
    box(g, a, b, w, h * 0.3, 'rgba(255,255,255,.3)');
  });
}

/* bariera din spatele punctului de pornire */
function drawBlock(x, y) {
  for (const q of [-34, 34]) rr(g, x + q - 4, y - 66, 8, 66, 2, '#8c8a99', 2.5);
  lit(g, x - 48, y - 74, 96, 22, 4, '#ffffff', 0.4);
  for (let i = 0; i < 4; i++) poly(g, [[x - 44 + i * 23, y - 54], [x - 35 + i * 23, y - 72], [x - 24 + i * 23, y - 72], [x - 33 + i * 23, y - 54]], '#e4483a', 0);
  for (const q of [-34, 34]) circ(g, x + q, y - 80, 6, Math.sin(T * 5 + q) > 0 ? '#ffc93c' : '#a87a1c', 2.5);
}

/* ---------- vremea, peste tot ecranul ---------- */
let blizzard = 0; // cât a dus vântul fulgii până acum
function drawSnow(S) {
  blizzard += gust * 26;
  const wild = L.gusts ? 2.4 : 1;
  g.fillStyle = '#fff';
  g.beginPath();
  for (let i = 0; i < (lite ? 40 : 90) * wild; i++) {
    const near = i % 3 === 0,
      r = near ? 2.6 + rnd(i + 1) * 1.8 : 1.1 + rnd(i + 1),
      x = (((rnd(i) * CW - X * (near ? 0.75 : 0.35) * S + Math.sin(T * 0.8 + i) * 16 - blizzard * (near ? 1 : 0.6)) % CW) + CW) % CW,
      y = (rnd(i + 80) * CH + T * (near ? 75 + rnd(i) * 45 : 34 + rnd(i) * 20)) % CH;
    g.moveTo(x + r, y);
    g.arc(x, y, r, 0, 7);
  }
  g.fill();
  /* rafala: fulgii se întind în dungi */
  if (gust < 0.1) return;
  g.globalAlpha = gust * 0.55;
  g.strokeStyle = '#fff';
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i < (lite ? 20 : 60); i++) {
    const x = (((rnd(i + 7) * CW - blizzard * (1.1 + rnd(i) * 0.7)) % (CW + 160)) + CW + 160) % (CW + 160),
      y = rnd(i + 31) * CH,
      n = 40 + rnd(i + 3) * 70;
    g.moveTo(x, y);
    g.lineTo(x - n, y + 5);
  }
  g.stroke();
  g.globalAlpha = 1;
}
function drawRain(sy) {
  g.strokeStyle = `rgba(226,240,248,${0.3 + gust * 0.35})`;
  g.lineWidth = 1.8;
  const sl = 7 + gust * 40;
  g.beginPath();
  for (let i = 0; i < (lite ? 40 : 80); i++) {
    const v = 620 + rnd(i + 3) * 260,
      x = (((rnd(i) * CW - T * (80 + gust * 500) - X * 0.4) % CW) + CW) % CW,
      y = (rnd(i + 80) * (CH + 40) + T * v) % (CH + 40);
    g.moveTo(x, y);
    g.lineTo(x + sl, y - 20 + gust * 8);
  }
  g.stroke();
  /* frunze duse de rafale */
  if (gust < 0.1 || lite) return;
  g.fillStyle = '#a9b05a';
  for (let i = 0; i < 9; i++) {
    const x = CW - ((T * (420 + rnd(i) * 260) + rnd(i + 4) * CW * 2) % (CW + 120)) + 40,
      y = CH * (0.2 + rnd(i + 8) * 0.35) + Math.sin(T * 4 + i * 2) * 18;
    g.globalAlpha = Math.min(1, gust * 1.6);
    g.beginPath();
    g.ellipse(x, y, 6, 2.6, T * 7 + i, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
}
