/*
  crossing.js: trecerea la nivel cu calea ferată: șina, trenul, bariera și lămpile ei. Doar desen și sunet.
  Când se închide și se deschide bariera e în route.js (boomStep), iar cifrele în config.js, la boom.

  Șina vine din spate, dintr-un tunel mic, taie drumul și trece prin fața camerei.
  z = cât de departe e un punct de cameră: 1 = pe mijlocul drumului, mai mare = în spate, mai mic = în față.
*/
const RAIL = { at: 118, gauge: 34, eye: [-46, -128], ground: 28, tunnel: 2.3, near: 0.24 };
/* unde se vede pe ecran un punct al șinei: s = stânga-dreapta, up = cât de sus de la pământ */
function railPoint(x, y, s, up, z) {
  const [ex, ey] = RAIL.eye,
    k = 1 / z;
  return [x + ex + (s - ex) * k, y + ey + (RAIL.ground - up - ey) * k];
}
const railX = (q) => q.x + RAIL.at;
/* trenurile: culoarea și ce vagoane trage; la fiecare barieră altul */
const TRAINS = [
  { cab: '#d9412f', band: '#ffd84a', cars: ['#3f78b8', '#3f78b8'], people: 1 },
  { cab: '#f0a92e', band: '#3b3347', cars: ['#8a5a45', '#5c7f6a', '#7a5a86'] },
  { cab: '#2f8f7a', band: '#f4efe4', cars: ['#f4efe4', '#2f8f7a'], people: 1 },
];
const trainOf = (q) => TRAINS[Math.abs(Math.round(q.x / 40)) % TRAINS.length];
const CAR = { long: 1.05, wide: 47, high: 112, step: 1.2 };
/* cât a mers trenul de când a coborât bariera, de la 0 la 1; sub 0 = încă nu vine */
const trainAt = (q) => (boomOpen(q) || !q.runs ? -1 : (q.t - q.up - BOOM.trainWait) / BOOM.trainTime);

/* ---------- șina: ce e în spatele camionului și pe drum ---------- */
function drawRails(q, x, y) {
  const th = TH[L.th],
    P = (s, up, z) => railPoint(x, y, s, up, z);
  const far = RAIL.tunnel,
    edge = 1 / 1.17, // marginea din față a drumului
    back = 1 / 0.86; // marginea din spate
  const strip = (a, b, z0, z1, color, up = 0) => poly(g, [P(a, up, z0), P(b, up, z0), P(b, up, z1), P(a, up, z1)], color, 0);
  /* pământul din spate și pietrișul */
  strip(-140, 140, far, back, tone(th, th.grass[1]));
  const stones = tone(th, th.snow ? '#c9d3dc' : '#9a8f88', 0.8);
  strip(-56, 56, far, back, stones);
  strip(-58, 58, edge, RAIL.near, stones);
  /* traversele */
  for (let i = 0; i < 26; i++) {
    const z = far * 0.92 ** i;
    if (z < RAIL.near || (z < back * 1.03 && z > edge * 0.95)) continue;
    strip(-46, 46, z, z * 0.965, tone(th, '#6b4a38', 0.8));
  }
  /* pe drum: plăci de cauciuc între șine */
  strip(-62, 62, back, edge, '#4b4653');
  strip(-26, 26, back, edge, '#5c5666');
  for (const s of [-RAIL.gauge, RAIL.gauge]) {
    strip(s - 7, s + 7, back, edge, '#2f2a38');
    strip(s - 4.5, s + 4.5, far, RAIL.near, '#8f96a3', 3);
    strip(s - 1.5, s + 2.5, far, RAIL.near, '#e6ebf0', 4);
  }
  /* linia albă de oprire, dinaintea barierei */
  poly(g, [[x - RAIL.at - 46, y + 3], [x - RAIL.at - 37, y + 3], [x - RAIL.at - 31, y + 52], [x - RAIL.at - 42, y + 52]], '#f4f0e6', 0);
  drawPortal(th, P(0, 0, far), 1 / far);
  drawTrain(q, P);
}
/* gura tunelului, din piatră; în pădure, din bușteni */
function drawPortal(th, [x, y], k) {
  const w = 92 * k,
    h = 168 * k,
    stone = tone(th, th.wood ? '#7a5238' : th.b ? '#a3705a' : '#a39a90', 0.9);
  /* dealul de deasupra lui */
  g.beginPath();
  g.moveTo(x - w * 3.1, y + 4);
  g.bezierCurveTo(x - w * 1.9, y - h * 0.1, x - w * 1.7, y - h * 1.32, x, y - h * 1.3);
  g.bezierCurveTo(x + w * 1.7, y - h * 1.32, x + w * 1.9, y - h * 0.1, x + w * 3.1, y + 4);
  g.fillStyle = tone(th, mix(th.grass[0], th.grass[1], 0.6));
  g.fill();
  for (const [s, r] of [[-1.75, 0.42], [-1.35, 0.55], [1.4, 0.55], [1.85, 0.4]]) circ(g, x + w * s, y - w * r * 0.6, w * r, tone(th, th.snow ? '#ffffff' : th.leaf ? th.leaf[0] : th.grass[2]), 0);
  rr(g, x - w, y - h, w * 2, h + 2, [w * 0.5, w * 0.5, 0, 0], stone, 2.5);
  if (th.snow) rr(g, x - w * 1.08, y - h - 4, w * 2.16, 9, 5, '#fff', 0);
  /* bolțari de piatră în jurul gurii */
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i * Math.PI) / 8;
    line(g, [[x + Math.cos(a) * w * 0.72, y - h * 0.4 + Math.sin(a) * h * 0.42], [x + Math.cos(a) * w * 0.96, y - h * 0.4 + Math.sin(a) * h * 0.58]], 1.1, 'rgba(12,9,14,.45)');
  }
  rr(g, x - w * 0.72, y - h * 0.82, w * 1.44, h * 0.82 + 2, [w * 0.7, w * 0.7, 0, 0], '#1d1826', 2);
}

