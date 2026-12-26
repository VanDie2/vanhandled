/*
  route.js: ce întâlnești pe drum: semne, semafoare, opriri, checkpointuri și instrucțiuni.
  Unde stă fiecare se scrie în levels.js. Cifrele sunt în config.js, la route.
  Desenul lor e în scenery.js.
*/
const ROUTE = CONFIG.route;

/* ---------- starea drumului ----------
   route = semne, semafoare, opriri și checkpointuri, făcut de buildRoad în levels.js
   got = ce s-a livrat deja la opriri. aside = obiecte date la o parte de macara, cât scoate altceva
   dropped = obiecte livrate, care rămân lângă casă sau pe rampă. fines = câte amenzi ai luat
   snap = starea salvată la ultimul checkpoint. usedCp = a continuat de la un checkpoint
   paidBefore = cât s-a plătit deja pentru cursa asta, ca să nu se plătească de două ori */
let got = [],
  aside = [],
  dropped = [],
  fines = 0,
  snap = null,
  usedCp = false,
  paidBefore = 0;

function resetRoute() {
  got = [];
  aside = [];
  dropped = [];
  fines = paidBefore = 0;
  snap = null;
  usedCp = false;
  wreck = null;
  resetYard();
}

/* oprirea la care trebuie să ajungi acum (sau nimic, dacă nivelul n-are opriri ori s-au terminat) */
const nextStop = () => route.stops.find((s) => !s.done);
const isLast = (s) => s === route.stops[route.stops.length - 1];
/* a trecut de locul unde trebuia să oprească */
const mustReverse = () => {
  const s = mode === 'drive' && !fin && nextStop();
  return !!s && X > s.x + s.half;
};

/* bariera de după o oprire: nu te lasă mai departe până nu livrezi */
const gateLimit = () => {
  const s = nextStop();
  return s ? s.gate - FRONT - ROUTE.gateRoom : Infinity;
};

/* ce mai e de dat jos la oprirea asta */
function wantedAt(s) {
  if (s.take) {
    const left = s.n - s.count;
    return left > 0 ? items.filter((o) => o.k === s.take && !o.extra) : [];
  }
  const nr = route.stops.indexOf(s);
  return items.filter((o) => (o.to ?? route.stops.length - 1) === nr);
}
/* obiectele care stau peste cel dat, direct sau unul peste altul */
function above(o, seen = new Set()) {
  for (const q of items) {
    if (q === o || seen.has(q)) continue;
    const a = q.b.bounds,
      b = o.b.bounds;
    const over = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x) > 6;
    if (over && q.b.position.y < b.min.y + 14) {
      seen.add(q);
      above(q, seen);
    }
  }
  return seen;
}

/* locul unde se lasă un obiect livrat, în lume */
function dropSpot(s, o) {
  const w = o.def.r ? o.def.r * 2 : o.def.w,
    h = o.def.r ? o.def.r * 2 : o.def.h;
  if (s.used + w > 330) {
    s.used = 0;
    s.pile = s.high;
  }
  const x = s.x - s.half - REAR - 20 - s.used - w / 2;
  const y = H(x) + s.pile + h / 2;
  s.used += w + 6;
  s.high = Math.max(s.high, s.pile + h);
  return { x, y };
}

/* pornește macaraua: kind = 'rescue', 'out' (livrează), 'aside' (dă la o parte) sau 'back' (pune la loc) */
function startLift(kind, o, from, to, time) {
  const big = o.def.r || Math.max(o.def.w, o.def.h) / 2;
  const a0 = from.a - Math.round((from.a - to.a) / Math.PI) * Math.PI;
  lift = { kind, o, time: craneTime(time), t: 0, x0: from.x, y0: from.y, a0, x1: to.x, y1: to.y, a1: to.a };
  lift.top = Math.min(-60, topY()) - big - 14;
  lift.boom = Math.min(-150, lift.top - big - 24);
}
function takeOut(kind, o, to) {
  const from = { x: o.b.position.x, y: o.b.position.y, a: o.b.angle };
  Composite.remove(eng.world, o.b);
  items.splice(items.indexOf(o), 1);
  const time = isLast(nextStop()) ? ROUTE.lastUnloadTime : ROUTE.unloadTime;
  startLift(kind, o, from, to, time);
}

