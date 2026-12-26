/*
  physics.js: camionul și marfa.
  Marfa se calculează în sistemul de referință al camionului: pentru ea camionul stă pe loc,
  iar accelerația și înclinarea drumului se simt ca niște forțe.
*/
const { Engine, Bodies, Body, Composite, Events } = Matter;
const TRUCK = CONFIG.truck;
const G = CONFIG.physics.gravity,
  DT = CONFIG.physics.step;

/* Forma mașinii: podeaua începe la BED0 și se termină la BED1, AX = axele, WR = raza roții,
   FRONT = de la mijloc până la bara din față, REAR = până la peretele din spate.
   Fiecare zonă are mașina ei (config.js, la trucks); setRig o pune la treabă */
const BED1 = 62,
  AX = [-98, 112];
let BED0 = -132,
  WR = 27,
  FRONT = BED1 + 110,
  REAR = 8 - BED0,
  AXM = 7, // mijlocul dintre axe
  INERTIA = 10500, // cât de greu se înclină: o mașină lungă se leagănă mai încet
  rigId = 'city';
function setRig(id) {
  const q = CONFIG.trucks[id];
  rigId = id;
  BED0 = q.bed0;
  AX[0] = q.ax[0];
  AX[1] = q.ax[1];
  WR = q.wr;
  FRONT = BED1 + q.nose;
  REAR = 8 - BED0;
  AXM = (AX[0] + AX[1]) / 2;
  INERTIA = 10500 * ((AX[1] - AX[0]) / 210) ** 2;
}

/* ---------- starea jocului ----------
   mode = 'menu', 'load' (încarci), 'drive' (conduci) sau 'end' (rezultat)
   lv, L = numărul și datele nivelului. items = marfa din camion. tray = ce mai e de încărcat
   sel, rotq, px = obiectul ales, rotirea și poziția lui
   debris = obiecte căzute. T = ceasul general
   X, Y, V, VY = poziția și viteza camionului. A, W = înclinarea și viteza de rotire
   time = timpul cursei. fin = a trecut de sosire. gust = vântul. shake = tremurul camerei */
let T = 0,
  mode = 'menu',
  lv = 0,
  L = LV[0],
  eng = null,
  items = [],
  tray = [],
  sel = 0,
  rotq = 0,
  px = 0,
  debris = [];
let X = 0,
  Y = 62,
  V = 0,
  VY = 0,
  A = 0,
  W = 0,
  time = 0,
  gas = false,
  brk = false,
  fin = 0,
  gust = 0,
  shake = 0,
  acc = 0,
  settle = 0,
  res = null,
  gaps = [62, 62];
/* rev = ceri mers înapoi. dirn = sensul cutiei de viteze (1 înainte, -1 înapoi)
   dirWait = cât mai stă pe loc până schimbă sensul. gear, shiftT = treapta și zvâcnirea ei
   lift = obiectul ridicat acum de macara. rescues = câte s-au recuperat. paused = pauză */
let rev = false,
  dirn = 1,
  dirWait = 0,
  gear = 1,
  shiftT = 0,
  lift = null,
  rescues = 0,
  paused = false,
  sliding = false, // marfa alunecă pe pantă
  slipPull = 1,
  held = 0; // de cât timp e apăsată frâna, de la 0 la 1
const FINISH = 260; // sosirea e cu atât înainte de capătul drumului
const BACK_LIMIT = -250; // mai în spate de atât nu se poate merge
const progress = () => (L.endless ? legPart() : Math.max(0, Math.min(1, X / route.goal)));

const itemName = (k) => tr('item_' + k);
/* numele la începutul unei propoziții: „The sofa”, „Canapeaua” */
const theItem = (k) => tr('the_' + k);

