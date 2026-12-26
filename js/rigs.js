/*
  rigs.js: cum arată cele 5 mașini, câte una pentru fiecare zonă, și vopselele lor.
  Cifrele lor (lungime, roți, putere) sunt în config.js, la trucks. Ce se mișcă la ele (roți, șofer, umbră) e în truck.js.
  Totul e în sistemul mașinii: x = 0 la mijloc, y = 0 la podea, minus = în sus. CAB = peretele din spate al cabinei.

  La fiecare mașină:
    cab(c)   conturul cabinei         glass(c)  conturul geamului
    seat     cu cât e mutat șoferul   toy       unde stă figurina, față de CAB
    lamp     unde e farul, față de CAB
    under(c) ce e sub podea           behind(c) ce se vede în spatele mărfii
    trim(c, P) ce are cabina în plus  side(c, P) peretele din fața mărfii
*/
const path = (c, pts) => {
  /* [x, y] = linie, [x1, y1, x, y] = curbă */
  c.beginPath();
  pts.forEach((p, i) => (!i ? c.moveTo(CAB + p[0], p[1]) : p.length > 2 ? c.quadraticCurveTo(CAB + p[0], p[1], CAB + p[2], p[3]) : c.lineTo(CAB + p[0], p[1])));
  c.closePath();
};
const chrome = (name, x0, y0, x1, y1) => grad('chrome' + name, x0, y0, x1, y1, '#ffffff', '#aeb4c4', '#eef1f6', '#7f8497');
/* un far mare, cu lumină în jur */
function headlamp(c, x, y, r = 8) {
  c.drawImage(glow('#ffe9a0'), x - 26, y - 26, 52, 52);
  circ(c, x, y, r, '#ffe28a', 2.5);
  circ(c, x - 2, y - 2, r * 0.38, '#fffbe6', 0);
}
/* aripa de peste o roată */
function arch(c, x, top, color, half = 37) {
  c.beginPath();
  c.moveTo(x - half, 15);
  c.quadraticCurveTo(x - half + 6, top, x - half + 21, top);
  c.lineTo(x + half - 21, top);
  c.quadraticCurveTo(x + half - 6, top, x + half, 15);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  c.lineWidth = 1.8;
  c.strokeStyle = INK;
  c.stroke();
}
const doorLine = (c, x, top, low = -8) => {
  line(c, [[CAB + x, top], [CAB + x, low]], 1.3, 'rgba(8,6,16,.6)');
  line(c, [[CAB + x + 1.2, top], [CAB + x + 1.2, low]], 0.8, 'rgba(255,255,255,.25)');
};
function mirror(c, x, y) {
  line(c, [[CAB + x, y + 14], [CAB + x + 8, y + 8]], 3, INK);
  rr(c, CAB + x + 5, y - 4, 8, 19, 3, '#3b3347', 2);
}
const bedW = () => BED1 - BED0;
/* un perete lateral simplu; from și to = culorile lui */
function plainSide(c, name, from, to, band) {
  rr(c, BED0 - 4, -8, bedW() + 8, 20, 3, grad('side' + name, 0, -8, 0, 12, from, to), 3);
  c.fillStyle = band;
  c.fillRect(BED0 + 5, 0, bedW() - 11, 5);
  c.fillStyle = 'rgba(255,255,255,.35)';
  c.fillRect(BED0 + 5, 0, bedW() - 11, 1.6);
  c.fillStyle = 'rgba(43,34,51,.35)';
  for (let x = BED0 + 46; x < BED1 - 10; x += 48) c.fillRect(x, -6, 2, 16);
  for (let x = BED0 + 14; x < BED1; x += 88) rr(c, x, 6.5, 9, 4, 1.5, '#ffab3d', 1);
}
function tankAndPipe(c, x = -36, wide = 62) {
  rr(c, x, 14, wide, 24, 8, grad('tank', 0, 14, 0, 38, '#cfd4da', '#8c8a99'), 3);
  c.fillStyle = INK;
  c.fillRect(x + 14, 15, 3, 22);
  c.fillRect(x + wide - 17, 15, 3, 22);
  rr(c, BED0 - 19, 22, 42, 8, 3, '#8c8a99', 2.5);
  rr(c, BED0 - 3, 16, 5, 26, 2, '#3b3347', 2); // apărătoarea de noroi
}

