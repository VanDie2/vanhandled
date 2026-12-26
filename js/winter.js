/*
  winter.js: ce e nou în lumea 3: gheață, podul mobil, pisica și păsările, bulgărele care te urmărește, lebăda care se topește.
  Unde stă fiecare se scrie în levels.js. Cifrele sunt în config.js, la winter. Desenul lor e în winterdraw.js.
*/

/* ---------- gheața și focurile ---------- */
const inZone = (list, x) => list.some((q) => x > q.a && x < q.b);
/* camionul e pe gheață dacă măcar o roată e pe ea */
const onIce = () => mode === 'drive' && AX.some((ax) => inZone(route.ice, X + ax));
const nearFire = () => inZone(route.warm, X);

/* ---------- podul mobil ----------
   E ridicat: în locul lui e apă. Începe să coboare la `wait` secunde după ce te apropii.
   up = cât e de ridicat, de la 1 la 0. Cât timp nu e jos de tot, e o ruptură în drum (route.gaps) */
function lowerLift(q) {
  q.up = 0;
  q.done = true;
  for (let x = q.a; x <= q.b; x += 4) hs[(x + PRE) / 4] = q.land;
  route.gaps = route.gaps.filter((o) => o !== q);
}
function liftStep(q) {
  if (q.done || wreck) return;
  if (X + FRONT > q.a - WINTER.lift.near) q.t += DT;
  if (q.t < q.wait) return;
  if (q.up === 1) Sound.play('creak');
  q.up = Math.max(0, 1 - (q.t - q.wait) / WINTER.lift.down);
  if (!q.up) lowerLift(q);
}

/* ---------- pisica ----------
   Nu e marfă: stă pe cabină și vânează. Înaintea fiecărei căsuțe cu păsări e o zonă verde pe drum.
   Apeși claxonul cât e pisica deasupra zonei și ea prinde mereu pasărea. Apeși prea devreme sau deloc: pasărea scapă.
   L.cat = câte păsări trebuie prinse ca să treci nivelul. */
let puss = null; // { t, q, home, caught, sulk } t = cât din săritură a trecut, de la 0 la 2 (1 = la pasăre)
const resetCat = () => (puss = L.cat ? { t: 0, q: null, caught: 0, sulk: 0 } : null);
/* locul ei, pe acoperișul cabinei */
const catSeat = () => toWorld({ x: BED1 + 46, y: -rig().cab + 6 });
const catZone = (q) => ({ a: q.x - WINTER.cat.before - WINTER.cat.zone, b: q.x - WINTER.cat.before });
const nextBird = () => route.birds.find((q) => !q.done);
/* unde e pisica acum, în lume */
function catPlace() {
  const s = catSeat();
  if (!puss.q) return { ...s, a: -A };
  const bird = { x: puss.q.x, y: H(puss.q.x) + WINTER.cat.feeder + 6 },
    u = puss.t <= 1 ? puss.t : 2 - puss.t,
    e = u * u * (3 - 2 * u),
    arc = Math.sin(u * Math.PI) * (puss.t <= 1 ? 46 : 26);
  return { x: s.x + (bird.x - s.x) * e, y: s.y + (bird.y - s.y) * e + arc, a: puss.t <= 1 ? -0.5 + u * 0.5 : 0.35 * u };
}
/* s-a apăsat claxonul */
function catJump() {
  const q = puss && mode === 'drive' && !fin && !wreck && nextBird();
  if (!q || puss.q) return;
  const x = catSeat().x,
    z = catZone(q);
  if (x < q.x - WINTER.cat.see) return;
  q.done = true;
  if (x < z.a - 6) {
    /* prea devreme: păsările se sperie de claxon */
    q.fly = T;
    puss.sulk = 2.2;
    toast(tr('catEarly'), 2);
    Sound.play('meow');
    return;
  }
  puss.q = q;
  puss.t = 0;
  Sound.play('meow');
}
/* ce scrie pe ecran la păsări */
function catNeed() {
  const q = puss && mode === 'drive' && !fin && !wreck && nextBird();
  if (!q || puss.q) return '';
  const x = catSeat().x,
    z = catZone(q);
  return x < q.x - WINTER.cat.see || x > z.b ? '' : x < z.a ? 'cat_wait' : 'cat_jump';
}
function catStep() {
  if (puss.sulk > 0) puss.sulk -= DT;
  if (puss.q) {
    const before = puss.t;
    puss.t += DT / (before < 1 ? WINTER.cat.leap : WINTER.cat.back);
    if (before < 1 && puss.t >= 1) catCatch(puss.q);
    if (puss.t >= 2) {
      puss.q = null;
      puss.t = 0;
    }
    return;
  }
  const q = nextBird();
  if (q && mode === 'drive' && catSeat().x > catZone(q).b) {
    /* a trecut zona fără să sară */
    q.done = true;
    q.fly = T;
    puss.sulk = 2.2;
    toast(tr('catLate'), 2);
    Sound.play('meow');
  }
}
function catCatch(q) {
  q.caught = true;
  q.fly = T;
  puss.caught++;
  toast(tr('catCaught', { n: puss.caught, all: L.cat }), 2);
  Sound.play('coins');
  feel('happy', 2);
  const p = catPlace();
  for (let i = 0; i < 16; i++) spawn({ kind: 'bit', x: p.x + 8, y: p.y + 6, vx: V * 0.5 + spread(110), vy: 20 + fr() * 140, life: 1.2, g: 160, s: 3 + fr() * 3, a: fr() * 6, w: spread(5), color: i % 3 ? '#e8604c' : '#ffffff' });
}