function mkWorld() {
  eng = Engine.create({ positionIterations: 10, velocityIterations: 8 });
  eng.gravity.scale = 0;
  const o = { isStatic: true, friction: 1, frictionStatic: 0, label: 'duba' },
    w = wallH(),
    back = Bodies.rectangle(BED0 - 4, -w / 2 + 10, 8, w + 20, o);
  sliding = false;
  slipPull = 1;
  flapReset(back);
  Composite.add(eng.world, [
    Bodies.rectangle((BED0 + BED1) / 2, 20, BED1 - BED0 + 16, 40, o),
    back,
    Bodies.rectangle(BED1 + 52, 10 - rig().cab / 2, 96, rig().cab, { ...o, chamfer: { radius: [4, 26, 4, 4] } }),
  ]);
  Events.on(eng, 'collisionStart', (e) => {
    for (const p of e.pairs) {
      const a = p.bodyA,
        b = p.bodyB,
        va = a.isStatic ? { x: 0, y: 0 } : Body.getVelocity(a),
        vb = b.isStatic ? { x: 0, y: 0 } : Body.getVelocity(b),
        n = p.collision.normal;
      const imp = Math.abs((va.x - vb.x) * n.x + (va.y - vb.y) * n.y);
      for (const q of [a, b])
        if (q.it) {
          if (imp > CARE.hitFrom && !yard) harm(q.it, (imp - CARE.hitFrom) * CARE.hit, 'hit');
          itemHit(q.it, imp);
          fxHit(q.it, imp);
        }
      springHit(a, b, imp);
      if (yard) continue; // cât lucrează macaraua, marfa nu se strică
      if (imp > 1.1 && (a.it?.def.tune || b.it?.def.tune)) pianoNote(imp / 12);
      if (mode === 'drive') for (const q of [a, b]) if (q.it) hurt(q.it, imp);
    }
  });
}

/* sparge obiectul dacă lovitura e prea tare. at = locul din lume, dacă nu mai e în camion */
function hurt(o, imp, at) {
  if (o.def.frag && !o.broken && !wreck && imp > o.def.frag) {
    smash(o, at);
  }
}

/* cât de bine se ține un obiect: contează zăpada și covorul din garaj */
/* ce e pe roți alunecă ușor, dar covorul îl ține și pe el */
const gripOf = (d) => (d.grip ? d.grip + tier('mat') * CONFIG.upgrades.mat.grip * 0.35 : floorGrip(L.slip));
function mkItem(k, x, y, ang, to) {
  const d = IT[k],
    fr = gripOf(d);
  const o = {
    density: 0.001 * d.d,
    friction: fr,
    frictionStatic: d.grip ? 0.1 : 0.9,
    restitution: d.bounce || 0.04,
    frictionAir: 0.006,
    slop: 0.04,
  };
  const b = d.r
    ? Bodies.circle(x, y, d.r, o)
    : Bodies.rectangle(x, y, d.w, d.h, { ...o, chamfer: { radius: Math.min(5, d.h / 4) } });
  if (d.r) b.frictionStatic = 0.3;
  Body.setAngle(b, ang);
  const it = { k, to, def: d, b, broken: false, hp: 1, hop: 2 + Math.random() * 2 };
  b.it = it;
  Composite.add(eng.world, b);
  items.push(it);
  return it;
}

const topY = () => items.reduce((m, o) => Math.min(m, o.b.bounds.min.y), 0);
const holdY = () => Math.min(-205, topY() - 85);