const RIG_ART = {
  /* ---------- Orașul: camioneta roșie de mutări ---------- */
  city: {
    seat: [0, 0],
    toy: [92, -54],
    lamp: [99, -22],
    cab: (c) => path(c, [[0, 14], [0, -99], [1, -108, 11, -108], [58, -108], [68, -107, 74, -96], [90, -56], [105, -52, 105, -38], [105, 14]]),
    glass: (c) => path(c, [[27, -98], [58, -98], [63, -97, 65, -92], [79, -56], [27, -56]]),
    under: (c) => tankAndPipe(c),
    trim(c, P) {
      doorLine(c, 20, -100);
      doorLine(c, 79, -56, -18);
      rr(c, CAB + 26, -48, 14, 5, 2.5, '#f0f2f3', 2);
      for (let i = 0; i < 4; i++) rr(c, CAB + 6, -88 + i * 9, 9, 4, 2, P.deep, 0);
      mirror(c, 80, -80);
      headlamp(c, CAB + 99, -22);
      rr(c, CAB + 97, -9, 9, 6, 2, '#ff9d3c', 1.8);
      arch(c, AX[1], -9, mix(P.base, P.deep, 0.6));
    },
    bumper: (c) => rr(c, CAB + 84, 5, 28, 13, 5, grad('bumper', 0, 5, 0, 18, '#f4f6f7', '#a9adb8'), 3),
    side: (c, P) => plainSide(c, 'city', '#ffffff', '#cfd4da', P.base),
  },

  /* ---------- Noaptea: tirul înalt, cu crom și neoane ---------- */
  night: {
    seat: [17, -16],
    toy: [60, -134],
    lamp: [94, -16],
    cab: (c) => path(c, [[0, 14], [0, -122], [2, -134, 16, -134], [66, -132], [84, -130, 88, -112], [98, -50], [103, -44, 103, -34], [103, 14]]),
    glass: (c) => path(c, [[42, -112], [76, -112], [82, -111, 83, -104], [90, -66], [42, -66]]),
    under(c) {
      /* neonul de sub mașină, rezervoarele cromate */
      const glowing = c.createLinearGradient(0, 14, 0, 46);
      glowing.addColorStop(0, 'rgba(255,70,190,.75)');
      glowing.addColorStop(1, 'rgba(90,60,255,0)');
      c.fillStyle = glowing;
      c.fillRect(BED0 - 6, 18, FRONT - BED0 - 4, 28);
      for (const x of [-46, 6]) rr(c, x, 14, 48, 24, 11, chrome('tank', 0, 14, 0, 38), 3);
      rr(c, BED0 - 4, 16, 5, 28, 2, '#241e36', 2);
    },
    behind(c) {
      /* perete înalt în spatele cabinei, cu lumini */
      rr(c, CAB - 13, -118, 9, 120, 3, chrome('pipe', CAB - 13, 0, CAB - 4, 0), 2.5);
      rr(c, CAB - 15, -128, 13, 12, 4, chrome('cap', CAB - 15, 0, CAB - 2, 0), 2.5);
    },
    trim(c, P) {
      /* cabina de dormit cu hubloul ei */
      rr(c, CAB + 7, -112, 24, 20, 8, '#2a2f55', 2.5);
      circ(c, CAB + 14, -105, 2.2, '#ffe9a0', 0);
      circ(c, CAB + 22, -99, 1.5, '#ffe9a0', 0);
      doorLine(c, 36, -122);
      rr(c, CAB + 42, -58, 15, 5, 2.5, '#f0f2f3', 2);
      mirror(c, 84, -96);
      /* parasolarul și lumânările de pe acoperiș */
      poly(c, [[CAB + 40, -122], [CAB + 84, -122], [CAB + 97, -108], [CAB + 42, -113]], P.deep, 2.5);
      for (let i = 0; i < 5; i++) {
        c.drawImage(glow('#ffab3d'), CAB + 6 + i * 15, -152, 26, 26);
        rr(c, CAB + 14 + i * 15, -140, 9, 6, 2.5, '#ffc061', 2);
      }
      /* linia de neon și treptele */
      line(c, [[CAB + 3, -4], [CAB + 78, -4]], 7, 'rgba(76,240,255,.3)');
      line(c, [[CAB + 3, -4], [CAB + 78, -4]], 2.6, '#8ff7ff');
      /* grila cromată */
      for (let i = 0; i < 5; i++) rr(c, CAB + 87, -47 + i * 5.4, 15, 3.2, 1.4, '#f4f6fa', 1.2);
      headlamp(c, CAB + 94, -13, 7);
      arch(c, AX[1], -11, '#dfe3ec');
      line(c, [[AX[1] - 18, -7], [AX[1] + 18, -7]], 2.5, 'rgba(255,255,255,.9)');
    },
    bumper: (c) => rr(c, CAB + 76, 3, 32, 17, 5, chrome('bumper', 0, 3, 0, 20), 3),
    side(c, P) {
      rr(c, BED0 - 4, -8, bedW() + 8, 20, 3, grad('sidenight', 0, -8, 0, 12, '#4a4274', '#241e42'), 3);
      line(c, [[BED0 + 4, 2], [BED1 - 4, 2]], 8, 'rgba(255,79,190,.32)');
      line(c, [[BED0 + 4, 2], [BED1 - 4, 2]], 2.8, '#ff9ede');
      for (let x = BED0 + 12; x < BED1 - 4; x += 30) rr(c, x, 6.5, 8, 4, 1.5, '#ffab3d', 1);
      rr(c, BED0 - 4, -8, bedW() + 8, 4, 2, P.base, 0);
    },
  },

  /* ---------- Pădurile: camionul lung de bușteni, cu bot ---------- */
  forest: {
    seat: [-6, -8],
    toy: [120, -68],
    lamp: [138, -36],
    cab: (c) => path(c, [[0, 14], [0, -114], [1, -120, 8, -120], [60, -120], [68, -120, 71, -112], [82, -70], [126, -66], [142, -64, 145, -50], [147, 14]]),
    glass: (c) => path(c, [[20, -108], [57, -108], [61, -107, 63, -102], [72, -66], [20, -66]]),
    under(c) {
      tankAndPipe(c, -90, 70);
      rr(c, 8, 14, 46, 22, 4, '#6b4a33', 3); // lada cu scule
      circ(c, 31, 25, 3, '#ffc93c', 1.5);
    },
    behind(c) {
      /* țăruși de fier, ca să nu fugă buștenii în lături */
      for (let x = BED0 + 34; x < BED1; x += 74) {
        line(c, [[x, 4], [x, -64]], 9, INK);
        line(c, [[x, 4], [x, -62]], 4.5, '#8c8a99');
        line(c, [[x - 1, 0], [x - 1, -60]], 1.4, 'rgba(255,255,255,.6)');
      }
      /* grilajul dintre marfă și cabină */
      line(c, [[CAB - 5, 4], [CAB - 5, -104]], 7, INK);
      line(c, [[CAB - 5, 4], [CAB - 5, -102]], 3, '#a7a1b0');
    },
    trim(c, P) {
      doorLine(c, 14, -112);
      doorLine(c, 78, -70, -14);
      rr(c, CAB + 20, -57, 14, 5, 2.5, '#f0f2f3', 2);
      mirror(c, 72, -92);
      /* capota cu nervuri și grila mare */
      line(c, [[CAB + 84, -58], [CAB + 128, -55]], 2, 'rgba(43,34,51,.5)');
      for (let i = 0; i < 5; i++) rr(c, CAB + 92 + i * 7, -48, 3, 20, 1.5, P.deep, 0);
      rr(c, CAB + 133, -54, 13, 46, 4, '#3b3347', 2.5);
      for (let i = 0; i < 6; i++) c.fillStyle = '#c9ccd6', c.fillRect(CAB + 135, -50 + i * 7, 9, 2.6);
      headlamp(c, CAB + 126, -24, 8);
      /* suportul cu proiectoare de pe acoperiș */
      rr(c, CAB + 8, -128, 56, 6, 2, '#3a3842', 2.5);
      for (let i = 0; i < 4; i++) circ(c, CAB + 15 + i * 14, -133, 6, '#ffeeb0', 2.5);
      /* toba verticală, cu căpăcel */
      rr(c, CAB + 80, -112, 8, 50, 3, '#8c8a99', 2.5);
      rr(c, CAB + 77, -119, 14, 8, 3, '#5a5069', 2.5);
      arch(c, AX[1], -14, mix(P.base, P.deep, 0.6), 42);
      /* un brad pictat pe ușă */
      for (const [y, w] of [[-44, 7], [-37, 10], [-30, 13]]) poly(c, [[CAB + 52 - w, y + 10], [CAB + 52, y - 3], [CAB + 52 + w, y + 10]], '#fff3df', 0);
    },
    bumper(c) {
      /* bara de protecție, din țeavă */
      rr(c, CAB + 128, 4, 26, 14, 4, '#5a5069', 3);
      line(c, [[CAB + 151, 8], [CAB + 151, -42]], 7, INK);
      line(c, [[CAB + 151, 8], [CAB + 151, -41]], 3, '#d9d3cc');
      for (const y of [-34, -12]) line(c, [[CAB + 144, y], [CAB + 151, y]], 4, INK);
    },
    side(c) {
      /* scânduri groase */
      rr(c, BED0 - 4, -8, bedW() + 8, 20, 3, grad('sidewood', 0, -8, 0, 12, '#c98f56', '#8a5a34'), 3);
      c.fillStyle = 'rgba(60,34,20,.4)';
      c.fillRect(BED0 - 2, 1, bedW() + 4, 1.8);
      for (let x = BED0 + 26; x < BED1; x += 74) {
        rr(c, x, -12, 16, 27, 3, '#5a5069', 2.5);
        circ(c, x + 8, -5, 1.6, '#d9d3cc', 0);
        circ(c, x + 8, 8, 1.6, '#d9d3cc', 0);
      }
    },
  },

  /* ---------- Iarna: șenilata cu lamă de zăpadă ---------- */
  winter: {
    track: true,
    seat: [0, -8],
    toy: [90, -58],
    lamp: [89, -34],
    cab: (c) => path(c, [[0, 14], [0, -112], [2, -124, 16, -124], [52, -124], [66, -124, 74, -112], [92, -62], [98, -56, 98, -46], [96, -6], [86, 14]]),
    glass: (c) => path(c, [[14, -112], [50, -112], [58, -112, 63, -104], [80, -62], [14, -62]]),
    under() {},
    behind(c) {
      /* rola de cauciuc care netezește zăpada în urmă */
      line(c, [[BED0 - 4, 10], [BED0 - 24, 34]], 7, INK);
      line(c, [[BED0 - 4, 10], [BED0 - 24, 34]], 3, '#ffc93c');
      circ(c, BED0 - 26, 40, 11, '#5a5069', 3);
      circ(c, BED0 - 26, 40, 4, '#c9ccd6', 2);
    },
    trim(c, P) {
      doorLine(c, 9, -106);
      line(c, [[CAB + 44, -112], [CAB + 52, -62]], 3, INK);
      rr(c, CAB + 16, -53, 14, 5, 2.5, '#f0f2f3', 2);
      mirror(c, 82, -84);
      /* girofarul și proiectoarele */
      c.drawImage(glow('#ff9d3c'), CAB - 2, -156, 44, 44);
      rr(c, CAB + 13, -136, 15, 12, 5, '#ff9d3c', 2.5);
      for (const x of [44, 60]) circ(c, CAB + x, -129, 6.5, '#ffeeb0', 2.5);
      headlamp(c, CAB + 88, -36, 7);
      /* un fulg pictat pe ușă */
      c.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        line(c, [[CAB + 48 - Math.cos(a) * 11, -30 - Math.sin(a) * 11], [CAB + 48 + Math.cos(a) * 11, -30 + Math.sin(a) * 11]], 3, '#ffffff');
      }
      c.lineCap = 'butt';
      rr(c, CAB + 2, -6, 92, 9, 3, mix(P.base, P.deep, 0.6), 2.5);
    },
    bumper(c) {
      /* brațele și lama */
      line(c, [[CAB + 82, 16], [CAB + 112, 22]], 9, INK);
      line(c, [[CAB + 82, 16], [CAB + 112, 22]], 4, '#ffc93c');
      c.beginPath();
      c.moveTo(CAB + 122, -26);
      c.quadraticCurveTo(CAB + 98, 8, CAB + 126, 46);
      c.lineTo(CAB + 116, 46);
      c.quadraticCurveTo(CAB + 88, 8, CAB + 114, -28);
      c.closePath();
      c.fillStyle = '#ffc93c';
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      line(c, [[CAB + 119, -20], [CAB + 104, 8], [CAB + 120, 40]], 2, 'rgba(255,255,255,.7)');
    },
    side(c, P) {
      plainSide(c, 'winter', '#fbfdff', '#b9d2e4', P.base);
      /* dungi galbene de avertizare la capăt */
      c.fillStyle = '#ffc93c';
      for (let i = 0; i < 3; i++) poly(c, [[BED0 + i * 12, 11], [BED0 + 7 + i * 12, -7], [BED0 + 12 + i * 12, -7], [BED0 + 5 + i * 12, 11]], '#ffb52e', 0);
    },
  },

  /* ---------- Litoralul: barca pe roți ---------- */
  coast: {
    hull: true,
    seat: [0, -4],
    toy: [112, -46],
    lamp: [110, -26],
    cab: (c) => path(c, [[0, 14], [0, -108], [2, -112, 8, -112], [66, -112], [72, -112, 73, -106], [84, -48], [147, -44], [140, -10, 112, 14]]),
    glass: (c) => path(c, [[14, -100], [60, -100], [64, -99, 65, -95], [73, -56], [14, -56]]),
    under(c) {
      /* elicea și cârma */
      rr(c, BED0 - 22, 20, 20, 5, 2, '#8c8a99', 2.5);
      for (const y of [12, 33]) {
        c.beginPath();
        c.ellipse(BED0 - 23, y, 4, 10, 0, 0, 7);
        c.fillStyle = '#ffc93c';
        c.fill();
        c.lineWidth = 2.5;
        c.strokeStyle = INK;
        c.stroke();
      }
    },
    behind(c) {
      /* balustrada de pe punte */
      for (let x = BED0 + 12; x < BED1; x += 52) line(c, [[x, 0], [x, -30]], 4.5, INK), line(c, [[x, 0], [x, -29]], 2, '#ffffff');
      line(c, [[BED0 + 4, -30], [BED1, -30]], 5, INK);
      line(c, [[BED0 + 4, -30], [BED1, -30]], 2.4, '#ffffff');
    },
    trim(c, P) {
      /* burta albă a bărcii, cu dungă */
      c.save();
      this.cab(c);
      c.clip();
      c.fillStyle = '#f7fafb';
      c.fillRect(CAB - 2, -22, 160, 40);
      c.fillStyle = P.dark;
      c.fillRect(CAB - 2, -24, 160, 5);
      c.restore();
      this.cab(c);
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      /* acoperișul alb, stegulețul, balustrada din față */
      rr(c, CAB - 5, -118, 86, 9, 4, '#ffffff', 2.5);
      line(c, [[CAB + 8, -118], [CAB + 8, -150]], 3, INK);
      poly(c, [[CAB + 8, -150], [CAB + 32, -143], [CAB + 8, -136]], '#ffc93c', 2);
      for (const x of [98, 120, 138]) line(c, [[CAB + x, -44], [CAB + x, -60]], 3, INK);
      line(c, [[CAB + 86, -60], [CAB + 141, -60]], 3.5, INK);
      doorLine(c, 9, -106, -26);
      /* colacul de salvare */
      circ(c, CAB + 45, -36, 12, '#ff5a45', 2.5);
      c.strokeStyle = '#fff';
      c.lineWidth = 5;
      for (let k = 0; k < 4; k++) {
        c.beginPath();
        c.arc(CAB + 45, -36, 9, k * 1.571 + 0.45, k * 1.571 + 1);
        c.stroke();
      }
      circ(c, CAB + 45, -36, 5.5, P.base, 2.5);
      headlamp(c, CAB + 112, -30, 7);
    },
    bumper(c) {
      /* ancora */
      line(c, [[CAB + 128, -18], [CAB + 128, 2]], 3.5, INK);
      c.beginPath();
      c.arc(CAB + 128, -3, 7, 0.2, 2.94);
      c.lineWidth = 3.5;
      c.strokeStyle = INK;
      c.stroke();
      circ(c, CAB + 128, -20, 2.6, '#c9ccd6', 2);
    },
    side(c, P) {
      /* coca, tăiată pentru roți */
      c.beginPath();
      c.moveTo(BED0 - 8, -10);
      c.lineTo(BED1 + 8, -10);
      c.lineTo(BED1 + 8, 20);
      c.lineTo(BED0 + 14, 20);
      c.quadraticCurveTo(BED0 - 6, 16, BED0 - 8, -10);
      c.closePath();
      c.fillStyle = grad('hull', 0, -10, 0, 20, '#ffffff', '#cbdde6');
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = P.base;
      c.fillRect(BED0 - 10, -10, bedW() + 22, 8);
      c.fillStyle = P.dark;
      c.fillRect(BED0 - 10, 0, bedW() + 22, 3);
      c.restore();
      c.lineWidth = 3;
      c.strokeStyle = INK;
      c.stroke();
      /* cauciucuri vechi, atârnate pe margine */
      for (let x = BED0 + 40; x < BED1 - 10; x += 84) circ(c, x, 6, 8, '#3b3347', 2.5), circ(c, x, 6, 3.4, '#dfe9ee', 2);
    },
  },
};