/* ---------- bulgărele ----------
   x = unde pornește urmărirea, end = unde se sparge. at = unde e acum, r = raza, spin = cât s-a rostogolit */
const newBall = (x, v) => ({ x, end: x + v.len, speed: v.speed, at: 0, r: WINTER.ball.r0, spin: 0, on: false, done: false });
const chasing = () => route.balls.find((q) => q.on && !q.done);
const ballGap = (q) => X + BED0 - 20 - (q.at + q.r * 0.9);
function ballStep(q) {
  const B = WINTER.ball;
  if (q.done) return;
  if (!q.on) {
    if (X + FRONT < q.x) return;
    q.on = true;
    q.at = X - B.lead;
    toast(tr('ballComing'), 2.2);
    feel('scared', 2);
  }
  const gap = ballGap(q);
  /* departe: se grăbește, ca să-l simți mereu în spate. Aproape: merge cu viteza lui, deci dacă tu mergi mai încet, te prinde */
  const v = gap > B.far ? Math.max(q.speed, V + (gap - B.far) * 1.5) : q.speed;
  q.at += v * DT;
  q.r = Math.min(B.r1, q.r + (v * DT) / 60);
  q.spin += (v * DT) / q.r;
  if (gap < 180) shake = Math.max(shake, 1.6 + (180 - gap) / 60);
  if (!lite && fr() < 0.25) puff(q.at + spread(50), H(q.at) + 8, v * 0.4 + spread(40), 30 + fr() * 60, 10 + fr() * 10, 'snow', 0.7, 0.8);
  if (gap <= 0 && !fin) {
    q.done = true;
    q.hit = T;
    startBuried();
  } else if (q.at > q.end || fin) {
    q.done = true;
    snowBurst(q.at, q.r);
    Sound.play('snowBreak');
  }
}
function snowBurst(x, r) {
  for (let i = 0; i < 40; i++) drop0(x + spread(r), H(x) + fr() * r * 1.8, spread(300), 60 + fr() * 330, fr() < 0.3 ? '#d5e6f0' : '#ffffff', 3 + fr() * 6);
  for (let i = 0; i < 10; i++) puff(x + spread(r), H(x) + fr() * r, spread(120), 30 + fr() * 60, 20 + fr() * 14, 'snow', 1, 0.9);
}
/* te-a prins: camionul rămâne îngropat în zăpadă. snow = 1 spune desenului că nu e o cădere în apă */
function startBuried() {
  if (wreck) return;
  wreck = { t: 0, y: H(X), snow: 1 };
  gas = rev = false;
  shake = 10;
  toast(tr('ballHit'), 2.4);
  Sound.play('snowBreak');
  feel('scared', 3);
  snowBurst(X, 110);
}

/* ---------- lebăda de gheață ----------
   melt = cât s-a topit, de la 0 la 1. Se face tot mai mică, iar la 1 nu mai rămâne nimic din ea */
const meltSize = (m) => 1 - WINTER.swan.shrink * Math.min(1, m || 0);
function meltStep(o) {
  if (mode !== 'drive' || fin || wreck || o.broken) return;
  const S = WINTER.swan,
    hot = nearFire(),
    before = o.melt || 0;
  o.melt = before + (DT / S.life) * (hot ? S.fire : 1);
  resizeMelt(o);
  if (fr() < DT * (hot ? 22 : 3)) {
    const p = toWorld({ x: o.b.position.x + spread(26), y: o.b.position.y + 20 });
    drop0(p.x, p.y, V * 0.8, 10, '#a9e0f2', 1.6 + fr() * 1.6);
  }
  for (const [at, text] of [[0.5, 'swanHalf'], [0.8, 'swanLow']]) if (before < at && o.melt >= at) toast(tr(text), 2.2);
  if (o.melt >= 1) {
    o.broken = true;
    toast(tr('swanGone'), 2.4);
    Sound.play('lost');
  }
}
/* mărimea adevărată, în trepte mici, ca să nu tremure marfa */
function resizeMelt(o) {
  const want = meltSize(o.melt),
    now = o.size || 1;
  if (now - want < 0.01 && want < now + 0.001) return;
  Body.scale(o.b, want / now, want / now);
  o.size = want;
}

/* ce se păstrează când un obiect iese din camion și intră la loc (macara, checkpoint) */
function keepState(o, from) {
  o.broken = from.broken;
  o.wear = from.wear;
  o.hp = from.hp ?? 1;
  if (from.water) o.water = from.water;
  if (from.melt) {
    o.melt = from.melt;
    resizeMelt(o);
  }
  return o;
}

/* ---------- la fiecare pas ---------- */
function winterStep() {
  if (mode === 'drive' && !wreck) for (const q of route.balls) ballStep(q);
  for (const q of route.lifts) liftStep(q);
  if (puss) catStep();
}
function winterHints() {
  const early = 330;
  /* unde e pod mobil, instrucțiunea lui vine înainte de gheață și o înlocuiește pe cea despre gheață */
  for (const [name, list] of [[route.lifts[0] ? 'lift' : 'ice', route.ice], ['warm', route.warm]]) if (list[0]) hint(name, list[0].a - early);
  if (route.balls[0]) hint('ball', route.balls[0].x - early);
}