/*
  Motorul, frâna și panta. Primește panta de sub roți (sl) și dă accelerația.
  Viteza V e negativă când mergi înapoi.
*/
function driveAccel(sl) {
  const vmax = topSpeed(),
    vrev = vmax * TRUCK.reverseShare,
    power = enginePower(),
    slope = -G * TRUCK.slopePull * sl;
  const busy = !!lift || !!yard || route.stops.some((s) => s.busy);
  /* oi pe drum: șoferul frânează singur, cât de tare poate */
  const slam = flockBrake() || nightBrake() || boomBrake() || blockBrake();
  /* ce cere jucătorul: 1 înainte, -1 înapoi, 0 nimic. Ambele odată = frână */
  const drowsy = nap.asleep && !fin && !busy; // adormit: doar gaz
  const want = fin || busy || slam ? 0 : drowsy ? 1 : (gas ? 1 : 0) - (rev ? 1 : 0);
  let brake = !!fin || busy || slam || (!drowsy && (brk || (gas && rev))),
    push = 0;
  if (V < 0 && X < BACK_LIMIT) brake = true;
  if (V > 0 && X > gateLimit()) brake = true;

  if (!want || want === dirn) dirWait = TRUCK.switchPause;
  else if (V * want > 2)
    dirn = want; // merge deja în sensul cerut
  else {
    brake = true; // întâi oprește, apoi stă puțin, apoi schimbă sensul
    if (Math.abs(V) <= 2) dirWait -= DT;
    if (dirWait <= 0) {
      dirn = want;
      brake = brk;
    }
  }

  /* cele 5 trepte: motorul trage o clipă mai slab când schimbă */
  const share = V / vmax;
  if (shiftT > 0) shiftT -= DT;
  if (gear < 5 && share > TRUCK.gears[gear - 1]) {
    gear++;
    if (gas) shiftT = TRUCK.gearShiftTime;
  } else if (gear > 1 && share < TRUCK.gears[gear - 2] - 0.05) gear--;

  if (want === dirn && !brake) {
    if (want > 0) push = power * Math.max(0, 1 - V / vmax) * (shiftT > 0 ? 0.35 : 1);
    else push = -power * (1 + V / vrev);
  }
  const ice = onIce();
  if (ice) push *= WINTER.ice.power;
  const sand = inSand();
  if (sand) push *= COAST.sand.power * by('sand') * (1 - 0.6 * sink);
  let v = V + (slope + push - V * (ice ? WINTER.ice.drag : sand ? COAST.sand.drag : TRUCK.drag) + (V > 5 ? tankPull() - windPush() : 0)) * DT;

  if (!want && !brake && V <= 0) {
    /* fără pedale: pe loc drept se oprește, pe pantă alunecă încet înapoi */
    const roll = slope < -25 ? -TRUCK.rollBackSpeed : 0;
    if (slope <= 25) v = V + Math.max(-120 * DT, Math.min(120 * DT, roll - V));
  }
  if (!want && !brake && Math.abs(slope) < 25 && Math.abs(V) < 3) v = 0;
  if (dirn < 0 && want < 0 && V >= -vrev) v = Math.max(v, -vrev);
  if (!brake) held = 0;
  if (brake) {
    /* frâna crește cât o ții: o atingere scurtă e blândă, ținută apăsată oprește cu toată puterea */
    const soft = (L.slip ? TRUCK.brakePowerSlippery : TRUCK.brakePower) * by('brake');
    held = Math.min(1, held + DT / TRUCK.brakeGrow);
    let force = soft + (brakePower(L.slip) - soft) * held;
    if (slam) force = HILLS.sheep.slam;
    if (V < 0) force = Math.min(force, TRUCK.brakePowerReverse);
    if (ice) force = iceBrake();
    const cut = force * DT;
    v = Math.abs(v) <= cut ? 0 : v - Math.sign(v) * cut;
  }
  return (v - V) / DT;
}

/* din lume în sistemul camionului și invers */
const toWorld = (p) => ({
  x: X + p.x * Math.cos(A) + p.y * Math.sin(A),
  y: Y + p.x * Math.sin(A) - p.y * Math.cos(A),
});
const toTruck = (p) => ({
  x: (p.x - X) * Math.cos(A) + (p.y - Y) * Math.sin(A),
  y: (p.x - X) * Math.sin(A) - (p.y - Y) * Math.cos(A),
});

/* ---------- macaraua ---------- */
const canRescue = (d) => !d.o.broken && !d.o.extra && !chasing() && !d.sunk && rescues < craneLifts();
const hasRescue = () => !!lift || !!yard || debris.some(canRescue);

