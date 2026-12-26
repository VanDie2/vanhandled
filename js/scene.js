/*
  scene.js: materialele și lumina fundalului: asfalt cu granulație, frunziș, nori, blocuri, ceață și culorile finale ale imaginii.
  Tot ce e greu de desenat se face o singură dată, pe o ștampilă (vezi backdrop.js). Culorile lumilor sunt în levels.js.
*/

/* ---------- culorile lumilor, mai puțin „de jucărie” ----------
   sat = cât de vii rămân (1 = la fel), dark = cu cât se închid */
function grade(color, sat, dark) {
  const p = hex(color),
    gray = p[0] * 0.3 + p[1] * 0.55 + p[2] * 0.15;
  return '#' + p.map((v) => Math.max(0, Math.min(255, Math.round((gray + (v - gray) * sat) * (1 - dark)))).toString(16).padStart(2, '0')).join('');
}
const BRICKS = ['#a4664f', '#c0a585', '#87898f'];
for (const th of Object.values(TH)) {
  if (th.night) {
    th.road = grade(th.road, 0.6, 0.12);
    continue;
  }
  th.sky = [grade(mix(th.sky[0], '#2f6fae', th.rain ? 0 : 0.3), 0.95, 0.1), grade(th.sky[1], 0.95, 0.02)];
  th.far = grade(th.far, 0.75, 0.1);
  th.mid = grade(th.mid, 0.72, 0.18);
  th.grass = th.grass.map((c, i) => grade(c, 0.72, th.snow ? 0.03 : 0.2 + i * 0.05));
  if (th.field) th.field = grade(th.field, 0.75, th.snow ? 0.03 : 0.16);
  if (th.leaf) th.leaf = th.leaf.map((c) => grade(c, 0.78, 0.2));
  if (th.b) th.b = th.b.map((c, i) => mix(grade(c, 0.7, 0.1), BRICKS[i], 0.65));
  if (!th.wood) th.road = grade(th.road, 0.45, th.snow ? 0.12 : 0.1);
}

/* ---------- granulația: un pătrat cu puncte fine, repetat ---------- */
const fills = {},
  grains = {};
/* step = cât de des, colors = [culoare cu transparență, cât de multe, mărime] */
function grain(key, w, h, paint) {
  const s = sprite('grain' + key, w, h, 2, paint);
  grains[key] = s;
  if (!fills[key] || fills[key].s !== s) fills[key] = { s, p: g.createPattern(s, 'repeat') };
  return fills[key].p;
}
/* pune granulația în lume, ca să se miște odată cu drumul */
function grainAt(p, x, y) {
  p.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, x, y]));
  return p;
}
const speckle = (c, w, h, n, color, size, seed) => {
  c.fillStyle = color;
  for (let i = 0; i < n; i++) c.fillRect(rnd(seed + i) * w, rnd(seed + i + 0.37) * h, size * (0.5 + rnd(i + seed + 0.7)), size * (0.5 + rnd(i + seed + 0.9)) * 0.8);
};
const asphalt = () =>
  grain('road', 240, 60, (c) => {
    speckle(c, 240, 60, 900, 'rgba(255,255,255,.07)', 1.3, 3);
    speckle(c, 240, 60, 900, 'rgba(0,0,0,.16)', 1.5, 5000);
    /* urmele cauciucurilor, mai închise și mai lucioase */
    for (const y of [9, 39]) {
      const q = c.createLinearGradient(0, y - 6, 0, y + 6);
      q.addColorStop(0, 'rgba(0,0,0,0)');
      q.addColorStop(0.5, 'rgba(0,0,0,.13)');
      q.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = q;
      c.fillRect(0, y - 6, 240, 12);
    }
  });