/* ---------- vopselele ----------
   Culoarea trece dintr-un ton în altul; „art” din config.js pune și un model peste ea */
function paintFill(c, P) {
  if (!P.to) return grad('cab' + P.id + rigId, CAB, -108, CAB + 80, 20, P.light, P.base, P.base, P.dark);
  return grad('cab' + P.id + rigId, CAB, -115, CAB + 90, 20, P.light, P.base, mix(P.base, P.to, 0.5), P.to);
}
const PAINT_ART = {
  /* slime care curge de sus */
  drip(c, P) {
    c.fillStyle = P.light;
    c.beginPath();
    c.moveTo(CAB - 2, -140);
    for (let i = 0; i <= 11; i++) {
      const x = CAB - 2 + i * 14,
        y = -70 + rnd(i + 3) * 42;
      c.lineTo(x, -88);
      c.lineTo(x, y);
      c.arc(x + 4, y, 4, Math.PI, 0, true);
      c.lineTo(x + 8, -84);
    }
    c.lineTo(CAB + 160, -140);
    c.fill();
  },
  neon(c) {
    for (const [y, color] of [[-46, '#3cf3ff'], [-16, '#fff36b']]) {
      line(c, [[CAB - 2, y], [CAB + 34, y], [CAB + 48, y + 12], [CAB + 160, y + 12]], 7, color + '55');
      line(c, [[CAB - 2, y], [CAB + 34, y], [CAB + 48, y + 12], [CAB + 160, y + 12]], 2.4, color);
    }
  },
  metal(c) {
    /* fâșii de lumină, ca pe tablă lustruită */
    for (const [x, w, a] of [[8, 9, 0.5], [22, 3, 0.35], [70, 14, 0.42], [92, 4, 0.3], [124, 8, 0.4]]) poly(c, [[CAB + x, -140], [CAB + x + w, -140], [CAB + x + w - 34, 20], [CAB + x - 34, 20]], `rgba(255,255,255,${a})`, 0);
  },
  camo(c) {
    const tones = ['#3b4f2a', '#a8a75e', '#5d4a2f'];
    for (let i = 0; i < 26; i++) {
      c.fillStyle = tones[i % 3];
      c.beginPath();
      c.ellipse(CAB + rnd(i) * 150, -130 + rnd(i + 40) * 140, 9 + rnd(i + 80) * 12, 5 + rnd(i + 120) * 7, rnd(i + 9) * 3, 0, 7);
      c.fill();
    }
  },
  ice(c) {
    for (let i = 0; i < 16; i++) {
      const x = CAB + rnd(i + 5) * 150,
        y = -125 + rnd(i + 55) * 130,
        q = 8 + rnd(i + 95) * 16;
      poly(c, [[x, y], [x + q, y + q * 0.4], [x + q * 0.3, y + q]], i % 2 ? 'rgba(255,255,255,.55)' : 'rgba(70,150,215,.3)', 0);
    }
  },
  lava(c) {
    /* crăpături prin care se vede lava */
    c.lineJoin = 'round';
    for (let i = 0; i < 8; i++) {
      const pts = [[CAB + i * 21 - 6, -140]];
      for (let k = 1; k < 9; k++) pts.push([CAB + i * 21 - 6 + (rnd(i * 9 + k) - 0.5) * 26, -140 + k * 20]);
      line(c, pts, 7, 'rgba(255,90,30,.45)');
      line(c, pts, 3.4, '#ff7a2a');
      line(c, pts, 1.3, '#ffe28a');
    }
  },
  galaxy(c) {
    for (const [x, y, r, color] of [[30, -40, 44, 'rgba(255,90,190,.5)'], [92, -20, 40, 'rgba(70,170,255,.5)'], [20, -100, 34, 'rgba(120,80,255,.6)']]) {
      const q = c.createRadialGradient(CAB + x, y, 2, CAB + x, y, r);
      q.addColorStop(0, color);
      q.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = q;
      c.fillRect(CAB - 4, -140, 160, 160);
    }
    c.fillStyle = '#fff';
    for (let i = 0; i < 46; i++) {
      c.beginPath();
      c.arc(CAB + rnd(i + 7) * 150, -135 + rnd(i + 77) * 146, 0.6 + rnd(i + 31) ** 4 * 2.2, 0, 7);
      c.fill();
    }
  },
  /* fețe de diamant: triunghiuri mari, fiecare cu altă lumină */
  gem(c) {
    const tones = ['rgba(255,255,255,.75)', 'rgba(150,215,255,.55)', 'rgba(120,140,255,.5)', 'rgba(255,190,245,.5)', 'rgba(190,255,245,.6)'];
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 6; k++) {
        const x = CAB - 6 + i * 28 + (k % 2) * 14,
          y = -140 + k * 27;
        poly(c, [[x, y], [x + 28, y], [x + 14, y + 27]], tones[(i * 2 + k * 3) % 5], 0);
        poly(c, [[x + 28, y], [x + 42, y + 27], [x + 14, y + 27]], tones[(i + k * 2 + 1) % 5], 0);
      }
    c.fillStyle = '#fff';
    for (let i = 0; i < 9; i++) {
      const x = CAB + 8 + rnd(i + 4) * 130,
        y = -120 + rnd(i + 44) * 118;
      c.fillRect(x - 4, y - 0.7, 8, 1.4);
      c.fillRect(x - 0.7, y - 4, 1.4, 8);
    }
  },
  /* negru cu aur, pentru Legendă: valuri de aur și praf strălucitor */
  royal(c) {
    const shine = grad('royal' + rigId, CAB, -120, CAB + 150, 0, '#8f6212', '#ffe9a0', '#d79a25', '#fff2bf', '#a87216');
    for (const [y, tall, w] of [[-104, 13, 2.2], [-72, 17, 3.4], [-12, 9, 2.4]])
      for (const side of [0, 7]) {
        c.beginPath();
        for (let x = -4; x <= 160; x += 4) c.lineTo(CAB + x, y + side + Math.sin(x * 0.052 + y) * tall);
        c.lineWidth = side ? w * 0.4 : w;
        c.strokeStyle = shine;
        c.stroke();
      }
    for (let i = 0; i < 70; i++) {
      c.fillStyle = i % 3 ? '#ffd76a' : '#fff6d8';
      c.beginPath();
      c.arc(CAB + rnd(i + 11) * 156, -136 + rnd(i + 91) * 152, 0.4 + rnd(i + 51) ** 5 * 1.8, 0, 7);
      c.fill();
    }
  },
  holo(c) {
    ['#ff9ecb', '#ffd79a', '#fbffa6', '#a6ffc9', '#9adfff', '#cdb0ff'].forEach((color, i) => {
      for (let k = 0; k < 3; k++) {
        const x = CAB - 60 + i * 14 + k * 84;
        poly(c, [[x + 60, -140], [x + 74, -140], [x + 14, 20], [x, 20]], color + 'b0', 0);
      }
    });
    c.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 14; i++) c.fillRect(CAB + rnd(i + 2) * 145, -120 + rnd(i + 62) * 120, 2.4, 2.4);
  },
};

