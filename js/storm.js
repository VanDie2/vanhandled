/*
  storm.js: fulgerele și tunetele de la nivelurile cu ploaie (rain în levels.js).
  Nu atinge marfa și camionul; la pana de lumină (nivelul 10), fulgerul e cel care arată drumul. Cifrele sunt în config.js, la „storm”.
*/
const STORM = CONFIG.storm;
/* strike = fulgerul de acum: t = de când a început, x = unde pe ecran (0-1), far = cât de departe (0-1), path = ramurile
   thunder = tunetele care încă n-au ajuns: sunetul vine după lumină */
let strike = null,
  nextStrike = STORM.first,
  thunder = [];

function stormReset() {
  strike = null;
  nextStrike = STORM.first;
  thunder = [];
}

/* o ramură frântă de la (x, y) în jos. Se rupe în jumătăți, tot mai mici, apoi scoate ramuri mai subțiri */
function boltPath(x, y, x2, y2, width, out) {
  let pts = [[x, y], [x2, y2]];
  let kink = Math.hypot(x2 - x, y2 - y) * 0.17;
  while (kink > 0.004) {
    const more = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]];
      more.push([(a[0] + b[0]) / 2 + spread(kink), (a[1] + b[1]) / 2 + spread(kink * 0.35)], b);
    }
    pts = more;
    kink *= 0.52;
  }
  out.push({ pts, width });
  if (width < 0.3) return out;
  const n = width === 1 ? 4 : 1 + Math.floor(fr() * 2);
  for (let i = 0; i < n; i++) {
    const at = pts[Math.floor(pts.length * (0.15 + fr() * 0.6))],
      len = (y2 - at[1]) * (0.35 + fr() * 0.4),
      side = fr() < 0.5 ? -1 : 1;
    boltPath(at[0], at[1], at[0] + side * len * (0.35 + fr() * 0.6), at[1] + len, width * 0.45, out);
  }
  return out;
}

function startStrike() {
  const far = fr();
  /* lungimile sunt în părți din înălțimea ecranului; fulgerele îndepărtate sunt mai mici */
  const path = boltPath(0, -0.03, spread(0.14), 0.5 + fr() * 0.12, 1, []);
  strike = { t: 0, x: 0.12 + fr() * 0.76, far, path, second: 0.16 + fr() * 0.1 };
  thunder.push({ wait: STORM.thunderDelay[0] + far * (STORM.thunderDelay[1] - STORM.thunderDelay[0]), far });
}

/* cât de tare luminează acum (0-1): o izbucnire, încă una mai slabă, apoi se stinge */
function flashNow() {
  if (!strike) return 0;
  const { t, far, second } = strike,
    power = 1 - far * 0.45;
  /* mișcare redusă: o singură lumină slabă, care crește și scade lin */
  if (calm()) return 0.3 * power * Math.sin(Math.PI * Math.min(1, t / 0.9));
  const burst = (d, fade) => (d < 0 ? 0 : Math.min(1, d / 0.025) * Math.exp(-Math.max(0, d - 0.03) / fade));
  return power * Math.min(1, burst(t, 0.07) + 0.75 * burst(t - second, 0.2));
}

/* cât se vede drumul la lumina fulgerului (0-1): ține ceva mai mult decât izbucnirea */
const skyLight = () => (strike ? (calm() ? Math.sin(Math.PI * Math.min(1, strike.t / 1.1)) : Math.min(1, Math.exp(-Math.max(0, strike.t - 0.15) / 0.42))) : 0);

/* o dată pe cadru, din main.js; pe pauză stă */
function stormFrame(dt) {
  if (paused || !dt) return;
  if (mode === 'menu' || !TH[L.th].rain) return stormReset();
  if (strike && (strike.t += dt) > 1.3) strike = null;
  nextStrike -= dt;
  if (dead) nextStrike = Math.min(nextStrike, NIGHT.lamps.strikes[1]);
  if (nextStrike <= 0) {
    startStrike();
    const [a, b] = dead ? NIGHT.lamps.strikes : STORM.every;
    nextStrike = a + fr() * (b - a);
  }
  for (const s of thunder) if ((s.wait -= dt) <= 0) Sound.thunder(s.far);
  thunder = thunder.filter((s) => s.wait > 0);
}

/* cerul aprins și fulgerul, în spatele orașului */
function drawBolt() {
  const f = flashNow();
  if (f < 0.05) return;
  const x = strike.x * CW,
    size = CH * (1 - strike.far * 0.35),
    r = CH * 0.75;
  g.save();
  if (!lite) {
    g.globalAlpha = f * 0.8;
    g.drawImage(glow('#dfe6ff'), x - r, -r * 0.75, r * 2, r * 2);
  }
  if (!calm()) {
    g.globalAlpha = Math.min(1, f * 1.8);
    g.translate(x, 0);
    g.lineCap = g.lineJoin = 'round';
    for (const { pts, width } of strike.path) {
      g.beginPath();
      for (const [a, b] of pts) g.lineTo(a * size, b * size);
      const w = Math.max(1, (size / 170) * width);
      for (const [k, color] of [[5, 'rgba(150,170,255,.22)'], [2.4, 'rgba(200,212,255,.5)'], [1, '#ffffff']]) {
        g.lineWidth = w * k;
        g.strokeStyle = color;
        g.stroke();
      }
    }
  }
  g.restore();
}

/* lumina peste tot ecranul */
function drawFlash() {
  const f = flashNow();
  if (f < 0.05) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = `rgba(150,166,215,${f * STORM.flash})`;
  g.fillRect(0, 0, CW, CH);
  g.restore();
}