const turf = (th) =>
  grain('turf' + (th.snow ? 's' : th.sea || !th.grass ? 'd' : 'g'), 260, 120, (c) => {
    if (th.snow) {
      speckle(c, 260, 120, 500, 'rgba(120,160,200,.13)', 2, 40);
      speckle(c, 260, 120, 260, 'rgba(255,255,255,.7)', 1.4, 900);
      return;
    }
    if (th.sea) {
      speckle(c, 260, 120, 1200, 'rgba(90,60,20,.16)', 1.5, 40);
      speckle(c, 260, 120, 600, 'rgba(255,248,220,.2)', 1.4, 2900);
      return;
    }
    /* fire de iarbă, în trei tonuri */
    c.lineCap = 'round';
    for (const [n, color, len, seed] of [[520, 'rgba(8,24,14,.2)', 9, 10], [420, 'rgba(210,220,120,.13)', 8, 700], [120, 'rgba(240,238,170,.2)', 6, 1400]]) {
      c.strokeStyle = color;
      c.lineWidth = 1;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const x = 4 + rnd(seed + i) * 252,
          y = 10 + rnd(seed + i + 0.4) * 108;
        c.moveTo(x, y);
        c.lineTo(x + (rnd(i + seed + 0.8) - 0.5) * 5, y - len * (0.5 + rnd(i + seed + 0.2) * 0.6));
      }
      c.stroke();
    }
  });

/* ștampila de pământ a unei lumi, pentru hartă */
const grainTile = (th) => (turf(th), grains['turf' + (th.snow ? 's' : th.sea || !th.grass ? 'd' : 'g')]);

/* ---------- frunziș: multe frunze mici, în umbră, în lumină și în soare ----------
   blobs = [x, y, raza] ale coroanei */