/* dungile de pe cabină. Pe o vopsea deschisă sunt închise la culoare, ca să se vadă */
function stripes(c, P) {
  const [r, gr, b] = hex(P.base),
    pale = r * 0.3 + gr * 0.59 + b * 0.11 > 190,
    main = pale ? '#5b5268' : '#fff3df',
    kind = lookNow().stripe,
    wide = 160;
  c.fillStyle = main;
  if (kind === 'band') c.fillRect(CAB - 2, -35, wide, 13);
  if (kind === 'twin') for (const y of [-38, -28]) c.fillRect(CAB - 2, y, wide, 6);
  if (kind === 'checks') {
    c.fillRect(CAB - 2, -40, wide, 20);
    c.fillStyle = pale ? '#fff3df' : INK;
    for (let i = 0; i < 16; i++) c.fillRect(CAB - 2 + i * 10, i % 2 ? -40 : -30, 10, 10);
  }
  if (kind === 'bolt') {
    /* un fulger de-a lungul cabinei */
    const zig = [[CAB - 2, -34], [CAB + 40, -42], [CAB + 34, -30], [CAB + 84, -38], [CAB + 78, -26], [CAB + 160, -34], [CAB + 160, -26], [CAB + 64, -15], [CAB + 70, -27], [CAB + 22, -18], [CAB + 27, -30], [CAB - 2, -24]];
    poly(c, zig, pale ? '#3b3458' : '#ffd34f', 0);
    line(c, [...zig, zig[0]], 1.8, pale ? '#ffd34f' : '#fff3df');
  }
  if (kind === 'flames') {
    const front = FRONT + 3;
    for (const [color, k] of [['#e2552a', 1], ['#ffc93c', 0.62]]) {
      /* limbi de foc care pornesc din față spre spate */
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(front, -48 + (1 - k) * 12);
      for (const [x, y] of [[62, -47], [80, -36], [30, -34], [66, -26], [14, -20], [70, -14]]) c.quadraticCurveTo(front - (110 - x) * k * 0.55, -30 + (y + 30) * k * 0.9, front - (110 - x) * k, -30 + (y + 30) * k);
      c.lineTo(front, -10 - (1 - k) * 10);
      c.fill();
    }
  }
  if (kind === 'stars') {
    c.fillStyle = pale ? '#5b5268' : '#3b3458';
    c.fillRect(CAB - 2, -41, wide, 22);
    c.fillStyle = '#ffd34f';
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = (k * Math.PI) / 5,
          q = k % 2 ? 3 : 7;
        c.lineTo(CAB + 9 + i * 18 + q * Math.sin(a), -30 - q * Math.cos(a));
      }
      c.fill();
    }
  }
}