/* cel mai jos loc liber din camion pentru un obiect; îl culcă dacă așa stă mai bine (straight = nu-l întoarce) */
function findSpot(def, straight) {
  let best = null;
  for (const turn of def.r || straight ? [0] : [0, 1]) {
    const w = def.r ? def.r * 2 : turn ? def.h : def.w,
      h = def.r ? def.r * 2 : turn ? def.w : def.h;
    for (let x = BED0 + 4 + w / 2; x <= BED1 - 2 - w / 2; x += 6) {
      let top = 0;
      for (const o of items)
        if (o.b.bounds.max.x > x - w / 2 + 2 && o.b.bounds.min.x < x + w / 2 - 2)
          top = Math.max(top, -o.b.bounds.min.y);
      const score = top + h * 0.6 + Math.abs(x - 10) * 0.02;
      if (!best || score < best.score)
        best = { score, x, y: -top - h / 2 - 3, a: (turn * Math.PI) / 2, half: h / 2 };
    }
  }
  return best;
}
function crane() {
  if (lift) {
    lift.t += DT / lift.time;
    if (lift.t < 1) return;
    const l = lift;
    lift = null;
    liftDone(l);
    if (l.kind === 'rescue') Sound.play('coins');
    return;
  }
  if (mode !== 'drive' || fin || yard) return;
  for (const d of debris) {
    if (!canRescue(d) || !d.rest) continue;
    const p = toTruck(d);
    if (p.x < -craneReach() || p.x > BED1) continue;
    if (V < -20 && !d.told) {
      d.told = true;
      toast(tr('stopHere'));
    }
    if (Math.abs(V) > 6 || gas) continue;
    /* îl ridică deasupra camionului, apoi alege jucătorul unde îl lasă (yard.js) */
    const spot = findSpot(d.o.def);
    startLift('rescue', d.o, { x: p.x, y: p.y, a: d.a + A }, { x: bedMid(), y: 0, a: spot.a }, CONFIG.crane.liftTime);
    lift.y1 = lift.top;
    rescues++;
    debris.splice(debris.indexOf(d), 1);
    toast(tr('lifting', { item: itemName(d.o.k) }));
    return;
  }
}
/* unde e obiectul ridicat și cârligul, la momentul de acum */
function liftPose() {
  const ease = (from, to) => {
    const u = Math.max(0, Math.min(1, (lift.t - from) / (to - from)));
    return u * u * (3 - 2 * u);
  };
  const out = ease(0, 0.2),
    up = ease(0.2, 0.5),
    side = ease(0.5, 0.8),
    down = ease(0.8, 1);
  const x = lift.x0 + (lift.x1 - lift.x0) * side,
    y = lift.y0 + (lift.top - lift.y0) * up + (lift.y1 - lift.top) * down;
  return {
    x,
    y,
    a: lift.a0 + (lift.a1 - lift.a0) * side,
    hookX: BED1 + 14 + (x - BED1 - 14) * out,
    hookY: lift.boom + (y - lift.boom) * out,
  };
}

/* cât simte marfa din accelerație: motorul și frânele mai bune trag progresiv, deci ce e în plus aproape nu se simte,
   iar motorul o împinge tot mai blând spre spate cu fiecare treaptă */
function felt(a) {
  const most = a > 0 ? CONFIG.truck.enginePower * by('power') : CONFIG.truck.brakePower * by('brake'),
    more = Math.abs(a) - most;
  if (wreck) return a;
  return (more > 0 ? Math.sign(a) * (most + more * 0.1) : a) * (a > 0 ? 1 - tier('eng') * CONFIG.upgrades.eng.smooth : 1);
}
/* pe o pantă destul de mare marfa nu se mai ține deloc de podea și pornește la vale, ca în realitate.
   Biblioteca de fizică o frâna și atunci, de aceea rămânea lipită oricât se înclina mașina. Covorul o ține până la o pantă mai mare */