function foliage(c, blobs, base, seed = 1, dense = 1) {
  const dark = mix(base, '#0d1c22', 0.52),
    deep = mix(base, '#0d1c22', 0.28),
    light = mix(base, '#f2e08a', 0.34),
    top = Math.min(...blobs.map((b) => b[1] - b[2])),
    low = Math.max(...blobs.map((b) => b[1] + b[2]));
  c.fillStyle = dark;
  for (const [x, y, r] of blobs) {
    c.beginPath();
    c.arc(x, y, r * 0.93, 0, 7);
    c.fill();
  }
  const pass = (color, n, from, to, size, k) => {
    c.fillStyle = color;
    blobs.forEach(([x, y, r], b) => {
      for (let i = 0; i < n * dense * (r / 20) ** 1.5; i++) {
        const q = seed * 31 + b * 97 + i * 1.13 + k * 509,
          a = from + rnd(q) * (to - from),
          d = r * Math.sqrt(rnd(q + 0.31)) * 1.05,
          s = size * (0.6 + rnd(q + 0.53) * 0.8);
        c.beginPath();
        c.ellipse(x + Math.cos(a) * d - (k > 1 ? r * 0.16 : 0), y + Math.sin(a) * d - (k > 1 ? r * 0.18 : 0), s, s * 0.55, rnd(q + 0.77) * 3.1, 0, 7);
        c.fill();
      }
    });
  };
  pass(dark, 46, 0, 6.3, 3, 0);
  pass(deep, 70, 0, 6.3, 2.7, 1);
  pass(base, 74, 2.2, 6.1, 2.5, 2);
  pass(light, 30, 3, 5.2, 2.1, 3);
  /* umbra de jos a coroanei */
  const q = c.createLinearGradient(0, top, 0, low);
  q.addColorStop(0.45, 'rgba(8,14,24,0)');
  q.addColorStop(1, 'rgba(8,14,24,.42)');
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = q;
  c.fillRect(-50, top - 5, 900, low - top + 10);
  c.globalCompositeOperation = 'source-over';
}
function trunk(c, pts, color = '#5b4436') {
  poly(c, pts, color, 0);
  c.save();
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.clip();
  const xs = pts.map((p) => p[0]),
    a = Math.min(...xs),
    b = Math.max(...xs),
    ys = pts.map((p) => p[1]),
    t = Math.min(...ys),
    h = Math.max(...ys) - t,
    q = c.createLinearGradient(a, 0, b, 0);
  q.addColorStop(0, 'rgba(255,220,170,.3)');
  q.addColorStop(0.4, 'rgba(0,0,0,0)');
  q.addColorStop(1, 'rgba(8,6,16,.6)');
  c.fillStyle = q;
  c.fillRect(a, t, b - a, h);
  /* scoarța */
  c.strokeStyle = 'rgba(15,8,8,.35)';
  c.lineWidth = 0.8;
  c.beginPath();
  for (let i = 0; i < 9; i++) {
    const x = a + ((i + 0.5) / 9) * (b - a);
    c.moveTo(x, t);
    c.bezierCurveTo(x + 2, t + h * 0.3, x - 2, t + h * 0.6, x + 1, t + h);
  }
  c.stroke();
  c.restore();
}
function treeSprite(v, th) {
  if (th.snow) return pineSprite(v, th);
  if (th.wood) return forestTree(v, th);
  const k = [1.2, 0.98, 1.1][v];
  return sprite('tree' + v + th.id, 92 * k, 124 * k, sharp(), (c) => {
    c.scale(k, k);
    const base = th.leaf ? th.leaf[v] : ['#4d7a45', '#64853f', '#3f6d4a'][v];
    trunk(c, [[39, 124], [42, 104], [43, 66], [51, 66], [51, 104], [55, 124]]);
    line(c, [[47, 84], [32, 62]], 3.4, '#4a382e');
    line(c, [[47, 80], [63, 58]], 3, '#3d2f28');
    foliage(c, [
      [[46, 30, 24], [25, 50, 19], [67, 48, 20], [46, 58, 22], [34, 34, 17], [59, 32, 17]],
      [[46, 24, 18], [36, 42, 19], [57, 42, 19], [46, 62, 24], [30, 60, 14], [62, 60, 14]],
      [[32, 38, 21], [60, 32, 21], [46, 54, 24], [20, 57, 14], [72, 56, 14], [46, 26, 18]],
    ][v], base, v + 2);
    dye(c, th);
  });
}
/* un brad. x, y = baza lui; crengi pe rânduri, cu ace la margine */
function fir(c, x, y, k, color, dark, snow) {
  box(c, x - 2.6 * k, y - 18 * k, 5.2 * k, 18 * k, '#3f3029');
  const rows = 9,
    light = mix(color, '#e6e79a', 0.2);
  for (let i = rows - 1; i >= 0; i--) {
    const u = i / (rows - 1),
      top = y - (116 - u * 84) * k,
      w = (6 + u * 32) * k,
      h = (17 + u * 15) * k,
      n = 7 + i;
    const half = (from, to, fill, lift) => {
      c.beginPath();
      c.moveTo(x, top - h * 0.55);
      for (let q = from; q <= to; q++) {
        const s = q / n,
          px = x + s * w * (0.94 + rnd(q * 3.1 + i + x) * 0.14);
        c.lineTo(px, top + h * (0.55 + (1 - Math.abs(s)) * 0.12) - lift);
        c.lineTo(px - Math.sign(s || 1) * w * 0.06, top + h * (0.34 + rnd(q + i * 7 + x) * 0.1) - lift);
      }
      c.lineTo(x, top + h * 0.5 - lift);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    };
    half(-n, n, dark, 0);
    half(-n, 1, color, h * 0.1);
    if (snow) {
      half(-n, Math.round(n * 0.5), '#eef5fa', h * 0.3);
      c.fillStyle = 'rgba(120,160,200,.28)';
      c.fillRect(x, top + h * 0.05, w * 0.5, h * 0.12);
    } else {
      c.strokeStyle = light;
      c.globalAlpha = 0.5;
      c.lineWidth = 0.8 * k;
      c.beginPath();
      for (let q = -n; q < 0; q += 2) {
        c.moveTo(x + (q / n) * w * 0.35, top + h * 0.05);
        c.lineTo(x + (q / n) * w * 0.9, top + h * 0.42);
      }
      c.stroke();
      c.globalAlpha = 1;
    }
  }
}
function pineSprite(v, th) {
  const k = [1.18, 0.94, 1.08][v];
  return sprite('tree' + v + th.id, 92 * k, 124 * k, sharp(), (c) => {
    c.scale(k, k);
    fir(c, 46, 124, 1, '#3f6e62', '#274a49', true);
    dye(c, th);
  });
}