/* ---------- trenul ----------
   Fața fiecărui vagon e o ștampilă, desenată o dată la mărime mare și apoi mărită cât vine spre noi.
   Lateralele, boghiurile și lumina se desenează la fiecare cadru, că se schimbă perspectiva */
function trainFace(kind, i) {
  const cab = i < 0,
    color = cab ? kind.cab : kind.cars[i],
    W2 = CAR.wide,
    H2 = CAR.high + (cab ? 6 : 0);
  return sprite('train' + kind.cab + i, W2 * 2 + 20, H2 + 16, 2.4, (c) => {
    c.translate(W2 + 10, H2 + 10);
    /* boghiul, tampoanele, cupla */
    box(c, -W2 + 6, -16, W2 * 2 - 12, 13, '#16141a');
    for (const s of [-34, 34]) {
      rr(c, s - 5, -13, 10, 13, 2, '#4a4d56', 1.6);
      box(c, s - 5, -13, 3, 13, 'rgba(255,255,255,.3)');
    }
    for (const s of [-27, 27]) {
      circ(c, s, -14, 7, '#2b2a31', 2);
      circ(c, s, -14, 4.6, '#8d929c', 1);
    }
    rr(c, -5, -18, 10, 9, 2, '#6b6f79', 1.6);
    if (cab) {
      /* plugul din față, cu dungi */
      poly(c, [[-42, -12], [42, -12], [34, 1], [-34, 1]], '#2a2930', 2);
      c.save();
      c.clip();
      for (let k = -6; k < 7; k++) poly(c, [[k * 13, 2], [k * 13 + 6, 2], [k * 13 + 15, -13], [k * 13 + 9, -13]], '#e8a92c', 0);
      c.restore();
    }
    /* cutia: laterale puțin rotunjite, acoperiș bombat */
    const shell = () => {
      c.beginPath();
      c.moveTo(-W2 + 3, -18);
      c.lineTo(-W2, -44);
      c.lineTo(-W2 + 3, -H2 + 20);
      c.quadraticCurveTo(-W2 + 7, -H2, 0, -H2);
      c.quadraticCurveTo(W2 - 7, -H2, W2 - 3, -H2 + 20);
      c.lineTo(W2, -44);
      c.lineTo(W2 - 3, -18);
      c.closePath();
    };
    shell();
    const q = c.createLinearGradient(-W2, 0, W2, 0);
    q.addColorStop(0, mix(color, '#fff0d6', 0.3));
    q.addColorStop(0.2, color);
    q.addColorStop(0.75, mix(color, '#0d0b14', 0.25));
    q.addColorStop(1, mix(color, '#0d0b14', 0.5));
    c.fillStyle = q;
    c.fill();
    c.save();
    c.clip();
    if (cab) {
      /* parbriz lat, fumuriu, cu stâlp la mijloc și ștergătoare */
      box(c, -W2, -H2, W2 * 2, 13, 'rgba(12,10,18,.4)');
      const glass = c.createLinearGradient(0, -H2 + 18, 0, -62);
      glass.addColorStop(0, '#93b4c4');
      glass.addColorStop(0.45, '#32465a');
      glass.addColorStop(1, '#141b26');
      rr(c, -40, -H2 + 16, 80, 40, 6, '#121118', 0);
      c.fillStyle = glass;
      for (const s of [-37.5, 2]) {
        c.beginPath();
        c.roundRect(s, -H2 + 18.5, 35.5, 35, 4);
        c.fill();
      }
      poly(c, [[-34, -H2 + 53], [-24, -H2 + 19], [-14, -H2 + 19], [-24, -H2 + 53]], 'rgba(255,255,255,.22)', 0);
      poly(c, [[12, -H2 + 53], [22, -H2 + 19], [26, -H2 + 19], [16, -H2 + 53]], 'rgba(255,255,255,.16)', 0);
      for (const s of [-22, 18]) line(c, [[s, -H2 + 54], [s + 12, -H2 + 30]], 1.4, '#0c0b10');
      /* mecanicul, abia vizibil */
      c.fillStyle = 'rgba(10,9,14,.7)';
      c.beginPath();
      c.arc(20, -H2 + 40, 6, 0, 7);
      c.ellipse(20, -H2 + 55, 12, 9, 0, 0, 7);
      c.fill();
      /* dunga în V și grila */
      poly(c, [[-W2, -58], [0, -46], [W2, -58], [W2, -46], [0, -32], [-W2, -46]], kind.band, 0);
      poly(c, [[-W2, -46], [0, -32], [W2, -46], [W2, -43], [0, -29], [-W2, -43]], 'rgba(12,10,18,.5)', 0);
      rr(c, -13, -29, 26, 9, 2, '#17151b', 1.4);
      for (let k = 0; k < 4; k++) box(c, -11, -27.4 + k * 2, 22, 0.8, '#6d717b');
    } else if (kind.people) {
      /* ușa dintre vagoane și două geamuri luminate */
      rr(c, -13, -88, 26, 70, 3, '#1b1a21', 1.8);
      rr(c, -9, -82, 18, 30, 2, '#f4d58d', 1.4);
      for (const s of [-34, 20]) {
        rr(c, s, -88, 15, 28, 3, '#f4d58d', 1.8);
        box(c, s + 2, -72, 11, 12, 'rgba(60,34,24,.55)');
      }
      box(c, -W2, -48, W2 * 2, 7, kind.band);
    } else {
      /* vagon de marfă: nervuri, scară, rugină */
      for (let s = -40; s < 44; s += 9) {
        box(c, s, -H2 + 12, 3.4, H2 - 30, 'rgba(10,8,14,.3)');
        box(c, s + 3.4, -H2 + 12, 1.2, H2 - 30, 'rgba(255,255,255,.14)');
      }
      for (const s of [-W2 + 5, -W2 + 17]) box(c, s, -96, 1.6, 74, '#c9ccd3');
      for (let k = 0; k < 7; k++) box(c, -W2 + 5, -92 + k * 11, 13, 1.6, '#c9ccd3');
      for (let k = 0; k < 40; k++) box(c, -W2 + rnd(k + i * 9) * W2 * 2, -20 - rnd(k + 50) ** 2 * 90, 1 + rnd(k + 9) * 4, 1 + rnd(k + 5) * 2.4, 'rgba(120,62,30,.4)');
      rr(c, 8, -66, 28, 14, 1.5, 'rgba(255,255,255,.16)', 0);
    }
    /* murdăria de jos */
    const low = c.createLinearGradient(0, -52, 0, -16);
    low.addColorStop(0, 'rgba(20,14,12,0)');
    low.addColorStop(1, 'rgba(20,14,12,.5)');
    c.fillStyle = low;
    c.fillRect(-W2, -52, W2 * 2, 40);
    c.restore();
    shell();
    c.lineWidth = 2;
    c.strokeStyle = mix(color, '#0c0912', 0.72);
    c.stroke();
    if (cab) {
      /* farurile: două jos, unul sus */
      for (const [x, y, r] of [[-31, -27, 6.5], [31, -27, 6.5], [0, -H2 + 8, 4.6]]) {
        circ(c, x, y, r + 1.8, '#1a181f', 1.4);
        circ(c, x, y, r, '#fff6d8', 0);
        circ(c, x - r * 0.25, y - r * 0.25, r * 0.4, '#ffffff', 0);
      }
      for (const x of [-20, 20]) circ(c, x, -24, 2.4, '#d5281f', 1);
    }
    return { w: W2 + 10, h: H2 + 10 };
  });
}
function drawTrain(q, P) {
  const u = trainAt(q);
  /* înainte să iasă, tunelul se luminează */
  if (!boomOpen(q) && q.runs && u > -0.22 && u < 0.05 && !lite) {
    const [x, y] = P(0, 44, RAIL.tunnel);
    g.globalAlpha = Math.min(1, (u + 0.22) * 5);
    g.drawImage(glow('#ffe9b0'), x - 46, y - 46, 92, 92);
    g.globalAlpha = 1;
  }
  if (u < 0 || u > 1) return;
  const kind = trainOf(q),
    n = kind.cars.length,
    lead = RAIL.tunnel - u * (RAIL.tunnel + n * CAR.step + CAR.long);
  /* cât e pe drum, pământul tremură și praful se ridică */
  if (mode === 'drive' && !paused && lead < 1.5) {
    shake = Math.max(shake, 2.6);
    if (fr() < 0.5) {
      const side = fr() < 0.5 ? -1 : 1;
      puff(railX(q) + side * 62, H(railX(q)) - 6 + fr() * 14, side * (60 + fr() * 90), 24 + fr() * 40, 10 + fr() * 9, TH[L.th].snow ? 'snow' : 'dust', 0.8, 0.45);
    }
    if (fr() < 0.28) sparks(railX(q) + (fr() < 0.5 ? -34 : 34), H(railX(q)) + 2, 3, spread(120));
  }
  /* vagoanele, de la ultimul la locomotivă; fiecare se clatină puțin altfel */
  for (let i = n; i >= 0; i--) {
    const front = lead + i * CAR.step,
      sway = Math.sin(T * 8.5 + i * 1.9) * 0.9 + Math.sin(T * 19 + i) * 0.35,
      hop = Math.abs(Math.sin(T * 13 + i * 2.3)) * 0.8;
    drawCar((s, up, z) => P(s + sway * (up / 60), up + (up > 14 ? hop : 0), z), front, front + CAR.long, kind, i - 1);
  }
}
function drawCar(P, z, zb, kind, i) {
  if (z >= RAIL.tunnel || zb <= RAIL.near) return;
  const cab = i < 0,
    color = cab ? kind.cab : kind.cars[i],
    cut = Math.max(z, RAIL.near),
    end = Math.min(zb, RAIL.tunnel),
    W2 = CAR.wide,
    H2 = CAR.high + (cab ? 6 : 0),
    k = 1 / cut,
    at = (u) => cut + (end - cut) * u, // u = de la 0 (în față) la 1 (în spate)
    whole = (u) => Math.max(cut, Math.min(end, z + (zb - z) * u)),
    side = (u0, u1, z0, z1, x = -W2) => [P(x, u1, z0), P(x, u1, z1), P(x, u0, z1), P(x, u0, z0)];
  /* când trece prin fața camerei se face străveziu, ca să se vadă mai departe drumul */
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, (cut - RAIL.near) / 0.22));
  /* umbra de sub vagon și roțile */
  poly(g, [P(-W2 - 8, 0, cut), P(W2 + 8, 0, cut), P(W2 + 8, 0, end), P(-W2 - 8, 0, end)], 'rgba(8,7,12,.55)', 0);
  poly(g, side(8, 20, cut, end, -W2 + 8), '#16141a', 0);
  for (const s of [0.12, 0.27, 0.73, 0.88]) {
    const zz = z + (zb - z) * s;
    if (zz < cut || zz > end) continue;
    const [x, y] = P(-W2 + 5, 11, zz),
      r = 11 / zz;
    g.beginPath();
    g.ellipse(x, y, r * 0.42, r, 0, 0, 7);
    g.fillStyle = '#5a5e68';
    g.fill();
    g.lineWidth = 1.4;
    g.strokeStyle = '#121016';
    g.stroke();
    /* biela care se învârte */
    const a = T * 26 + s * 9;
    line(g, [[x, y], [x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.75]], 1.2, '#c9ccd3');
  }
  /* acoperișul bombat, apoi laterala în umbră */
  poly(g, [P(-W2 + 3, H2 - 12, cut), P(-16, H2, cut), P(W2 - 8, H2 - 6, cut), P(W2 - 8, H2 - 6, end), P(-16, H2, end), P(-W2 + 3, H2 - 12, end)], mix(color, '#d9dde4', 0.35), 0);
  poly(g, side(18, H2 - 12, cut, end), mix(color, '#0d0b14', 0.36), 1.6);
  poly(g, side(18, 34, cut, end), 'rgba(12,9,14,.35)', 0);
  if (kind.band && (cab || kind.people)) poly(g, side(42, 50, cut, end), mix(kind.band, '#0d0b14', 0.28), 0);
  const slots = cab ? [0.1, 0.24, 0.62, 0.78] : kind.people ? [0.06, 0.2, 0.34, 0.48, 0.62, 0.76, 0.9] : [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82, 0.94];
  for (const s of slots) {
    const a = whole(s),
      b = whole(s + (cab ? 0.1 : kind.people ? 0.09 : 0.025));
    if (b - a < 0.004) continue;
    if (cab && s > 0.5) poly(g, side(34, 74, a, b), '#1a181f', 0);
    else if (cab || kind.people) poly(g, side(62, 90, a, b), cab ? '#33485b' : '#f0cf86', 0);
    else poly(g, side(22, H2 - 16, a, b), 'rgba(8,7,12,.4)', 0);
  }
  if (z < RAIL.near) return void g.restore();
  /* fața */
  const s = trainFace(kind, i),
    [x, y] = P(0, 0, cut),
    [tx] = P(0, H2, cut);
  g.save();
  g.translate(x, y);
  g.transform(1, 0, (x - tx) / (H2 * k), 1, 0, 0); // înclinarea de la clătinat
  g.scale(k, k);
  g.drawImage(s, -s.meta.w, -s.meta.h, s.meta.w * 2, s.meta.h + 6);
  g.restore();
  if (cab) {
    /* conuri de lumină spre noi și pe șine */
    if (!lite) {
      g.globalCompositeOperation = 'lighter';
      for (const [sx, up, size] of [[-31, 27, 60], [31, 27, 60], [0, H2 - 8, 40]]) {
        const [lx, ly] = P(sx, up, cut),
          r = size * k * (0.9 + Math.sin(T * 30 + sx) * 0.03);
        g.drawImage(glow('#ffdf9a'), lx - r, ly - r, r * 2, r * 2);
      }
      g.globalAlpha *= 0.35;
      const f = Math.max(RAIL.near, cut * 0.62);
      poly(g, [P(-34, 1, cut), P(34, 1, cut), P(70, 1, f), P(-70, 1, f)], '#ffdf9a', 0);
      g.globalCompositeOperation = 'source-over';
    }
  }
  g.restore();
}