/* macaraua a terminat o mișcare la o oprire */
function liftDone(l) {
  if (l.kind === 'out') {
    const s = nextStop(),
      p = toWorld({ x: l.x1, y: l.y1 });
    got.push({ k: l.o.k, broken: l.o.broken, hp: l.o.hp, extra: l.o.extra });
    dropped.push({ o: l.o, x: p.x, y: p.y, a: l.a1 });
    s.count++;
    Sound.play('coins');
    fxDeliver([p]);
  } else if (l.kind === 'aside') aside.push({ o: l.o, x: l.x1, y: l.y1, a: l.a1 });
  else if (l.kind === 'rescue') hangRescue(l.o);
  else {
    const o = mkItem(l.o.k, l.x1, l.y1, l.a1, l.o.to);
    keepState(o, l.o);
    o.extra = l.o.extra;
    Body.setVelocity(o.b, { x: 0, y: 0 });
  }
}

/* descarcă la oprirea curentă, câte un obiect */
function unload() {
  const s = nextStop();
  if (mode !== 'drive' || lift || !s) return;
  if (!s.busy) {
    if (Math.abs(X - s.x) > s.half || gas || rev || Math.abs(V) > 6) return;
    s.busy = true;
    s.wait = 0.25; // marfa se liniștește puțin
    if (isLast(s)) fin = 0.01; // ceasul s-a oprit
  }
  s.wait -= DT;
  if (s.wait > 0) return;
  s.wait = 0.12;
  const want = wantedAt(s);
  if (want.length) {
    /* întâi cel mai ușor de scos */
    let best = null;
    for (const o of want) {
      const top = above(o);
      if (!best || top.size < best.top.size || (top.size === best.top.size && o.b.position.y < best.o.b.position.y))
        best = { o, top };
    }
    if (!best.top.size) {
      const at = toTruck(dropSpot(s, best.o));
      takeOut('out', best.o, { x: at.x, y: at.y, a: 0 });
    } else {
      const o = [...best.top].find((q) => !above(q).size) || [...best.top][0];
      s.blocked = (s.blocked || 0) + 1;
      toast(tr('inTheWay', { item: theItem(o.k) }));
      takeOut('aside', o, { x: BED0 - 70 - aside.length * 26, y: -30 - aside.length * 6, a: 0 });
    }
    return;
  }
  if (aside.length) {
    const p = aside.pop(),
      spot = findSpot(p.o.def);
    startLift('back', p.o, p, spot, ROUTE.unloadTime);
    return;
  }
  s.busy = false;
  s.done = true;
  if (!isLast(s)) toast(tr(s.count ? 'stopDone' : 'stopEmpty'));
}

/* instrucțiuni scurte: fiecare apare o singură dată, prima oară când întâlnești lucrul respectiv */
function hint(name, x, text = 'hint_' + name) {
  /* la nivelul 1 explică ghidul (guide.js) */
  if (guideOn()) return;
  const ahead = x - X - FRONT;
  if (save.seen[name] || ahead > 620 || ahead < 0) return;
  save.seen[name] = true;
  store();
  toast(tr(text), ROUTE.hintTime);
}

/* ---------- bariera ----------
   Urcă și coboară singură. t = unde e în ciclu, arm = cât e de ridicată (1 = sus), left = câte secunde până se schimbă.
   Dacă e jos și ajungi prea aproape, șoferul frânează singur, brusc */
const BOOM = CONFIG.boom;
const newBoom = (x, v = {}) => ({ x, up: v.up || BOOM.up, down: v.down || BOOM.down, t: Math.random() * 5, arm: 1, left: 0, runs: false, slammed: false });
const boomOpen = (q) => q.t < q.up;
function boomStep(q) {
  const nose = X + FRONT;
  if (nose < q.x - 2200 || X + BED0 > q.x + 900) return;
  if (nose > q.x) railStep(q);
  crossingSound(q);
  /* cât trece camionul pe sub ea, stă sus */
  if (nose > q.x - 14 && X - REAR < railX(q) + 160) return void ((q.t = Math.min(q.t, q.up * 0.5)), (q.arm = Math.min(1, q.arm + DT / BOOM.swing)));
  const was = boomOpen(q);
  q.t = (q.t + DT) % (q.up + q.down);
  if (was && !boomOpen(q)) q.runs = true; // trenul vine doar dacă bariera tocmai a coborât
  q.left = boomOpen(q) ? q.up - q.t : q.up + q.down - q.t;
  q.arm += Math.max(-DT / BOOM.swing, Math.min(DT / BOOM.swing, (boomOpen(q) ? 1 : 0) - q.arm));
}
const nextBoom = () => route.booms.find((q) => q.x > X + FRONT - 14);
function boomBrake() {
  const q = nextBoom();
  if (!q || boomOpen(q) || (V <= 0 && !gas)) return false;
  if (q.x - X - FRONT > (V * V) / (2 * HILLS.sheep.slam) + 26) return false;
  if (V > 130 && !q.slammed) {
    q.slammed = true;
    toast(tr('boomStop'), 2.2);
    feel('scared', 1.4);
    Sound.impact('metal', 0.8, 1);
  }
  return true;
}