/* ---------- norii: perne moi, luminate dinspre soare ---------- */
function cloudSprite(i, th) {
  const k = [1.35, 0.95, 1.15, 0.8, 1.5, 1.05][i];
  return sprite('cloud' + i + th.id, 210 * k, 90 * k, Math.min(1.2, sharp()), (c) => {
    c.scale(k, k);
    const lit0 = th.rain ? '#8e9aa3' : th.night ? '#4a4d78' : th.tint ? mix(th.sky[1], '#ffffff', 0.4) : '#ffffff',
      shade = th.rain ? '#56636e' : th.night ? '#23254c' : mix(th.sky[0], '#8f96a8', 0.45);
    const pad = (x, y, r, color, a) => {
      const q = c.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, color);
      q.addColorStop(0.55, color + 'b0');
      q.addColorStop(1, color + '00');
      c.globalAlpha = a;
      c.fillStyle = q;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    };
    for (let n = 0; n < 26; n++) {
      const u = rnd(n + i * 40),
        hump = Math.sin(u * Math.PI);
      pad(26 + u * 158, 62 - rnd(n + i * 40 + 0.5) * 22 * hump, 12 + hump * 16, shade, 0.34);
    }
    for (let n = 0; n < 34; n++) {
      const u = rnd(n + i * 55 + 7),
        hump = Math.sin(u * Math.PI) ** 0.8;
      pad(24 + u * 154, 52 - rnd(n + i * 55 + 7.5) * 32 * hump, 8 + hump * 14, lit0, 0.42);
    }
    c.globalAlpha = 1;
  });
}

