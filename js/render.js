/*
  render.js: tot ce se desenează pe canvas. Aici nu se schimbă nimic din fizică.
*/
const cv = $('c');
let g = cv.getContext('2d'); // garajul desenează o clipă pe altă pânză, vezi shop.js
const INK = '#17131c';
const FONT = "'Exo 2', 'Noto Sans SC', sans-serif"; // literele de pe pânză
let cam = { x: 0, y: 0, s: 1 };

/* ---------- desen ajutător ----------
   Orice formă cu contur primește singură volum: mai deschisă sus, mai închisă jos, iar conturul e subțire și de culoarea ei.
   Așa toate obiectele par luminate de același soare. line = 0: culoare simplă, fără contur (fundal, detalii mici) */
const tones = {};
const toneOf = (c) => (tones[c] ??= { hi: mix(c, '#fff0d6', 0.22), lo: mix(c, '#120e1c', 0.3), edge: mix(c, '#0c0912', 0.7) });
const solid = (f) => typeof f === 'string' && f.length === 7 && f[0] === '#';
function volume(c, fill, x, y, w, h) {
  if (!solid(fill) || w * h < 50) return fill;
  const q = c.createLinearGradient(x, y, x + w * 0.12, y + h),
    t = toneOf(fill);
  q.addColorStop(0, t.hi);
  q.addColorStop(0.42, fill);
  q.addColorStop(1, t.lo);
  return q;
}
function rim(c, fill, line) {
  c.lineWidth = Math.max(0.9, line * 0.55);
  c.strokeStyle = solid(fill) ? toneOf(fill).edge : INK;
  c.stroke();
}
function rr(c, x, y, w, h, r, fill, line = 3) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = line ? volume(c, fill, x, y, w, h) : fill;
    c.fill();
  }
  if (line) rim(c, fill, line);
}
function circ(c, x, y, r, fill, line = 3) {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  if (fill) {
    c.fillStyle = line ? volume(c, fill, x - r, y - r, r * 2, r * 2) : fill;
    c.fill();
  }
  if (line) rim(c, fill, line);
}
function poly(c, p, fill, line = 3) {
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  c.beginPath();
  p.forEach((q, i) => {
    i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]);
    x0 = Math.min(x0, q[0]);
    x1 = Math.max(x1, q[0]);
    y0 = Math.min(y0, q[1]);
    y1 = Math.max(y1, q[1]);
  });
  c.closePath();
  if (fill) {
    c.fillStyle = line ? volume(c, fill, x0, y0, x1 - x0, y1 - y0) : fill;
    c.fill();
  }
  if (line) {
    c.lineJoin = 'round';
    rim(c, fill, line);
  }
}
/* ---------- scena ---------- */
let CW = 0,
  CH = 0,
  DPR = 1;
/* desen simplificat pe dispozitive lente (hotărât în fx.js): false, 1 = fără amănunte, 2 = și cu mai puțini pixeli */
let lite = false;
function size() {
  DPR = lite === 2 ? LOOK.lowPixels : Math.min(lite ? 1 : 2, devicePixelRatio || 1);
  CW = innerWidth;
  CH = innerHeight;
  cv.width = CW * DPR;
  cv.height = CH * DPR;
  cam.init = true;
}
addEventListener('resize', size);
size();
const rnd = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
function item(o) {
  g.save();
  g.translate(o.b.position.x, o.b.position.y);
  if (o.squash) {
    /* turtirea: se lățește și se scurtează, dar rămâne cu baza jos */
    const low = o.b.bounds.max.y - o.b.position.y;
    g.translate(0, low);
    g.scale(1 + o.squash * 0.7, 1 - o.squash);
    g.translate(0, -low);
  }
  g.rotate(o.b.angle);
  if (o.size) g.scale(o.size, o.size);
  const d = o.def;
  paintItem(g, d, o);
  if (o.to !== undefined) {
    g.rotate(-o.b.angle);
    badge(g, o.to, 0, 0, 13);
  }
  g.restore();
}