/* semafoare, checkpointuri și instrucțiuni, la fiecare pas */
function routeStep() {
  if (mode !== 'drive') return;
  const nose = X + FRONT;
  for (const l of route.lights) {
    if (l.stays) {
      l.passed = l.passed || nose > l.x;
      continue;
    }
    if (l.t === undefined) {
      if (nose > l.x - l.near) l.t = 0;
    } else l.t += DT;
    const t = l.t ?? -1;
    l.color = t < 0 ? 'green' : t < ROUTE.yellow ? 'yellow' : t < ROUTE.yellow + l.red ? 'red' : 'green';
    if (!l.passed && nose > l.x) {
      l.passed = true;
      if (l.color === 'red') {
        l.flash = T;
        fines++;
        if (L.endless) tourFine();
        else toast(tr('fine', { n: ROUTE.fine }));
        Sound.play('fail');
      }
    }
  }
  if (!route.lateTold && tooLate()) {
    route.lateTold = true;
    toast(tr('tooLate'), 2.4);
    feel('scared', 1.6);
  }
  for (const q of route.booms) boomStep(q);
  if (route.booms[0]) hint('boom', route.booms[0].x);
  if (route.signs[0]) hint('sign', route.signs[0].x);
  for (const l of route.lights) if (!l.stays) hint('light', l.x);
  hillsHints();
  winterHints();
  coastHints();
  nightHints();
  if (route.picks[0]) hint('pick', route.picks[0].x);
  if (route.blocks[0]) hint('block', route.blocks[0].x);
  if (route.cps[0]) hint('checkpoint', route.cps[0].x);
  const s = nextStop();
  if (s && !s.told && X > s.x + s.half + 40) {
    s.told = true;
    toast(tr('missedStop'));
  }
  for (const c of route.cps)
    if (!c.hit && X >= c.x) {
      c.hit = true;
      if (mine(items).length) saveCheckpoint(c);
    }
}

/* ---------- checkpointuri ---------- */
function saveCheckpoint(c) {
  snap = {
    x: c.x,
    time,
    fines,
    rescues,
    birds: puss ? puss.caught : 0,
    cargo: items.map((o) => ({
      k: o.k,
      to: o.to,
      broken: o.broken,
      wear: o.wear,
      hp: o.hp,
      extra: o.extra,
      melt: o.melt,
      water: o.water,
      x: o.b.position.x,
      y: o.b.position.y,
      a: o.b.angle,
    })),
    got: got.map((o) => ({ ...o })),
    yard: yardSnap(),
    dropped: [...dropped],
    stops: route.stops.map((s) => ({ done: s.done, count: s.count })),
  };
  toast(tr('checkpoint'));
  Sound.play('coins');
}
/* are rost să continui de acolo? Cu mai puțin de jumătate din marfă cursa nu mai poate fi câștigată */
const snapUseful = () => !!snap && mine([...snap.cargo, ...snap.got]).length >= L.it.length * CONFIG.rewards.minDelivered;
function resumeCheckpoint() {
  const s = snap,
    paid = Math.max(paidBefore, res ? res.paid : 0);
  if (!s) return;
  openLevel(lv);
  tray = [];
  snap = s;
  usedCp = true;
  paidBefore = paid;
  X = s.x;
  Y = H(X) + 62;
  time = s.time;
  fines = s.fines;
  rescues = s.rescues;
  got = s.got.map((o) => ({ ...o }));
  dropped = [...s.dropped];
  route.stops.forEach((q, i) => Object.assign(q, s.stops[i]));
  yardResume(s.yard);
  for (const c of route.cps) if (c.x <= X) c.hit = true;
  for (const l of route.lights) if (l.x < X + FRONT) l.passed = true;
  for (const f of route.flocks) if (f.x < X + FRONT + 60) f.go = 1;
  for (const q of route.lifts) if (q.a < X) lowerLift(q);
  for (const q of route.birds) if (q.x < X + 60) q.done = true;
  if (puss) puss.caught = s.birds;
  for (const q of route.balls) if (q.x < X + FRONT) q.on = q.done = true;
  /* patul cu arcuri e pus deja la deschiderea nivelului: se pune cel de la checkpoint în locul lui */
  for (const o of items.splice(0)) Composite.remove(eng.world, o.b);
  for (const o of s.cargo) keepState(mkItem(o.k, o.x, o.y, o.a, o.to), o).extra = o.extra;
  nightResume();
  startDriving();
}