/* lacul: cerul oglindit sus, linia orizontului pe la mijloc, pământul închis jos, plus muchii de tablă */
function gloss(c) {
  const x = CAB - 4,
    w = FRONT - CAB + 16;
  c.fillStyle = grad('sky' + rigId, 0, -136, 0, -44, 'rgba(255,255,255,.42)', 'rgba(255,255,255,.1)', 'rgba(255,255,255,.02)');
  c.fillRect(x, -140, w, 96);
  /* o fâșie de lumină care taie caroseria în diagonală */
  poly(c, [[CAB + 86, -140], [CAB + 108, -140], [CAB + 46, 20], [CAB + 24, 20]], 'rgba(255,255,255,.07)', 0);
  /* linia de talie: umbră, apoi lumină */
  c.fillStyle = grad('belt', 0, -52, 0, -34, 'rgba(8,6,16,0)', 'rgba(8,6,16,.3)', 'rgba(8,6,16,0)');
  c.fillRect(x, -52, w, 18);
  box(c, x, -43.4, w, 1.3, 'rgba(255,255,255,.42)');
  c.fillStyle = grad('low', 0, -34, 0, 18, 'rgba(8,6,16,0)', 'rgba(8,6,16,.2)', 'rgba(8,6,16,.62)');
  c.fillRect(x, -34, w, 54);
  /* muchia din spate, în umbră */
  c.fillStyle = grad('rear', CAB, 0, CAB + 16, 0, 'rgba(8,6,16,.34)', 'rgba(8,6,16,0)');
  c.fillRect(CAB, -140, 16, 160);
  /* îmbinările tablei și nituri */
  box(c, x, -12.5, w, 0.9, 'rgba(8,6,16,.4)');
  box(c, x, -11.6, w, 0.7, 'rgba(255,255,255,.2)');
  for (let k = 0; k < 20; k++) circ(c, CAB + 5 + k * 8, -9, 0.6, 'rgba(8,6,16,.4)', 0);
}
/* ce se vede din îmbunătățiri: covorul pe podea, toba motorului, brațul macaralei */
const MATS = ['', '#3f4248', '#33363c', '#2a2d33', '#23262c', '#1b1d22'];
function upgradeArt(c) {
  const mat = lvl('mat'),
    crane = lvl('crane'),
    eng = lvl('eng');
  if (mat) {
    const high = 1.6 + mat * 0.75;
    rr(c, BED0 + 1, -4 - high * 0.4, bedW() + 2, high + 2.4, 1, MATS[mat], 1.4);
    for (let x = BED0 + 5; x < BED1; x += 9 - mat * 0.7) box(c, x, -4.6 - high * 0.4, 3.4, 1.8, mat > 3 ? '#e2a52e' : '#6b7079');
  }
  if (crane) {
    /* macaraua strânsă în spatele cabinei */
    const h = 58 + crane * 8;
    rr(c, CAB - 12, -h, 7, h, 2, '#e2a52e', 2);
    line(c, [[CAB - 8, -h + 4], [CAB - 8 - 12, -h * 0.55], [CAB - 8, -h * 0.3]], 4, '#b47a18');
    circ(c, CAB - 8.5, -h + 3, 4, '#c6cad2', 1.6);
    for (let i = 0; i < crane; i++) box(c, CAB - 12, -h + 14 + i * 9, 7, 3, 'rgba(18,14,22,.7)');
  }
  if (eng && !RIG_ART[rigId].hull) {
    /* tobe cromate sub cabină: câte una la fiecare două trepte */
    for (let i = 0; i < Math.ceil(eng / 2); i++) {
      rr(c, CAB - 26 - i * 3, 13 + i * 7, 46, 6, 3, eng === 5 ? '#d8a63a' : '#c3c8d1', 1.6);
      circ(c, CAB - 26 - i * 3, 16 + i * 7, 2.6, '#17151b', 1.4);
    }
  }
}