/* macaraua: apare doar cât ridică un obiect */
function drawCrane() {
  const p = liftPose(),
    x = BED1 + 14,
    d = lift.o.def,
    left = Math.min(p.hookX - 8, x - 6),
    wide = Math.abs(x - p.hookX) + 16;
  /* stâlpul și brațul, cu dungi de avertizare */
  lit(g, x - 7, lift.boom, 14, -96 - lift.boom, 3, '#ffc93c', 0.45);
  lit(g, left, lift.boom - 7, wide, 14, 4, '#ffc93c', 0.45);
  g.fillStyle = 'rgba(43,34,51,.75)';
  for (let q = left + 14; q < left + wide - 16; q += 22) {
    g.beginPath();
    g.moveTo(q, lift.boom + 5);
    g.lineTo(q + 6, lift.boom - 5);
    g.lineTo(q + 12, lift.boom - 5);
    g.lineTo(q + 6, lift.boom + 5);
    g.fill();
  }
  circ(g, x, lift.boom, 5, '#f0f2f3', 2.5);
  g.save();
  g.translate(p.x, p.y);
  g.rotate(p.a);
  paintItem(g, d, lift.o);
  g.restore();
  line(g, [[p.hookX, lift.boom + 6], [p.hookX, p.hookY]], 3, INK);
  circ(g, p.hookX, p.hookY, 6, '#e4483a');
  circ(g, p.hookX - 1.5, p.hookY - 1.5, 2, '#fff', 0);
}

