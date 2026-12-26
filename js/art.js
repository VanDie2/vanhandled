/*
  art.js: desenele obiectelor. Datele lor (mărime, greutate, preț) sunt în items.js.
  Fiecare desen primește: c = pânza, w și h = mărimea (la minge w = raza), o = obiectul.
  o.wear = a fost lovit zdravăn: șifonat sau crăpat. o.broken = spart (doar tv, aquarium și lamp).
  Lumina vine din stânga-sus, umbra e în dreapta și jos.
*/
/* un dreptunghi rotunjit cu lumină și umbră */
function lit(c, x, y, w, h, r, color, light = 0.3, dark = 0.16) {
  rr(c, x, y, w, h, r, color);
  /* muchia de sus prinde lumina, iar dreapta rămâne în umbră */
  const q = c.createLinearGradient(x, 0, x + w, 0);
  q.addColorStop(0, `rgba(255,248,230,${light * 0.5})`);
  q.addColorStop(0.25, 'rgba(255,248,230,0)');
  q.addColorStop(0.7, 'rgba(12,9,18,0)');
  q.addColorStop(1, `rgba(12,9,18,${dark * 1.7})`);
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = q;
  c.fill();
  c.beginPath();
  c.moveTo(x + r, y + 1.4);
  c.lineTo(x + w - r, y + 1.4);
  c.lineWidth = 1.2;
  c.strokeStyle = `rgba(255,250,238,${Math.min(0.75, light * 1.7)})`;
  c.stroke();
}
/* crăpături care pornesc dintr-un punct */
function cracks(c, x, y, s, n, color) {
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + rnd(i + 3) * 0.7,
      d = s * (0.6 + rnd(i + 8) * 0.5);
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * d * 0.5, y + Math.sin(a) * d * 0.4);
    c.lineTo(x + Math.cos(a + 0.25) * d, y + Math.sin(a + 0.25) * d * 0.8);
  }
  c.lineWidth = 1.5;
  c.strokeStyle = color;
  c.stroke();
}
/* o adâncitură în tablă */
function dent(c, x, y, r) {
  c.beginPath();
  c.ellipse(x, y, r, r * 0.75, -0.4, 0, 7);
  c.fillStyle = 'rgba(43,34,51,.2)';
  c.fill();
  c.beginPath();
  c.ellipse(x, y, r, r * 0.75, -0.4, 0.2, 2.4);
  c.lineWidth = 2;
  c.strokeStyle = 'rgba(255,255,255,.85)';
  c.stroke();
}
const DARK = 'rgba(16,12,22,.55)';