const slipAt = () => CONFIG.cargo.slipAt + tier('mat') * CONFIG.upgrades.mat.slipAt;
function slideStep(back, gy) {
  const slope = gy > 100 ? Math.abs(back) / gy : 0,
    loose = slope > slipAt();
  /* cât din tragere rămâne după frecare */
  slipPull = loose ? 1 - (slipAt() / slope) * CONFIG.cargo.slipGrip : 1;
  if (loose === sliding) return;
  sliding = loose;
  for (const o of items) {
    if (o.def.r || o.def.grip) continue;
    o.b.friction = loose ? 0 : gripOf(o.def);
    o.b.frictionStatic = loose ? 0 : 0.9;
  }
}
/* cât de tare lovește arcul când ajunge la capăt */
const bumpStop = () => 1300 * (1 - tier('susp') * CONFIG.upgrades.susp.stop);
function step() {
  T += DT;
  let gx = 0,
    gy = G,
    al = 0;
  if (mode === 'drive' || mode === 'end') {
    const c = Math.cos(A),
      s = Math.sin(A),
      k = springForce(),
      dm = springCalm(),
      room = springRoom(),
      R = 62 + G / (2 * k);
    let F = 0,
      Q = 0,
      sl = 0,
      gr = 0;
    AX.forEach((ax, i) => {
      const wx = X + ax * c,
        Yi = Y + ax * s,
        h = H(wx),
        /* la buza unei rupturi panta nu se poate măsura */
        m = holeAt(wx - 5) || holeAt(wx + 5) ? 0 : (H(wx + 5) - H(wx - 5)) / 10,
        gap = Yi - h,
        cp = R - gap;
      gaps[i] = gap;
      sl += m / 2;
      if (cp > 0) {
        gr++;
        const f = Math.max(0, k * cp + dm * (m * V - (VY + ax * W * c)) + (cp > room ? bumpStop() * (cp - room) : 0));
        F += f;
        Q += f * ax;
      }
    });
    F = Math.min(F, 6500);
    if (wreck && !wreck.snow) F = Q = gr = 0;
    const ax = wreck ? -V * 1.6 : gr ? driveAccel(sl) : 0;
    V += ax * DT;
    X += V * DT;
    const ay = F - G;
    VY += ay * DT;
    Y += VY * DT;
    al = (Q - F * AXM) / INERTIA - W * 1.2;
    W += al * DT;
    A += W * DT;
    A = Math.max(-0.8, Math.min(0.8, A));
    motionStep(felt(ax), ay, al);
    /* înclinarea pe arcuri o simte și marfa */
    /* suspensia bună oprește o parte din zdruncinătură înainte să ajungă la marfă */
    const ride = G + (F - G) * (1 - tier('susp') * CONFIG.upgrades.susp.smooth);
    gx = -felt(ax) * c - ride * s - G * lean * 0.8;
    gy = ride * c - felt(ax) * s; // greutatea aparentă, y în jos
    if (mode === 'drive') shockStep(ride);
    const back = ride * s + G * lean * 0.8 + Math.max(0, felt(ax)) * c * CONFIG.gate.pull;
    flapStep(back, gy);
    slideStep(back, gy);
    if (F > 3600) for (const o of items) hurt(o, (F / G) * 1.35 * (1 - tier('susp') * CONFIG.upgrades.susp.gentler));
    if (F > 3000) {
      shake = Math.min(9, F / 700);
      fxBump(F);
    }
    if (mode === 'drive' && !fin && !yard) time += DT;
    routeStep();
    hillsStep();
    winterStep();
    coastStep();
    nightStep();
    if (L.endless) tourStep();
    pianoFeel(F);
    if (!fin && !route.stops.length && X >= route.goal) {
      fin = 0.01;
      gas = false;
      fxDeliver(items.map((o) => toWorld(o.b.position)), true);
    }
    if (fin && Math.abs(V) < 4) {
      fin += DT;
      if (fin > 0.7 && mode === 'drive' && !nextStop()) finish();
    }
    if (mode === 'drive' && !fin && !wreck && !mine(items).length && !aside.length && !chasing() && !hasRescue()) {
      finish();
    }
    crane();
    yardStep();
    if (!yard) unload();
  }
  if (mode === 'load' && L.ferry) gx = ferrySway();
  if (mode === 'load' && tray.length) moveHeld();
  for (const o of items) {
    const b = o.b,
      m = b.mass,
      lt = o.def.light || 1,
      rx = b.position.x - AXM,
      ru = -b.position.y;
    let fx = gx * lt * (o.def.r || o.def.grip ? 1 : slipPull) + (al * ru + W * W * rx) * 0.8,
      fy = gy * lt + (al * rx - W * W * ru) * 0.8;
    /* covorul de cauciuc: marfa sare mai puțin de pe podea */
    if (mode === 'drive' && !o.def.light) fy += G * tier('mat') * CONFIG.upgrades.mat.hold;
    if (gust) {
      const area = o.def.r ? 56 : o.def.h;
      const sh = b.position.y > -wallH() ? 0.35 : 1;
      fx -= windForce() * by('air') * sh * Math.min(620, (150 * area) / 60 / Math.max(0.35, o.def.d));
    }
    if (o.def.air && V >= 0) fx -= HILLS.airPush * by('air') * o.def.air * (V / 560 + windForce() * 0.55) ** 2 * airAt(b.position);
    if (o.def.sway) swayStep(o, gx);
    if (o.def.tank) tankStep(o, gx, gy);
    const q = Math.hypot(fx, fy);
    if (q > 5200) {
      fx *= 5200 / q;
      fy *= 5200 / q;
    }
    b.force.x += m * fx * 1e-6;
    b.force.y += m * fy * 1e-6;
    if (o.def.melts) meltStep(o);
    if (mode === 'drive') rubStep(o);
    tunnelStep(o);
  }
  Engine.update(eng, DT * 1000);
  applyKicks();
  for (let i = items.length - 1; i >= 0; i--) {
    const o = items[i],
      p = o.b.position;
    const out = p.y > 14 || p.x < BED0 - 150 || p.x > FRONT + 78;
    if (!out) continue;
    Composite.remove(eng.world, o.b);
    items.splice(i, 1);
    if (mode === 'load') {
      tray.push({ k: o.k, to: o.to });
      sel = tray.length - 1;
      drawTray();
      toast(tr('slipped'));
    } else {
      const c = Math.cos(A),
        s = Math.sin(A),
        v = Body.getVelocity(o.b);
      debris.push({
        o,
        x: X + p.x * c + p.y * s,
        y: Y + p.x * s - p.y * c,
        vx: V * 0.6 + v.x * 60,
        vy: VY - v.y * 60,
        a: -A + o.b.angle,
        w: v.x * 0.4,
      });
      if (!fin && !wreck) {
        toast(
          tr(!o.broken && !chasing() && rescues < craneLifts() ? 'fellBack' : 'fell', { item: theItem(o.k) }),
        );
        Sound.play('lost');
        feel('scared', 1.6);
        face.back = 1.4;
      }
    }
  }
  for (const d of debris) {
    d.vy -= G * DT;
    d.x += d.vx * DT;
    d.y += d.vy * DT;
    d.a += d.w * DT;
    const f = d.o.def,
      tilt = Math.atan((H(d.x + 5) - H(d.x - 5)) / 10),
      side = d.a + tilt;
    const q = H(d.x) + (f.r || (Math.abs(Math.cos(side)) * f.h + Math.abs(Math.sin(side)) * f.w) / 2);
    if (!d.sunk) checkSunk(d);
    if (d.y < q) {
      d.y = q;
      if (d.vy < 0) {
        itemHit(d.o, -d.vy / 60);
        fxHit(d.o, -d.vy / 60, d);
        if (mode === 'drive' && !fin && !d.sunk) hurt(d.o, -d.vy / 60, d);
        d.vy *= -0.3;
      }
      d.vx *= 0.97;
      d.w *= 0.95;
      /* se așază pe una dintre laturi */
      if (!f.r) d.a += (Math.round(side / (Math.PI / 2)) * (Math.PI / 2) - side) * 0.08;
      d.rest = Math.abs(d.vx) < 25;
    }
  }
  fxStep();
  if (mode === 'load' && !tray.length) settle += DT;
}