/* ---------- blocurile ---------- */
/* un geam: întuneric înăuntru, cerul oglindit sus, pervaz cu umbră */
function windowAt(c, x, y, w, h, frame) {
  box(c, x - 1.5, y - 1.5, w + 3, h + 3, frame);
  const q = c.createLinearGradient(0, y, 0, y + h);
  q.addColorStop(0, '#8fa9bd');
  q.addColorStop(0.35, '#536a80');
  q.addColorStop(1, '#27323f');
  c.fillStyle = q;
  c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,.2)';
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x + w * 0.62, y);
  c.lineTo(x + w * 0.16, y + h);
  c.lineTo(x, y + h);
  c.fill();
  /* perdea la unele */
  if (rnd(x * 3.3 + y) > 0.6) box(c, x + w * 0.62, y, w * 0.38, h * 0.8, 'rgba(236,226,206,.42)');
  box(c, x + w / 2 - 0.6, y, 1.2, h, frame);
  box(c, x - 1.5, y - 2.5, w + 3, 1.4, 'rgba(10,8,18,.38)');
  box(c, x - 2.5, y + h + 1.4, w + 5, 1.8, mix(solid(frame) ? frame : '#cccccc', '#ffffff', 0.35));
  box(c, x - 1.5, y + h + 3.2, w + 3, 2.2, 'rgba(10,8,18,.22)');
}
function building(v, th) {
  return sprite('house' + v + th.id, B_W, B_H, sharp(), (c) => {
    const type = ['flats', 'old', 'office'][Math.floor(v / 3)],
      col = type === 'office' ? mix(th.b[v % 3], '#5d6b78', 0.55) : th.b[v % 3],
      dark = mix(col, '#17131f', 0.45),
      light = mix(col, '#fff3dc', 0.42),
      w = type === 'old' ? 104 : 106 + rnd(v) * 14,
      floors = type === 'old' ? 4 + (v % 2) : 4 + ((v * 2) % 4),
      fh = 30,
      h = floors * fh + 46,
      y = B_H - h,
      windows = [],
      ropes = [];
    /* ce e pe acoperiș */
    if (type === 'old') {
      const tiles = mix('#7d4a3e', th.sky[1], 0.08);
      poly(c, [[-2, y + 2], [13, y - 25], [w - 13, y - 25], [w + 2, y + 2]], tiles, 0);
      c.strokeStyle = 'rgba(12,6,10,.28)';
      c.lineWidth = 0.9;
      c.beginPath();
      for (let r = 0; r < 6; r++) c.moveTo(12 - r * 2.7, y - 21 + r * 4.4), c.lineTo(w - 12 + r * 2.7, y - 21 + r * 4.4);
      c.stroke();
      poly(c, [[w - 38, y - 25], [w - 13, y - 25], [w + 2, y + 2], [w - 26, y + 2]], 'rgba(10,6,16,.3)', 0);
      box(c, 22, y - 44, 12, 24, dark);
      box(c, 22, y - 44, 3.5, 24, mix(dark, '#ffe6c4', 0.25));
      box(c, 20, y - 46, 16, 4, light);
      for (const q of [w * 0.34, w * 0.62]) {
        poly(c, [[q - 11, y - 3], [q - 11, y - 15], [q, y - 24], [q + 11, y - 15], [q + 11, y - 3]], light, 0);
        windowAt(c, q - 6, y - 15, 12, 11, dark);
      }
    } else {
      if (v % 2) {
        for (const q of [24, 36, 48]) box(c, q, y - 13, 2, 13, dark);
        rr(c, 19, y - 36, 35, 24, 3, mix('#6f5646', th.sky[1], 0.1), 0);
        box(c, 19, y - 30, 35, 1.6, 'rgba(10,6,16,.4)');
        box(c, 19, y - 20, 35, 1.6, 'rgba(10,6,16,.4)');
        box(c, 21, y - 36, 5, 24, 'rgba(255,240,214,.25)');
        poly(c, [[16, y - 35], [36, y - 47], [57, y - 35]], dark, 0);
      } else {
        line(c, [[31, y], [31, y - 36]], 1.6, dark);
        for (const q of [32, 27, 22]) line(c, [[31 - q * 0.3, y - q - 2], [31 + q * 0.3, y - q - 2]], 1.1, dark);
        circ(c, 78, y - 9, 7, light, 0);
      }
      for (const q of [w * 0.6, w * 0.78]) {
        box(c, q, y - 11, 15, 11, mix(light, '#8f979f', 0.6));
        box(c, q + 10, y - 11, 5, 11, 'rgba(10,8,18,.35)');
        circ(c, q + 5.5, y - 5.5, 3.6, 'rgba(10,8,18,.45)', 0);
      }
    }
    /* peretele: soare din stânga, umbră în dreapta și sub streașină */
    const wall = c.createLinearGradient(0, 0, w, 0);
    wall.addColorStop(0, mix(col, '#ffeccb', 0.3));
    wall.addColorStop(0.16, mix(col, '#ffeccb', 0.1));
    wall.addColorStop(0.78, col);
    wall.addColorStop(0.81, mix(col, '#17131f', 0.3));
    wall.addColorStop(1, mix(col, '#17131f', 0.42));
    c.fillStyle = wall;
    c.fillRect(0, y, w, h);
    c.save();
    c.beginPath();
    c.rect(0, y, w, h);
    c.clip();
    if (type === 'old') {
      /* cărămidă */
      c.strokeStyle = 'rgba(20,10,10,.17)';
      c.lineWidth = 0.6;
      c.beginPath();
      for (let r = 0; r * 4 < h; r++) {
        c.moveTo(0, y + r * 4);
        c.lineTo(w, y + r * 4);
        for (let q = r % 2 ? 4 : 0; q < w; q += 8) c.moveTo(q, y + r * 4), c.lineTo(q, y + r * 4 + 4);
      }
      c.stroke();
    } else for (let f = 1; f <= floors; f++) box(c, 0, y + 9 + f * fh, w, 0.9, 'rgba(12,8,16,.25)');
    speckle(c, w, B_H, 420, 'rgba(12,8,16,.09)', 2.4, v * 77);
    /* dâre de apă de la streașină */
    for (let i = 0; i < 7; i++) {
      const q = c.createLinearGradient(0, y, 0, y + 60);
      q.addColorStop(0, 'rgba(14,10,18,.2)');
      q.addColorStop(1, 'rgba(14,10,18,0)');
      c.fillStyle = q;
      c.fillRect(rnd(i + v * 9) * w, y, 2 + rnd(i) * 5, 60);
    }
    c.restore();
    box(c, -3, y - 4, w + 6, 7, light);
    box(c, -3, y + 1, w + 6, 2, dark);
    box(c, 0, y + 3, w, 6, 'rgba(10,8,18,.28)');
    for (let f = 0; f < floors; f++) {
      const wy = y + 15 + f * fh;
      if (type === 'office') {
        const ww = (w * 0.8 - 10) / 5;
        box(c, 6, wy - 4, w * 0.8 - 7, 23, '#1c2430');
        for (let q = 0; q < 5; q++) {
          const gl = c.createLinearGradient(0, wy - 3, 0, wy + 18);
          gl.addColorStop(0, mix(th.sky[0], '#e8f2f8', 0.25));
          gl.addColorStop(0.5, mix(th.sky[0], '#26384a', 0.55));
          gl.addColorStop(1, '#1f2b39');
          c.fillStyle = gl;
          c.fillRect(8 + q * ww, wy - 2.5, ww - 2, 20);
          windows.push([8 + q * ww, wy - 2.5, ww - 2, 20]);
        }
        poly(c, [[6, wy + 19], [6, wy + 6], [w * 0.5, wy - 4], [w * 0.68, wy - 4]], 'rgba(255,255,255,.1)', 0);
        continue;
      }
      for (let q = 0; q < 3; q++) {
        const x = 12 + q * 27,
          balcony = type === 'flats' && q === (f + v) % 3;
        if (balcony) {
          windowAt(c, x - 1, wy - 1, 17, 19, dark);
          box(c, x - 6, wy + 19, 28, 6, 'rgba(10,8,18,.35)');
          box(c, x - 7, wy + 17, 29, 3, light);
          c.strokeStyle = mix(dark, '#0c0a12', 0.4);
          c.lineWidth = 1;
          c.beginPath();
          for (let k = 0; k < 11; k++) c.moveTo(x - 6 + k * 2.7, wy + 8), c.lineTo(x - 6 + k * 2.7, wy + 18);
          c.moveTo(x - 7, wy + 8);
          c.lineTo(x + 22, wy + 8);
          c.stroke();
          if (rnd(f * 5 + v) > 0.5) foliage(c, [[x + 1, wy + 7, 4], [x + 8, wy + 6, 4]], '#55803f', f + v, 0.6);
          if (f % 2 === v % 2 && f < floors - 1) ropes.push([x + 21, wy + 1, q === 2 ? 0 : 27]);
          continue;
        }
        windowAt(c, x, wy, 14, 17, type === 'old' ? light : dark);
        windows.push([x, wy, 14, 17]);
        if (type === 'old') {
          box(c, x - 2.5, wy - 5, 19, 3.2, light);
          for (const s of [-6.5, 15.5]) {
            box(c, x + s, wy - 1, 5, 19, mix('#38505a', dark, 0.3));
            for (let k = 0; k < 6; k++) box(c, x + s + 0.8, wy + 1 + k * 3, 3.4, 0.8, 'rgba(255,255,255,.16)');
          }
        }
        if (type === 'flats' && rnd(f * 7 + q + v) > 0.62) {
          box(c, x + 16, wy + 9, 8, 6, '#b9bdc0');
          circ(c, x + 20, wy + 12, 2, 'rgba(10,8,18,.5)', 0);
        }
      }
    }
    /* parterul: vitrină luminată sau intrare de bloc */
    const gy = B_H - 36;
    box(c, 0, gy - 1, w, 2, 'rgba(10,8,18,.4)');
    if (v % 3 !== 1) {
      const awning = ['#7c2f2d', '#2c5552', '#8a6a2f'][v % 3];
      box(c, 5, gy + 3, w - 16, 33, '#1d1a24');
      const shop = c.createLinearGradient(0, gy + 8, 0, gy + 34);
      shop.addColorStop(0, '#f0c98a');
      shop.addColorStop(1, '#8a6646');
      c.fillStyle = shop;
      c.fillRect(8, gy + 9, w - 52, 23);
      for (let k = 0; k < 7; k++) box(c, 12 + k * ((w - 60) / 7), gy + 32 - 5 - rnd(k + v) * 10, (w - 60) / 9, 14, 'rgba(30,18,22,.55)');
      poly(c, [[8, gy + 32], [8, gy + 18], [w * 0.4, gy + 9], [w * 0.55, gy + 9]], 'rgba(255,255,255,.13)', 0);
      box(c, w - 40, gy + 9, 17, 27, '#33434f');
      box(c, w - 38, gy + 11, 13, 16, '#7d95a4');
      box(c, 5, gy - 3, w - 16, 8, mix(awning, '#101018', 0.25));
      for (let k = 0; k < 8; k++) box(c, 12 + k * 5.4, gy - 0.6, 3.4, 3, 'rgba(255,236,200,.8)');
      poly(c, [[5, gy + 5], [w - 11, gy + 5], [w - 6, gy + 13], [1, gy + 13]], awning, 0);
      for (let k = 0; k < 7; k++) poly(c, [[7 + k * 15, gy + 5], [14 + k * 15, gy + 5], [13 + k * 15.4, gy + 13], [5 + k * 15.4, gy + 13]].map(([a, b]) => [Math.min(a, w - 8), b]), 'rgba(255,246,226,.55)', 0);
      box(c, 3, gy + 13, w - 12, 3, 'rgba(10,8,18,.45)');
    } else {
      box(c, 0, gy + 1, w, 35, mix(col, '#17131f', 0.2));
      box(c, w / 2 - 15, gy + 2, 30, 34, light);
      box(c, w / 2 - 11, gy + 7, 22, 29, '#2d3138');
      box(c, w / 2 - 9, gy + 9, 8, 25, '#6d7f8a');
      box(c, w / 2 + 1, gy + 9, 8, 25, '#5a6b76');
      box(c, w / 2 - 19, gy - 1, 38, 4, dark);
      windowAt(c, 12, gy + 9, 14, 15, dark);
      windowAt(c, w - 40, gy + 9, 14, 15, dark);
      line(c, [[w - 12, y + 6], [w - 12, B_H]], 2.4, dark); // burlanul
    }
    if (th.snow) {
      const heap = (x, y0, len, n) => {
        c.fillStyle = '#f4f8fb';
        c.beginPath();
        c.moveTo(x, y0 + 3);
        for (let k = 0; k <= n; k++) c.lineTo(x + (len * k) / n, y0 - 3 - Math.sin((k / n) * Math.PI) * 3 - rnd(k + x) * 1.6);
        c.lineTo(x + len, y0 + 3);
        for (let k = n; k >= 0; k--) c.lineTo(x + (len * k) / n, y0 + 3 + rnd(k + x + 3) * 3.4);
        c.fill();
      };
      if (type === 'old') poly(c, [[-4, y + 3], [12, y - 29], [w - 12, y - 29], [w + 4, y + 3], [w - 12, y - 2], [w - 28, y + 3], [w / 2, y - 3], [24, y + 4], [10, y - 2]], '#f4f8fb', 0);
      else heap(-4, y - 5, w + 8, 16);
      if (type !== 'office') for (const [a, b, d, e] of windows) heap(a - 3, b + e + 1, d + 6, 4);
      if (v % 3 !== 1) heap(2, gy + 3, w - 10, 12);
    }
    /* aerul dintre noi și clădire */
    const q = c.createLinearGradient(0, B_H - 210, 0, B_H);
    q.addColorStop(0, th.sky[1] + '14');
    q.addColorStop(1, th.sky[1] + (th.night ? '10' : '3c'));
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = q;
    c.fillRect(0, 0, B_W, B_H);
    c.globalCompositeOperation = 'source-over';
    dye(c, th);
    if (th.lit) {
      windows.forEach(([a, b, d, e], k) => {
        if (rnd(k * 3 + v * 17) > th.lit) return;
        const l = c.createLinearGradient(0, b, 0, b + e);
        l.addColorStop(0, rnd(k + v) > 0.3 ? '#ffdc94' : '#ffc27a');
        l.addColorStop(1, '#c98343');
        c.fillStyle = l;
        c.fillRect(a, b, d, e);
        box(c, a + d / 2 - 0.6, b, 1.2, e, 'rgba(60,30,24,.6)');
        if (rnd(k * 5 + v) > 0.7) box(c, a + d * 0.55, b + e * 0.45, d * 0.3, e * 0.55, 'rgba(50,24,24,.6)');
      });
      if (v % 3 !== 1) {
        box(c, 8, gy + 14, w - 52, 18, 'rgba(255,212,140,.75)');
        const spill = c.createRadialGradient(w * 0.35, gy + 24, 4, w * 0.35, gy + 24, 60);
        spill.addColorStop(0, 'rgba(255,200,120,.4)');
        spill.addColorStop(1, 'rgba(255,200,120,0)');
        c.fillStyle = spill;
        c.fillRect(0, gy - 30, B_W, 70);
      }
    }
    return { windows, ropes: th.snow || th.rain || th.night ? [] : ropes, w, h };
  });
}