const ART = {
  box(c, w, h, o, color = '#dca469', big) {
    const x = -w / 2,
      y = -h / 2;
    if (!o.wear) lit(c, x, y, w, h, 3, color);
    else {
      /* colțul turtit */
      c.save();
      c.beginPath();
      c.moveTo(x - 3, y - 3);
      c.lineTo(x + w - 13, y - 3);
      c.lineTo(x + w - 9, y + 5);
      c.lineTo(x + w + 3, y + 11);
      c.lineTo(x + w + 3, y + h + 3);
      c.lineTo(x - 3, y + h + 3);
      c.clip();
      lit(c, x, y, w, h, 3, mix(color, '#a5683c', 0.15));
      c.restore();
      line(c, [[x + w - 13, y], [x + w - 9, y + 5], [x + w, y + 11]], 3, INK);
      line(c, [[x + w - 15, y + 6], [x + w - 11, y + 12], [x + w - 4, y + 15]], 1.6, DARK);
    }
    if (big) {
      /* cutia mare: bandă pe lat și mâner decupat */
      box(c, x + 1.5, y + 14, w - 3 - (o.wear ? 1 : 0), 10, '#f3dcae');
      box(c, x + 1.5, y + 14, w - 3, 3, '#fff0d0');
      rr(c, -9, y + 30, 18, 7, 3.5, 'rgba(70,40,24,.75)', 0);
      box(c, x + w - 20, h / 2 - 15, 12, 8, 'rgba(255,255,255,.75)');
    } else {
      box(c, -5.5, y + 1.5, 11, h - 3, '#f3dcae');
      box(c, -5.5, y + 1.5, 3, h - 3, '#fff0d0');
      line(c, [[x + 2, y + 10], [-6, y + 10]], 1.4, 'rgba(110,66,32,.45)');
      line(c, [[6, y + 10], [x + w - 4, y + 10]], 1.4, 'rgba(110,66,32,.45)');
      box(c, 10, h / 2 - 15, 9, 7, 'rgba(255,255,255,.75)');
    }
    /* săgețile „cu partea asta în sus” */
    const ay = big ? y + 40 : y + 19;
    c.fillStyle = 'rgba(110,66,32,.7)';
    for (const q of [x + 6, x + 12]) {
      c.beginPath();
      c.moveTo(q, ay);
      c.lineTo(q + 2.5, ay - 4);
      c.lineTo(q + 5, ay);
      c.fill();
      c.fillRect(q + 1.6, ay, 1.8, 6);
    }
    if (o.wear) {
      line(c, [[x + 1, 6], [x + 9, 9], [x + 6, 13], [x + 15, 16]], 1.8, 'rgba(70,40,24,.8)');
      if (!big) poly(c, [[-5, y + 3], [-11, y - 5], [-3, y - 7], [5, y + 3]], '#f3dcae', 1.6);
    }
  },
  bigBox(c, w, h, o) {
    ART.box(c, w, h, o, '#cb8e54', true);
  },
  sofa(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    for (const q of [x + 9, w / 2 - 17]) box(c, q, h / 2 - 7, 8, 7, '#6b4030');
    lit(c, x + 8, y, w - 16, h - 9, 12, '#3f9c8f', 0.28);
    /* cusăturile și nasturii spătarului */
    line(c, [[0, y + 4], [0, y + 20]], 1.8, 'rgba(24,70,66,.5)');
    for (const q of [-30, 30]) circ(c, q, y + 11, 2, '#2b756c', 0);
    for (const [q, tilt] of [[x + 22, 0], [0, o.wear ? 0.1 : 0]]) {
      c.save();
      c.translate(q, y + 22);
      c.rotate(-tilt);
      lit(c, 0, 0, w / 2 - 22, 17, 6, '#6bcabc', 0.4, 0.12);
      c.restore();
    }
    for (const q of [x, w / 2 - 24]) {
      lit(c, q, y + 14, 24, h - 18, 9, '#4fb5a6', 0.35);
      c.beginPath();
      c.arc(q + 12, y + 24, 5.5, 0, 7);
      c.lineWidth = 1.8;
      c.strokeStyle = 'rgba(24,70,66,.45)';
      c.stroke();
    }
    if (o.wear) {
      /* ruptură din care iese buretele */
      poly(c, [[-26, y + 6], [-14, y + 9], [-6, y + 5], [-12, y + 15], [-22, y + 14]], '#f6ecd2', 1.8);
      line(c, [[-48, y + 27], [-40, y + 33]], 1.8, 'rgba(24,70,66,.7)');
    }
  },
  armchair(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    for (const q of [x + 8, w / 2 - 15]) box(c, q, h / 2 - 7, 7, 7, '#6b4030');
    lit(c, x + 7, y, w - 14, h - 8, 14, '#d95f76', 0.3);
    for (const [q, r] of [[-11, y + 11], [11, y + 11], [0, y + 20]]) circ(c, q, r, 1.9, '#a43e55', 0);
    c.save();
    c.translate(0, y + 37);
    if (o.wear) c.rotate(-0.12);
    lit(c, x + 14, -7, w - 28, 15, 5, '#f6a0b0', 0.4, 0.12);
    c.restore();
    for (const q of [x, w / 2 - 17]) lit(c, q, y + 22, 17, h - 26, 7, '#ee7f93', 0.35);
    if (o.wear) poly(c, [[4, y + 4], [14, y + 8], [18, y + 5], [15, y + 16], [6, y + 13]], '#f6ecd2', 1.8);
  },
  fridge(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    lit(c, x, y, w, h - 3, 8, '#e9f1f4', 0.9, 0.13);
    box(c, x + 5, h / 2 - 4, 8, 4, INK);
    box(c, w / 2 - 13, h / 2 - 4, 8, 4, INK);
    c.fillStyle = INK;
    if (o.wear) {
      /* ușa de jos nu se mai închide bine */
      poly(c, [[x + 1, y + 34], [x + w - 1, y + 38], [x + w - 1, y + 43], [x + 1, y + 36]], INK, 0);
      dent(c, 9, y + 70, 10);
      dent(c, -8, y + 22, 5);
    } else c.fillRect(x, y + 34, w, 3);
    rr(c, x + 7, y + 12, 5, 16, 2.5, '#a9bcc5', 2);
    rr(c, x + 7, y + 44, 5, 24, 2.5, '#a9bcc5', 2);
    /* magneți și un desen */
    c.save();
    c.translate(8, y + 17);
    c.rotate(o.wear ? 0.5 : -0.06);
    box(c, -7, -6, 14, 12, '#fff8e0');
    circ(c, -2, 1, 2.6, '#ffc93c', 0);
    box(c, 1, 0, 4, 4, '#4fb5a6');
    circ(c, 0, -6, 1.8, '#e4483a', 0);
    c.restore();
    circ(c, 12, y + 50, 3, '#4fb3d9', 0);
    circ(c, 4, y + 54, 2.4, '#e4706a', 0);
  },
  washer(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    lit(c, x, y, w, h - 2, 7, '#f0f4f6', 0.9, 0.12);
    box(c, x + 2, y + 2, w - 4, 12, '#c6d4da');
    box(c, x + 2, y + 13, w - 4, 1.6, 'rgba(43,34,51,.3)');
    rr(c, x + 6, y + 4.5, 15, 7, 2, '#fff', 1.4);
    circ(c, w / 2 - 10, y + 8, 3.4, '#e4483a', 1.5);
    circ(c, w / 2 - 20, y + 8, 2, '#5a8ea2', 0);
    circ(c, 0, 8, 18.5, '#d5dfe4');
    circ(c, 0, 8, 13, '#4f86a0', 2);
    c.save();
    c.beginPath();
    c.arc(0, 8, 12, 0, 7);
    c.clip();
    /* rufe colorate la geam */
    circ(c, -5, 17, 7, '#ffd873', 0);
    circ(c, 6, 18, 7, '#e4706a', 0);
    circ(c, 1, 14, 4, '#fff', 0);
    c.restore();
    c.beginPath();
    c.arc(0, 8, 9, 3.4, 4.6);
    c.lineWidth = 3;
    c.strokeStyle = 'rgba(255,255,255,.7)';
    c.stroke();
    if (o.wear) {
      dent(c, 19, 22, 5);
      dent(c, -21, -10, 5);
      cracks(c, 4, 6, 10, 5, '#eaf6fb');
    }
  },
  tv(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2,
      sw = w - 12,
      sh = h - 19;
    box(c, -4, h / 2 - 12, 8, 8, '#2b2533');
    rr(c, -20, h / 2 - 6, 40, 6, 3, '#4d4459', 2);
    lit(c, x, y, w, h - 7, 5, '#453c52', 0.22, 0.22);
    c.save();
    c.beginPath();
    c.roundRect(x + 6, y + 6, sw, sh, 3);
    c.clip();
    if (o.broken) {
      box(c, x + 6, y + 6, sw, sh, '#2f2a3a');
      /* imaginea pâlpâie în dungi */
      for (let i = 0; i < 5; i++) if (Math.sin(T * 7 + i * 2.1) > 0.2) box(c, x + 6, y + 9 + i * 7, sw, 2.5, ['#66c3dd', '#e4706a', '#8ccfb8'][i % 3]);
      poly(c, [[6, y + 6], [22, y + 6], [16, y + 20], [4, y + 17]], '#17131f', 0);
      cracks(c, 10, y + 18, 40, 11, '#dfe9ee');
      cracks(c, 10, y + 18, 15, 8, '#dfe9ee');
    } else {
      /* desene animate: un deal, soarele și un nor care trece */
      box(c, x + 6, y + 6, sw, sh, '#7fd0ea');
      circ(c, x + 20, y + 16, 5, '#ffe28a', 0);
      const q = ((T * 9) % (sw + 30)) - 15;
      circ(c, x + 6 + q, y + 15, 5, '#fff', 0);
      circ(c, x + 12 + q, y + 17, 4, '#fff', 0);
      c.fillStyle = '#6fbf72';
      c.beginPath();
      c.ellipse(4, y + sh + 12, 46, 17, 0, 0, 7);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.3)';
      c.beginPath();
      c.moveTo(x + 20, y + 6);
      c.lineTo(x + 38, y + 6);
      c.lineTo(x + 18, y + 6 + sh);
      c.lineTo(x + 6, y + 6 + sh);
      c.lineTo(x + 6, y + 30);
      c.fill();
      if (o.wear) cracks(c, 24, y + 16, 21, 9, '#3a3346');
    }
    c.restore();
    rr(c, x + 6, y + 6, sw, sh, 3, null, 2);
    circ(c, w / 2 - 8, h / 2 - 10.5, 1.6, o.broken ? '#e4483a' : '#3fce7a', 0);
  },
  aquarium(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2,
      fx0 = 6 + Math.sin(T * 1.4) * 14,
      way = Math.cos(T * 1.4) > 0 ? 1 : -1;
    /* peștele: privește încotro înoată; pe uscat dă din coadă */
    const fish = (px0, py0, dir, a) => {
      c.save();
      c.translate(px0, py0);
      c.scale(dir, 1);
      c.rotate(a);
      const tail = Math.sin(T * (o.broken ? 16 : 9)) * 3;
      poly(c, [[-7, 0], [-15, -7 + tail], [-15, 7 + tail]], '#f2702c', 1.6);
      c.beginPath();
      c.ellipse(0, 0, 10, 6.4, 0, 0, 7);
      c.fillStyle = '#ff8f42';
      c.fill();
      c.lineWidth = 1.6;
      c.strokeStyle = INK;
      c.stroke();
      box(c, -2, -5.4, 3, 10.8, '#fff');
      circ(c, 5.5, -1.5, 1.7, INK, 0);
      c.restore();
    };
    rr(c, x, y, w, h, 5, o.broken ? 'rgba(215,241,247,.55)' : '#d7f1f7', 0);
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, 5);
    c.clip();
    if (!o.broken) {
      /* apa se mișcă puțin la suprafață */
      const low = o.wear ? 19 : 11;
      c.beginPath();
      c.moveTo(x, h);
      for (let i = 0; i <= 8; i++) c.lineTo(x + (i * w) / 8, y + low + Math.sin(T * 3 + i * 0.9) * 1.4);
      c.lineTo(w / 2, h);
      c.fillStyle = '#58bbdf';
      c.fill();
      box(c, x, y + 32, w, h, 'rgba(30,90,150,.16)');
    }
    box(c, x, h / 2 - 10, w, 10, '#eed59d');
    c.strokeStyle = o.broken ? '#6f9a5e' : '#3f9a55';
    c.lineWidth = 3.4;
    c.lineCap = 'round';
    for (const [q, t] of [[-27, 24], [-21, 17], [27, 14]]) {
      const s = Math.sin(T * 2 + q) * 3;
      c.beginPath();
      c.moveTo(q, h / 2 - 8);
      if (o.broken) c.quadraticCurveTo(q + 4, h / 2 - 16, q + 12, h / 2 - 11);
      else c.quadraticCurveTo(q - s, h / 2 - 8 - t / 2, q + s, h / 2 - 8 - t);
      c.stroke();
    }
    c.lineCap = 'butt';
    circ(c, 17, h / 2 - 9, 4, '#b7a7a0', 0);
    if (o.broken) {
      cracks(c, -4, -6, 40, 11, '#6c93a5');
      poly(c, [[-14, y - 2], [12, y - 2], [4, y + 16], [-5, y + 8]], '#b9dbe6', 0);
    } else {
      fish(fx0, 5, way, 0);
      c.fillStyle = 'rgba(255,255,255,.75)';
      for (let i = 0; i < 3; i++) {
        const up = (T * 12 + i * 9) % 26;
        c.beginPath();
        c.arc(-24 + i * 3 + Math.sin(T * 4 + i) * 1.5, 12 - up, 1.7, 0, 7);
        c.fill();
      }
      poly(c, [[x + 6, y + 4], [x + 15, y + 4], [x + 9, h / 2 - 8], [x + 6, h / 2 - 8]], 'rgba(255,255,255,.45)', 0);
      if (o.wear) cracks(c, 22, -12, 15, 6, '#5b8396');
    }
    c.restore();
    /* peștele a rămas cu bine într-un borcan: e un joc vesel */
    if (o.broken) {
      rr(c, -13, -1, 28, 23, 6, '#bfe8f4', 2);
      box(c, -11.5, 5, 25, 15, '#58bbdf');
      c.save();
      c.scale(0.72, 0.72);
      fish(1, 17, 1, 0);
      c.restore();
      rr(c, -10, -4, 22, 5, 2, '#e4706a', 1.6);
    }
    rr(c, x, y, w, h, 5, null);
    if (!o.broken) lit(c, x - 1, y - 2, w + 2, 7, 3, '#4d5a75', 0.3);
  },
  ball(c, r, _, o) {
    circ(c, 0, 0, r, '#f2726a', 0);
    c.save();
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    c.clip();
    c.fillStyle = '#ffd873';
    c.beginPath();
    c.ellipse(0, 0, r * 0.36, r, 0, 0, 7);
    c.fill();
    c.fillStyle = '#fff3df';
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, -r);
      c.quadraticCurveTo(s * r * 1.05, 0, 0, r);
      c.quadraticCurveTo(s * r * 1.9, 0, 0, -r);
      c.fill();
    }
    c.restore();
    if (o.wear) {
      /* petic în cruce */
      c.save();
      c.rotate(0.6);
      rr(c, -3, -20, 9, 19, 3, '#f0b98c', 1.4);
      rr(c, -8, -15, 19, 9, 3, '#f6c79c', 1.4);
      c.restore();
    }
    circ(c, 0, 0, r, null, 3);
  },
  balloons(c, w, h, o) {
    const colors = ['#e4483a', '#ffc93c', '#4fb3d9'];
    [[-14, -36], [4, -45], [18, -33]].forEach(([bx, by], i) => {
      /* în mers, aerul le împinge spre spate */
      const s = Math.sin(T * 1.8 + i * 2) * 2.5 - Math.max(0, Math.min(1, V / 560)) * (mode === 'drive' ? 13 : 0),
        popped = o.wear && i === 2;
      c.strokeStyle = INK;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(0, -h / 2);
      c.quadraticCurveTo(bx * 0.2, by * 0.8, popped ? 24 : bx + s, popped ? -20 : by + 11);
      c.stroke();
      if (popped) return poly(c, [[20, -23], [28, -25], [25, -20], [30, -15], [23, -17]], colors[i], 1.5);
      c.beginPath();
      c.ellipse(bx + s, by, 10, 12, 0, 0, 7);
      c.fillStyle = colors[i];
      c.fill();
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.65)';
      c.beginPath();
      c.ellipse(bx + s - 4, by - 5, 2, 3.6, 0.5, 0, 7);
      c.fill();
    });
    lit(c, -w / 2, -h / 2, w, h, 4, '#e9b0d2');
    /* panglica și funda */
    box(c, -w / 2 + 2, -4, w - 4, 9, '#fff3df');
    box(c, -w / 2 + 2, 2.5, w - 4, 2.5, 'rgba(43,34,51,.12)');
    poly(c, [[0, 0], [-12, -7], [-12, 7]], '#e4706a', 1.6);
    poly(c, [[0, 0], [12, -7], [12, 7]], '#e4706a', 1.6);
    circ(c, 0, 0, 3.5, '#f7958e', 1.6);
    if (o.wear) line(c, [[-w / 2 + 2, 11], [-14, 14], [-18, 18]], 1.8, DARK);
  },
  /* pisica nu se strică: când e zgâlțâită, se zburlește și se supără */
  cat(c, w, h, o) {
    const cross = o.wear,
      wide = (o.squash || 0) > 0.03,
      tail = Math.sin(T * (cross ? 6 : 2)) * 6;
    const FUR = '#f39c45',
      LIGHT = '#ffc184',
      STRIPE = '#d47426';
    c.lineCap = 'round';
    for (const [lw, color] of [[cross ? 13 : 10, INK], [cross ? 8 : 5.5, FUR]]) {
      c.strokeStyle = color;
      c.lineWidth = lw;
      c.beginPath();
      c.moveTo(-17, 6);
      c.quadraticCurveTo(-34, 0, -27 + tail, -21);
      c.stroke();
    }
    rr(c, -w / 2 + 2, -h / 2 + 8, w - 10, h - 8, 11, FUR);
    c.strokeStyle = STRIPE;
    c.lineWidth = 3;
    c.beginPath();
    for (const q of [-13, -6, 1]) {
      c.moveTo(q, -4.5);
      c.lineTo(q - 1, 3);
    }
    c.stroke();
    rr(c, -14, h / 2 - 6, 11, 6, 3, LIGHT, 1.8);
    rr(c, 3, h / 2 - 6, 11, 6, 3, LIGHT, 1.8);
    for (const [a, b, d] of [[[1, -13], [2, -27], [11, -18]], [[13, -18], [22, -26], [23, -12]]]) poly(c, [a, b, d], FUR, 2.4);
    circ(c, 12, -6, 13, FUR, 2.6);
    c.fillStyle = LIGHT;
    c.beginPath();
    c.ellipse(13, -1, 7.5, 5, 0, 0, 7);
    c.fill();
    line(c, [[12, -18], [12, -13]], 2.6, STRIPE);
    const blink = (o.full && !(o.fly > 0) && !o.walk && !(o.land > 0)) || (!wide && T % 4.1 < 0.14);
    for (const q of [7.5, 17.5]) {
      if (blink) line(c, [[q - 2.5, -7], [q + 2.5, -7]], 1.8, INK);
      else {
        circ(c, q, -7, wide ? 3.8 : 3, wide ? '#fff' : '#d8ee9a', 1.3);
        box(c, q - 0.9, -9, 1.8, 4, INK);
      }
      if (cross && !blink) line(c, [[q - 3.5, q < 10 ? -12 : -9.5], [q + 3.5, q < 10 ? -9.5 : -12]], 2, INK);
    }
    poly(c, [[11, -3], [14.6, -3], [12.8, -1]], '#d9566a', 0);
    c.lineWidth = 1.4;
    c.strokeStyle = INK;
    c.beginPath();
    if (cross) {
      c.moveTo(9, 3);
      c.quadraticCurveTo(12.8, 0, 16.5, 3);
    } else {
      c.moveTo(9.5, 1);
      c.quadraticCurveTo(11.5, 3, 12.8, 0.6);
      c.quadraticCurveTo(14.4, 3, 16.4, 1);
    }
    c.moveTo(20, -1);
    c.lineTo(28, -3);
    c.moveTo(20, 1.5);
    c.lineTo(28, 2);
    c.stroke();
    c.lineCap = 'butt';
  },
  mattress(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    lit(c, x, y, w, h, 9, '#c4dff6', 0.6, 0.12);
    c.fillStyle = '#e4706a';
    for (let q = x + 10; q < w / 2 - 12; q += 24) c.fillRect(q, y + 2, 8, h - 4);
    c.strokeStyle = 'rgba(75,115,160,.6)';
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(x + 4, y + 7);
    c.lineTo(w / 2 - 4, y + 7);
    c.moveTo(x + 4, h / 2 - 7);
    c.lineTo(w / 2 - 4, h / 2 - 7);
    c.stroke();
    box(c, x + 8, y + 2, w - 16, 3, 'rgba(255,255,255,.55)');
    if (o.wear) {
      /* a sărit un arc */
      c.strokeStyle = INK;
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(30, y + 2);
      for (let i = 0; i < 4; i++) c.lineTo(i % 2 ? 26 : 36, y - 3 - i * 4);
      c.stroke();
      poly(c, [[24, y + 1], [30, y + 7], [38, y + 1]], '#f6ecd2', 1.6);
    }
  },
  lamp(c, w, h, o) {
    const y = -h / 2;
    box(c, -3, y + 26, 6, h - 32, INK);
    box(c, -1.6, y + 28, 2, h - 38, '#8f7f9c');
    lit(c, -13, h / 2 - 9, 26, 9, 4, '#7b6789', 0.3);
    if (!o.broken) {
      c.globalAlpha *= 0.55 + (o.wear ? Math.sin(T * 5) * 0.25 : 0);
      c.drawImage(glow('#ffe9a0'), -34, y - 16, 68, 68);
      c.globalAlpha = 1;
    } else line(c, [[0, y + 27], [2, y + 16], [-3, y + 12]], 2.5, '#8f7f9c');
    const shade0 = o.broken
      ? [[-7, y], [1, y + 1], [-1, y + 9], [5, y + 14], [1, y + 21], [6, y + 30], [-13, y + 30]]
      : [[-7, y], [7, y], [13, y + 30], [-13, y + 30]];
    poly(c, shade0, o.broken ? '#a59478' : '#ffd873', 3);
    if (o.broken) line(c, [[-10, y + 24], [-3, y + 20]], 1.6, INK);
    else {
      poly(c, [[-6, y + 2], [-3, y + 2], [-6, y + 28], [-11, y + 28]], 'rgba(255,255,255,.55)', 0);
      poly(c, [[5, y + 2], [6.5, y + 2], [11.5, y + 28], [7, y + 28]], 'rgba(160,90,20,.25)', 0);
      if (o.wear) line(c, [[3, y + 3], [-1, y + 11], [4, y + 17], [1, y + 24]], 1.8, INK);
    }
  },
  plant(c, w, h, o) {
    [-0.95, 0.95, -0.45, 0.45, 0].forEach((a, i) => {
      const bent = o.wear && i === 1;
      c.save();
      c.translate(0, 4);
      c.rotate(a + (bent ? 0.9 : 0) + Math.sin(T * 1.6 + i) * 0.03);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-10, -17, 0, -33);
      c.quadraticCurveTo(10, -17, 0, 0);
      c.fillStyle = bent ? '#a8b25a' : i < 2 ? '#3f8a50' : i < 4 ? '#4fa25c' : '#66b86a';
      c.fill();
      c.lineWidth = 2;
      c.strokeStyle = INK;
      c.stroke();
      line(c, [[0, -3], [0, -26]], 1.4, 'rgba(255,255,255,.4)');
      c.restore();
    });
    poly(c, [[-13, 6], [13, 6], [10, h / 2], [-10, h / 2]], '#d9643a');
    poly(c, [[5, 8], [11, 8], [8.5, h / 2 - 2], [3, h / 2 - 2]], 'rgba(80,20,10,.2)', 0);
    lit(c, -15, 1, 30, 8, 2.5, '#ea7a4e', 0.35);
    if (o.wear) line(c, [[-6, 9], [-2, 15], [-6, 19], [-1, h / 2 - 1]], 2, INK);
  },
  piano(c, w, h, o) {
    const x = -w / 2,
      y = -h / 2;
    for (const q of [x + 5, w / 2 - 17]) lit(c, q, h / 2 - 10, 12, 10, 3, '#4d2c25', 0.2);
    lit(c, x, y, w, h - 7, 6, '#74473a', 0.25, 0.18);
    /* rama de sus, cu un ornament și note */
    lit(c, x + 14, y + 7, w - 28, 18, 4, '#8a5747', 0.25);
    box(c, -17, y + 5, 34, 18, '#fff8e6');
    for (const q of [0, 1, 2]) box(c, -14, y + 9 + q * 4, 28, 1, 'rgba(43,34,51,.4)');
    for (const [q, r] of [[-9, 12], [-1, 15], [7, 11]]) circ(c, q, y + r, 1.9, INK, 0);
    /* claviatura */
    rr(c, x + 5, y + 30, w - 10, 16, 2, '#fff', 2.4);
    box(c, x + 7, y + 42, w - 14, 2.5, '#d9d2dc');
    c.fillStyle = 'rgba(43,34,51,.4)';
    for (let q = x + 13; q < w / 2 - 8; q += 7) c.fillRect(q, y + 31, 1, 14);
    c.fillStyle = INK;
    for (let i = 0, q = x + 11; q < w / 2 - 12; q += 7, i++) if (i % 7 !== 2 && i % 7 !== 6) c.fillRect(q, y + 31, 4, 8.5);
    box(c, x + 4, y + 47, w - 8, 4, 'rgba(43,34,51,.3)');
    lit(c, x + 20, y + 54, w - 40, 14, 3, '#69402f', 0.15);
    if (o.wear) {
      box(c, 20, y + 31, 13, 13, INK);
      poly(c, [[34, y + 26], [41, y + 23], [44, y + 33], [38, y + 35]], '#fff', 1.6);
      line(c, [[x + 8, y + 52], [x + 17, y + 58], [x + 13, y + 64], [x + 24, y + 72]], 2.2, INK);
    }
  },
};
for (const k in IT) IT[k].draw = ART[k];
/* desenează un obiect, cu mijlocul în (0, 0) */
const paintItem = (c, d, o) => {
  d.draw(c, d.r || d.w, d.h, o);
  if (o.extra) extraMark(c, d);
};