/* ---------- caroseria, aceeași ordine la toate mașinile ---------- */
/* peretele din spate */
function backWall(c, w) {
  rr(c, BED0 - 8, -w, 8, w + 6, 2, grad('back' + w + BED0, BED0 - 8, 0, BED0, 0, '#ffffff', '#cdd2d8'), 3);
  c.fillStyle = paintNow().base;
  c.fillRect(BED0 - 6, -w + 3, 4, 7);
}
/* w = cât de înalt e peretele din spate; 0 = e rabatut și se desenează separat (tailgate.js) */
function body(c, w, mud) {
  const R = RIG_ART[rigId],
    P = paintNow();
  R.behind?.(c);
  /* șasiul și podeaua */
  rr(c, BED0 - 8, 0, FRONT - BED0 + (R.track ? -34 : R.hull ? -70 : 2), 20, 5, grad('frame', 0, 0, 0, 20, '#6d5c69', '#45384a'));
  R.cab(c);
  c.fillStyle = paintFill(c, P);
  c.fill();
  c.save();
  c.clip();
  PAINT_ART[P.art]?.(c, P);
  stripes(c, P);
  gloss(c);
  c.restore();
  R.cab(c);
  c.lineWidth = 1.9;
  c.strokeStyle = mix(P.deep, '#0c0912', 0.6);
  c.lineJoin = 'round';
  c.stroke();
  /* geamul: o gaură prin care se vede șoferul, cu reflexii peste */
  R.glass(c);
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  c.fill();
  c.globalCompositeOperation = 'source-over';
  c.save();
  c.clip();
  c.fillStyle = 'rgba(255,255,255,.26)';
  c.beginPath();
  for (const [a, b] of [[34, 9], [48, 4]]) {
    const x = CAB + a + R.seat[0];
    c.moveTo(x, -114);
    c.lineTo(x + b, -114);
    c.lineTo(x + b - 23, -50);
    c.lineTo(x - 23, -50);
  }
  c.fill();
  c.restore();
  /* geam fumuriu, mai închis sus */
  c.save();
  R.glass(c);
  c.clip();
  c.fillStyle = grad('tint' + rigId, 0, -116, 0, -60, 'rgba(14,20,32,.62)', 'rgba(30,48,64,.16)', 'rgba(20,30,42,.3)');
  c.fillRect(CAB, -140, 160, 120);
  c.restore();
  /* garnitura de cauciuc, cu o muchie de lumină */
  R.glass(c);
  c.lineWidth = 3.6;
  c.strokeStyle = '#141219';
  c.stroke();
  c.lineWidth = 0.8;
  c.strokeStyle = 'rgba(255,255,255,.28)';
  c.stroke();
  R.trim(c, P);
  mud();
  R.bumper(c, P);
  if (w) backWall(c, w);
  /* podeaua, în umbra marfei */
  c.fillStyle = grad('floor', 0, -4, 0, 2, '#9a7248', '#5d4129');
  c.fillRect(BED0, -4, bedW() + 5, 6);
  upgradeArt(c);
}