/* ---------- bariera ----------
   Stâlpul stă pe marginea din spate a drumului, iar brațul coboară de-a curmezișul, spre cel care privește */
function boomArm(x, y, arm, dir = 1) {
  const up = arm * arm * (3 - 2 * arm) * 1.42,
    wood = TH[L.th].wood,
    from = [x, y - 64],
    /* cât se vede din braț: spre noi (se scurtează) și în sus */
    way = [dir * 46 * Math.cos(up) + dir * 10 * Math.sin(up), 84 * Math.cos(up) - 172 * Math.sin(up)],
    long = Math.hypot(...way),
    n = [-way[1] / long, way[0] / long],
    thick = (t) => 5 + 3.2 * t * Math.cos(up);
  const cut = (a, b) => {
    const p = (t, s) => [from[0] + way[0] * t + n[0] * thick(t) * s, from[1] + way[1] * t + n[1] * thick(t) * s];
    return [p(a, -1), p(b, -1), p(b, 1), p(a, 1)];
  };
  /* contragreutatea */
  poly(g, cut(-0.2, 0), '#3b3347', 2.5);
  poly(g, cut(0, 1), wood ? '#f0dcb8' : '#ffffff', 3);
  const N = 6;
  for (let i = 0; i < N; i++) poly(g, cut((i + 0.12) / N, (i + 0.6) / N), '#e4342a', 0);
  /* lămpile roșii de pe braț */
  for (const t of [0.5, 0.97]) {
    const on = arm < 0.9 && Math.sin(T * 9 + t * 7) > 0,
      p = [from[0] + way[0] * t - n[0] * 9, from[1] + way[1] * t - n[1] * 9 - 3];
    if (on) g.drawImage(glow('#ff5a45'), p[0] - 16, p[1] - 16, 32, 32);
    circ(g, ...p, 4, on ? '#ff5a45' : '#8f2a26', 1.8);
  }
}
/* stâlpul cu crucea albă și roșie, cele două lămpi care clipesc pe rând și secundele până se schimbă */
function boomPost(q, x, y, first) {
  const th = TH[L.th],
    open = boomOpen(q);
  rr(g, x - 17, y - 8, 34, 11, 3, '#8c8a99', 2.5);
  lit(g, x - 12, y - 76, 24, 70, 4, th.wood ? '#7a5238' : '#565d6d', 0.25);
  box(g, x - 9, y - 40, 18, 5, '#ffc93c');
  circ(g, x, y - 64, 7, '#ffc93c', 2.5);
  if (!first) return;
  const px = x - 30;
  rr(g, px - 9, y - 8, 18, 10, 3, '#8c8a99', 2.5);
  rr(g, px - 4, y - 208, 8, 202, 2, '#b9bcc6', 2.5);
  /* crucea sfântului Andrei */
  for (const a of [0.5, -0.5]) {
    g.save();
    g.translate(px, y - 196);
    g.rotate(a);
    rr(g, -44, -7, 88, 14, 3, '#ffffff', 2.5);
    for (const s of [-41, 23]) box(g, s, -4.6, 18, 9.2, '#e4342a');
    g.restore();
  }
  if (th.snow) cap(px - 12, y - 214, 24);
  /* cutia cu lămpi */
  rr(g, px - 34, y - 164, 68, 34, 9, '#2b2433', 2.5);
  [-17, 17].forEach((s, i) => {
    const on = !open && Math.sin(T * 7) > 0 === !!i;
    if (on) g.drawImage(glow('#ff4b3a'), px + s - 38, y - 185, 76, 76);
    circ(g, px + s, y - 147, 11, on ? '#ff4b3a' : '#5a2a30', 2);
    if (on) circ(g, px + s - 3, y - 150, 3, 'rgba(255,255,255,.85)', 0);
  });
  /* secundele: verde = mai ai atât până coboară, roșu = mai aștepți atât */
  if (q.left <= 0) return;
  const color = open ? '#2f9e5b' : '#c2352a';
  rr(g, px - 17, y - 126, 34, 28, 7, color, 2.5);
  g.fillStyle = '#fff';
  g.font = `800 21px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(Math.ceil(q.left), px, y - 111);
}
/* tot ce ține de trecere, în ordinea în care se acoperă */
function drawCrossing(q, x, y) {
  const far = x + RAIL.at * 2 - 20;
  drawRails(q, x + RAIL.at, y);
  boomPost(q, x, y, true);
  boomPost(q, far, y, false);
  boomArm(x, y, q.arm);
  boomArm(far, y, q.arm);
}

/* ---------- sunetul trecerii: clopoțelul, cât clipesc lămpile, și trenul ---------- */
function crossingSound(q) {
  const near = q.x - X < 1300 && X - q.x < 500;
  if (!near || boomOpen(q)) return void (q.bell = q.rode = 0);
  if (T > (q.bell || 0)) {
    q.bell = T + 0.42;
    Sound.play('bell');
  }
  const u = trainAt(q);
  if (u > 0 && !q.rode) {
    q.rode = 1;
    Sound.play('train');
  }
}
/* roțile peste șine: clac-clac */
function railStep(q) {
  q.wheels ??= [0, 0];
  AX.forEach((ax, i) => {
    const n = Math.max(0, Math.min(2, Math.floor((X + ax - railX(q) + RAIL.gauge) / (RAIL.gauge * 2)) + 1));
    if (n > q.wheels[i] && Math.abs(V) > 30) Sound.impact('metal', Math.min(0.5, 0.12 + Math.abs(V) / 1200), 2);
    q.wheels[i] = n;
  });
}