let lastDraw = 0;
function draw() {
  const now = performance.now(),
    dt = Math.min(0.05, (now - lastDraw) / 1000);
  lastDraw = now;
  if (mode === 'menu') return drawMap(dt);
  const th = TH[L.th],
    ld = mode === 'load';
  /* camera */
  let ts, tx, ty, cyf;
  if (ld) {
    const need = Math.max(330, -holdY() + 140);
    ts = Math.min(CW / (FRONT - BED0 + 106), (CH * 0.62) / need, 1.5);
    tx = (FRONT + BED0) / 2 - 15;
    ty = 0;
    cyf = CH < 480 ? 0.7 : 0.64;
  } else {
    ts = Math.min(CW / 640, CH / 560, 1.35);
    if (CW > CH) ts = Math.min(CH / 500, 1.3);
    /* la viteză mare se vede mai departe în față, la marșarier se vede în spate */
    const fast = Math.max(0, Math.min(1, V / TRUCK.maxSpeed));
    ts *= 1 - fast * 0.1;
    /* cât lucrează macaraua se vede mai de departe, cu tot cu brațul ei */
    if (yard) ts *= yard.kind === 'block' ? 0.9 : Math.max(0.6, Math.min(0.92, 330 / (130 - yard.hang)));
    const half = CW / ts / 2,
      back = dirn < 0 && (rev || V < -20 || lift);
    const tail = REAR + 36; // cât se vede în spatele camionului
    tx = back ? -(half - 200) * 0.75 : half - tail - Math.max(0, Math.min(90, half * 0.55 - tail)) * (1 - fast);
    /* cât vine bulgărele, se vede mai mult în spate */
    if (chasing() && !back) tx -= Math.min(170, half * 0.28);
    ty = 0;
    cyf = yard ? 0.68 : 0.6;
  }
  const follow = (speed) => (cam.init ? 1 : 1 - Math.exp(-dt * speed));
  const k = follow(5),
    kx = follow(cam.x < 0 || tx < 0 ? 3 : 5),
    ky = follow(9);
  cam.init = false;
  cam.s += (ts - cam.s) * k;
  cam.x += (tx - cam.x) * kx;
  cam.f = (cam.f ?? cyf) + (cyf - (cam.f ?? cyf)) * k;
  /* când cade într-o râpă, camera rămâne aproape de mal */
  const eye = wreck && !wreck.snow ? Math.max(Y, wreck.y - 20) : Y;
  cam.y = (cam.y ?? eye) + (eye - cam.y) * ky;
  const S = cam.s,
    sy = CH * cam.f;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawBackdrop(th, sy);

  /* lumea */
  g.save();
  if (shake > 0.2) {
    if (!calm()) g.translate(Math.sin(now * 0.055) * shake * 0.35, Math.sin(now * 0.071) * shake * 0.6);
    shake *= Math.exp(-dt * 9);
  }
  g.translate(CW / 2, sy);
  g.scale(S, S);
  g.translate(-cam.x, 0);
  const wx = (x) => x - X,
    wy = (y) => -(y - cam.y);
  const l = cam.x - CW / 2 / S - 20,
    r = cam.x + CW / 2 / S + 20,
    bot = (CH - sy) / S + 40;
  drawRoad(th, wx, wy, l, r, bot);
  drawLamps(th, wx, wy, l, r);
  drawSkids(wx, wy, l, r);
  drawRoute(wx, wy, l, r);
  drawTour(wx, wy, l, r);
  /* sosirea */
  if (!ld && !route.stops.length && !L.endless) {
    const x = wx(roadLen - 90),
      y = wy(H(roadLen - 90));
    drawArrival(x, y);
    drawFinish(x, y);
  }
  /* umbra dubei */
  drawShadow(wy);
  /* bariera din spate, de unde nu se mai poate merge înapoi */
  if (!ld) {
    const x = wx(BACK_LIMIT - 190),
      y = wy(H(BACK_LIMIT - 190));
    drawBlock(x, y);
  }
  for (const d of debris) {
    g.save();
    g.translate(wx(d.x), wy(d.y));
    g.rotate(d.a);
    const q = d.o.def;
    paintItem(g, q, d.o);
    g.restore();
    if (mode === 'drive' && canRescue(d)) {
      /* săgeată peste obiectele care se pot recupera */
      const ay = wy(d.y) - (d.o.def.r || Math.max(d.o.def.w, d.o.def.h) / 2) - 22 + Math.sin(T * 6) * 5,
        ax = wx(d.x);
      poly(
        g,
        [
          [ax - 13, ay - 14],
          [ax + 13, ay - 14],
          [ax, ay + 4],
        ],
        '#ffc93c',
      );
    }
  }
  g.save();
  if (wreck && !wreck.snow) clipToHole(wx, wy, l, r, bot);
  g.translate(0, wy(Y) + dip - heave + sink * 16);
  g.rotate(-A - lean);
  drawTruck();
  for (const o of items) item(o);
  if (ld) drawLoadLimit();
  drawAside();
  if (lift) drawCrane();
  drawYard();
  drawSideWall();
  if (ld && tray.length) {
    const d = IT[tray[sel].k],
      y = holdY();
    g.setLineDash([7, 8]);
    g.strokeStyle = 'rgba(43,34,51,.55)';
    g.lineWidth = 3;
    const hw = d.r || (rotq % 2 ? d.h : d.w) / 2;
    for (const q of [-hw, hw]) {
      g.beginPath();
      g.moveTo(px + q, y);
      g.lineTo(px + q, -4);
      g.stroke();
    }
    g.setLineDash([]);
    g.save();
    g.translate(px, y);
    g.rotate((rotq * Math.PI) / 2);
    paintItem(g, d, {});
    g.rotate((-rotq * Math.PI) / 2);
    if (tray[sel].to !== undefined) badge(g, tray[sel].to, 0, 0, 13);
    g.restore();
  }
  if ((th.night || nightDepth() > 0.2) && beam > 0.05) {
    g.globalAlpha = beam * (th.night ? 1 : nightDepth());
    const q = g.createLinearGradient(FRONT, 0, FRONT + 330, 0);
    q.addColorStop(0, 'rgba(255,232,160,.5)');
    q.addColorStop(1, 'rgba(255,232,160,0)');
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(FRONT, -26);
    g.lineTo(FRONT + 330, -90);
    g.lineTo(FRONT + 330, 90);
    g.lineTo(FRONT, -14);
    g.fill();
    g.globalAlpha = 1;
  }
  g.restore();
  if (wreck && !wreck.snow) drawWreckWater(th, wx, wy, l, r, bot);
  drawWinter(th, wx, wy, l, r);
  drawCoast(th, wx, wy, l, r);
  drawFlocks(wx, wy, l, r);
  drawNightThings(wx, wy, l, r);
  if (!ld) for (const s of route.stops) stopArrow(s);
  if (!ld) for (const q of route.picks) pickArrow(q);
  drawMud(wx, wy, l, r);
  drawFx(wx, wy);
  if (L.dark) {
    /* noaptea, ce e în față se întunecă și el */
    g.save();
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawFront(th);
    g.restore();
  }
  drawDark(S, sy);
  nightGlows(wx, wy, l, r);
  g.restore();
  if (!L.dark) drawFront(th);
  drawCoins((x, y) => ({ x: CW / 2 + (wx(x) - cam.x) * S, y: sy + wy(y) * S }));
  if (th.night && !ld && !L.dark && !th.lamps) {
    /* întunericul din fața farurilor: o ștampilă, doar pe partea dreaptă a ecranului */
    const dark = sprite('dark', CW * 0.55, CH, DPR, (c) => {
      const q = c.createLinearGradient(0, 0, CW * 0.57, 0);
      q.addColorStop(0, 'rgba(15,15,35,0)');
      q.addColorStop(0.75, 'rgba(15,15,35,.75)');
      q.addColorStop(1, 'rgba(15,15,35,.96)');
      c.fillStyle = q;
      c.fillRect(0, 0, CW, CH);
    });
    /* spre sosire se luminează */
    g.globalAlpha = 0.75 * Math.max(0.15, Math.min(1, (route.goal - X - 300) / 900));
    stamp(dark, CW * 0.45, 0);
    g.globalAlpha = 1;
  }
  if (th.snow) drawSnow(S);
  if (th.wood) drawLeaves(th);
  if (th.rain) {
    drawRain(sy);
    drawFlash();
  }
  drawLens(th);
  if (mode === 'drive' && L.endless) tourHud();
  else if (mode === 'drive') {
    const pct = progress() * 100;
    $('fill').style.width = $('mini').style.left = pct + '%';
    /* 100% abia când s-a livrat tot */
    $('pct').textContent = Math.min(Math.floor(pct), nextStop() ? 99 : 100) + '%';
    const lost = debris
      .filter(canRescue)
      .map((d) => Math.max(0, Math.min(100, (d.x / route.goal) * 100)).toFixed(1));
    if ($('marks').dataset.at !== lost.join()) {
      $('marks').dataset.at = lost.join();
      $('marks').innerHTML = lost.map((at) => `<b style="left:${at}%"></b>`).join('');
    }
    $('sub').textContent =
      tr(route.stops.length ? 'statusStops' : 'status', { on: mine(items).length, done: mine(got).length, all: L.it.length, time: time.toFixed(0), target: (time <= par() || L.guide ? par() : lateAt()).toFixed(0) }) +
      (lost.length ? tr('crane', { n: craneLifts() - rescues }) : '') +
      (gust > 0.2 && !L.gusts ? tr('gust') : '');
    /* după timpul țintă se vede cât mai ai până e prea târziu */
    $('sub').classList.toggle('late', time > par() && !L.guide);
    careHud();
    /* tasta de mers înapoi se aprinde când trebuie dat cu spatele */
    document.body.classList.toggle('mustReverse', mustReverse());
  }
  drawTourFade();
  if (mode === 'drive') drawWinterHud();
  drawCoastHud();
  drawNightHud();
  honkSign();
}