/* șenilele: banda se înfășoară pe cele două roți și se mișcă odată cu ele */
function drawTrack(ys) {
  const m = WR + 5,
    a = [AX[0], ys[0]],
    b = [AX[1], ys[1]],
    belt = (r) => {
      g.beginPath();
      g.arc(a[0], a[1], r, Math.PI / 2, Math.PI * 1.5);
      g.lineTo(b[0], b[1] - r);
      g.arc(b[0], b[1], r, -Math.PI / 2, Math.PI / 2);
      g.closePath();
    };
  belt(m - 2);
  g.fillStyle = '#26232b';
  g.fill();
  /* roțile mici dintre ele */
  for (let i = 1; i < 5; i++) {
    const u = i / 5;
    circ(g, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + WR - 13, 12, '#8c8a99', 2.5);
    circ(g, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + WR - 13, 4, '#d9d3cc', 1.5);
  }
  AX.forEach((ax, i) => {
    g.save();
    g.translate(ax, ys[i]);
    g.rotate(roll[i]);
    circ(g, 0, 0, WR - 5, '#c9ccd6', 2.5);
    g.fillStyle = '#544a60';
    for (let k = 0; k < 6; k++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.arc(0, -11, 3, 0, 7);
      g.fill();
    }
    circ(g, 0, 0, 5, paintNow().base, 2);
    g.restore();
  });
  belt(m - 3);
  g.lineWidth = 9;
  g.strokeStyle = INK;
  g.stroke();
  g.lineWidth = 5;
  g.strokeStyle = '#3a3842';
  g.stroke();
  /* pintenii */
  g.setLineDash([5, 9]);
  g.lineDashOffset = roll[0] * WR * -1;
  belt(m - 0.5);
  g.lineWidth = 5;
  g.strokeStyle = MUDS[mudKind()][mudStep(wheelMud[0]) > 1 ? 1 : 0];
  if (mudStep(wheelMud[0]) < 1) g.strokeStyle = '#8c8a99';
  g.stroke();
  g.setLineDash([]);
}