/* ---------- aerul și culorile finale ---------- */
/* o fâșie de ceață la orizont: ce e departe se pierde în lumină */
function drawHaze(th, y, S) {
  const s = sprite('haze' + th.id, 4, 200, 1, (c) => {
    const q = c.createLinearGradient(0, 0, 0, 200),
      color = th.fog || (th.night ? th.sky[1] : mix(th.sky[1], '#ffffff', 0.15));
    q.addColorStop(0, color + '00');
    q.addColorStop(0.7, color + (th.night ? '38' : '6e'));
    q.addColorStop(1, color + '00');
    c.fillStyle = q;
    c.fillRect(0, 0, 4, 200);
  });
  g.drawImage(s, 0, y - 150 * S, CW, 200 * S);
}
/* lumina soarelui peste toată imaginea și marginile mai închise, ca la o cameră adevărată */
function drawLens(th) {
  if (lite) return;
  const s = sprite('lens' + th.id, 256, 144, 1, (c) => {
    if (!th.night && !th.rain) {
      const q = c.createRadialGradient(256 * 0.27, 20, 4, 256 * 0.27, 20, 190);
      q.addColorStop(0, 'rgba(255,226,160,.26)');
      q.addColorStop(0.5, 'rgba(255,214,150,.09)');
      q.addColorStop(1, 'rgba(255,214,150,0)');
      c.fillStyle = q;
      c.fillRect(0, 0, 256, 144);
    }
    c.save();
    c.scale(1, 144 / 256);
    const v = c.createRadialGradient(128, 118, 78, 128, 128, 192);
    v.addColorStop(0, 'rgba(10,8,22,0)');
    v.addColorStop(1, `rgba(10,8,22,${th.snow ? 0.34 : 0.5})`);
    c.fillStyle = v;
    c.fillRect(0, 0, 256, 256);
    c.restore();
  });
  g.drawImage(s, 0, 0, CW, CH);
}
