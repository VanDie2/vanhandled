/*
  yard.js: macaraua pe care o conduce jucătorul. Marfa sau cârligul se leagănă, iar el apasă SPACE (sau atinge ecranul) la momentul potrivit.
  Sunt trei feluri de ridicări:
    pick   = o macara de lângă drum îți dă marfă în plus. Nu e obligatorie: aduce bani, nu stele
    block  = ceva stă în mijlocul drumului: îl prinzi cu macaraua ta și îl arunci
    rescue = un obiect căzut, ridicat de macaraua ta: tu alegi unde îl lași în camion
  Cât lucrează macaraua, ceasul cursei stă. Unde sunt se scrie în levels.js, la CRANES. Cifrele sunt în config.js, la yard.
*/
const YARD = CONFIG.yard;
/* yard = ridicarea de acum sau nimic. kind = felul, phase = la ce pas e, t = de cât timp ține pasul, a = legănatul
   x, y = unde e cârligul sau obiectul (în sistemul camionului), o = obiectul, spot = locul cel mai bun, left = câte mai sunt de dat */
let yard = null;
let yardPay = 0; // banii pentru lăsări exacte și obstacole aruncate, în cursa asta
const bedMid = () => (BED0 + BED1) / 2;
const yardPicks = () => YARD.picks[lvl('crane')];
const yardSwing = () => YARD.swing * (1 - tier('crane') * YARD.calmer);
const halfWide = (d) => d.r || d.w / 2;
const halfTall = (d) => d.r || d.h / 2;
/* marfa care contează pentru stele: fără cea primită pe drum */
const mine = (list) => list.filter((o) => !o.extra);
/* cât plătește un obiect primit pe drum: crește de la primul nivel la ultimul */
const extraWorth = () => {
  const [a, b] = YARD.bonus;
  return a + ((b - a) * Math.max(0, lv)) / (LV.length - 1);
};
const extraPay = (list) => (L.endless ? 0 : Math.round(list.reduce((s, o) => s + (o.broken ? 0.4 : (o.hp ?? 1)) * extraWorth(), 0) + yardPay));

function resetYard() {
  yard = null;
  yardPay = 0;
}
const newPick = (x, kind) => ({ x, kind, done: false });
const newBlock = (x, look) => ({ x, look, w: YARD.blockWide, done: false });

/* locurile: drept, departe de pericole și unul de altul. at = partea din drum unde ar trebui să fie */
function placeCranes(level, hazards) {
  const taken = level.cp ? [route.cps[0].x] : [];
  const flat = (x, a, b) => {
    for (let q = x - a; q <= x + b; q += 12) if (Math.abs(H(q) - H(x)) > 0.6) return false;
    return true;
  };
  const free = (x, before, after) =>
    flat(x, 330, 230) &&
    taken.every((q) => Math.abs(q - x) > 700) &&
    hazards.every((h) => {
      const end = h.type === 'stop' ? h.stop.gate : h.type === 'boom' ? h.x1 + 260 : h.x1;
      return x < h.x0 - after || x > end + before;
    }) &&
    route.balls.every((q) => x < q.x - 700 || x > q.end + 500) &&
    route.rollers.every((q) => x < q.x - 500 || x > q.end + 500) &&
    route.outs.every((q) => x < q.x - 600 || x > q.end + 400);
  for (const [kind, at] of level.cranes || []) {
    const want = route.goal * at;
    let spot = null;
    /* întâi un loc larg; dacă nu există, unul mai strâmt */
    for (const room of [1, 0.72])
      for (let d = 0; d < route.goal * 0.45 && spot === null; d += 24)
        for (const x of [want + d, want - d]) if (spot === null && x > 1000 && x < route.goal - 700 && free(x, 430 * room, 520 * room)) spot = x;
    if (spot === null) continue;
    taken.push(spot);
    addCrane(kind, spot, TH[level.th], hazards);
  }
  hazards.sort((a, b) => a.x0 - b.x0);
}
const yardZone = (th) => (th.snow ? 'winter' : th.sea ? 'coast' : th.wood ? 'forest' : th.night ? 'night' : 'city');
function addCrane(kind, x, th, hazards) {
  const zone = yardZone(th);
  if (kind === 'pick') route.picks.push(newPick(x, YARD.goods[zone]));
  else route.blocks.push(newBlock(x, zone));
  hazards.push({ type: kind, x0: x, x1: x });
}

/* ceva stă în drum: dacă jucătorul nu oprește din timp, șoferul frânează singur, brusc */
const nextBlock = () => route.blocks.find((q) => !q.done && q.x > X);
const blockGap = (q) => q.x - q.w / 2 - X - FRONT;
function blockBrake() {
  const q = nextBlock();
  if (!q || (V <= 0 && !gas) || blockGap(q) > (V * V) / (2 * HILLS.sheep.slam) + 26) return false;
  if (V > 130 && !q.slammed) {
    q.slammed = true;
    toast(tr('blockStop'), 2.2);
    feel('scared', 1.4);
    Sound.play('airBrake');
  }
  return true;
}

/* prima oară când se leagănă ceva, scrie ce ai de făcut */
function yardTell() {
  if (save.seen.yard) return;
  save.seen.yard = true;
  store();
  toast(tr('hint_yard'), 4);
}
function yardPhase(phase) {
  if (phase === 'swing') yardTell();
  yard.phase = phase;
  yard.t = 0;
}
function openYard(kind, more) {
  yard = { kind, phase: 'come', t: 0, a: -1.2, x: 0, y: 0, tries: 0, ...more };
  gas = rev = false;
  Sound.play('creak');
  showKeys([[kind === 'block' ? 'yardGrab' : 'yardDrop', ['Space', 'capSpace']]]);
}
function closeYard() {
  yard = null;
  time = Math.max(0, time - (L.endless ? 0 : YARD.refund)); // și timpul pierdut cu oprirea
  if (mode === 'drive') showKeys(driveHints());
  readControls();
}
/* agață obiectul deasupra camionului */
function hangItem(def) {
  const spot = findSpot(def, yard.kind === 'pick'),
    half = halfWide(def),
    /* obiectul din macaraua de lângă drum poate și rata camionul, prin spate. Cel recuperat, nu */
    from = yard.kind === 'pick' ? BED0 - YARD.over : BED0 + 4 + half,
    to = BED1 - 4 - half;
  yard.def = def;
  yard.spot = spot;
  yard.mid = (from + to) / 2;
  yard.wide = Math.max(0, (to - from) / 2);
  /* ținta trebuie să fie acolo unde ajunge legănatul */
  spot.x = Math.max(from, Math.min(to, spot.x));
  yard.hang = Math.min(-wallH() - 20, topY()) - halfTall(def) - YARD.high;
}

function yardStep() {
  if (mode !== 'drive' || fin || wreck) {
    if (yard && (wreck || mode !== 'drive')) yard = null;
    return;
  }
  if (!yard) return void findYard();
  yard.t += DT;
  if (yard.kind === 'block') blockStep();
  else dropStep();
}
function findYard() {
  if (lift || route.stops.some((s) => s.busy) || chasing()) return;
  for (const q of route.picks) {
    if (q.done) continue;
    const off = X + bedMid() - q.x;
    if (off > YARD.half + 60) {
      q.done = q.missed = true;
      continue;
    }
    if (Math.abs(off) > YARD.half || Math.abs(V) > 6 || gas || rev) continue;
    q.done = q.busy = true;
    openYard('pick', { q, left: L.endless ? Math.max(1, Math.min(yardPicks(), L.it.length + 2 - items.length)) : yardPicks() });
    hangItem(IT[q.kind]);
    yard.x0 = q.x - X;
    return;
  }
  const b = nextBlock();
  if (b && blockGap(b) < 190 && Math.abs(V) < 6) {
    openYard('block', { q: b });
    yard.mid = b.x - X;
    yard.wide = YARD.reach;
  }
}

/* jucătorul a apăsat */
function yardPress() {
  if (!yard || yard.phase !== 'swing' || yard.t < 0.25 || paused) return false;
  yard.pressed = true;
  return true;
}
const ease3 = (u) => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u));
function swingNow() {
  yard.a += yardSwing() * DT;
  yard.x = yard.mid + Math.sin(yard.a) * yard.wide;
}

/* ---------- lăsatul unui obiect în camion ---------- */
function dropStep() {
  const y = yard;
  if (y.phase === 'come') {
    const u = ease3(y.t / YARD.come),
      to = y.mid + Math.sin(y.a) * y.wide;
    y.x = y.x0 + (to - y.x0) * u;
    y.y = y.hang - (1 - u) * 50;
    if (y.t > YARD.come) yardPhase('swing');
  } else if (y.phase === 'swing') {
    swingNow();
    y.y = y.hang;
    /* dacă nu apasă nimeni, macaraua îl lasă singură la locul bun, dar fără bani în plus */
    const auto = y.t > YARD.auto && (Math.abs(y.x - y.spot.x) < 8 || y.t > YARD.auto * 2);
    if (!y.pressed && !auto && y.wide > 3) return;
    letGo(auto && !y.pressed);
  } else if (y.phase === 'fall' && y.t > YARD.settle) {
    const ok = items.includes(y.it);
    if (y.kind === 'pick') {
      if (ok) toast(y.exact ? tr('yardExact', { n: YARD.exact }) : tr('yardLoaded'), 1.8);
      else toast(tr('yardMiss'), 2);
      if (--y.left > 0) {
        y.pressed = false;
        hangItem(IT[y.q.kind]);
        y.x0 = y.q.x - X;
        y.a = -1.2;
        return yardPhase('come');
      }
      y.q.busy = false;
    } else if (y.exact) toast(tr('yardExact', { n: YARD.exact }), 1.8);
    closeYard();
  }
}
function letGo(auto) {
  const y = yard,
    flat = y.kind === 'rescue' ? y.spot.a : 0,
    it = mkItem(y.kind === 'rescue' ? y.o.k : y.q.kind, y.x, y.y, flat, y.o && y.o.to);
  if (y.kind === 'rescue') keepState(it, y.o), (it.extra = y.o.extra);
  else if (!L.endless) it.extra = true;
  /* pleacă din cârlig cu puțin din legănat */
  Body.setVelocity(it.b, { x: (Math.cos(y.a) * yardSwing() * y.wide * YARD.carry) / 60, y: 0 });
  y.it = it;
  y.exact = !auto && Math.abs(y.x - y.spot.x) < YARD.exactAt;
  if (y.exact && !L.endless) yardPay += YARD.exact;
  if (y.exact) {
    Sound.play('coins');
    fxDeliver([toWorld({ x: y.x, y: y.y })]);
    feel('happy', 1.5);
  }
  Sound.play('clank');
  yardPhase('fall');
}
/* un obiect căzut a ajuns deasupra camionului */
function hangRescue(o) {
  openYard('rescue', { o });
  hangItem(o.def);
  yard.x0 = yard.mid;
  yard.x = yard.mid;
  yard.a = 0;
  yard.y = yard.hang;
}

/* ---------- aruncatul unui obstacol ---------- */
function blockStep() {
  const y = yard,
    q = y.q;
  if (y.phase === 'come') {
    y.x = BED1 + 14 + (y.mid + Math.sin(y.a) * y.wide - BED1 - 14) * ease3(y.t / YARD.come);
    y.y = -YARD.hookHigh;
    if (y.t > YARD.come) yardPhase('swing');
  } else if (y.phase === 'swing') {
    swingNow();
    y.y = -YARD.hookHigh;
    const off = Math.abs(y.x - y.mid),
      auto = y.t > YARD.auto && off < 8;
    if (!y.pressed && !auto) return;
    y.pressed = false;
    y.good = off < YARD.grab + tier('crane') * 3;
    yardPhase('grab');
  } else if (y.phase === 'grab') {
    /* cârligul coboară. Dacă a nimerit, prinde; dacă nu, lovește drumul și urcă la loc */
    const u = Math.min(1, y.t / 0.3),
      low = y.good ? 4 : 44;
    y.y = -YARD.hookHigh + (YARD.hookHigh + low) * (u < 1 ? ease3(u) : 1);
    if (u < 1) return;
    Sound.play('clank');
    if (y.good) return yardPhase('haul');
    toast(tr('yardAgain'), 1.3);
    yardPhase('miss');
  } else if (y.phase === 'miss') {
    y.y = 44 - (YARD.hookHigh + 44) * ease3(y.t / 0.4);
    if (y.t > 0.4) yardPhase('swing');
  } else if (y.phase === 'haul') {
    const u = ease3(y.t / 0.7);
    y.y = 4 - (YARD.hookHigh - 30) * u;
    /* se leagănă înapoi, ca să-și ia avânt */
    y.x = y.mid + Math.sin(Math.min(1, y.t / 0.7) * Math.PI) * -46;
    q.up = { x: y.x - y.mid, y: YARD.hookHigh * 0.86 * u, a: Math.sin(y.t * 7) * 0.12, s: 1 };
    if (y.t > 0.7) {
      Sound.play('clank');
      feel('happy', 2);
      yardPhase('fling');
      shake = 6;
    }
  } else if (y.phase === 'fling') {
    /* zboară departe, în decor, și se face tot mai mic */
    const u = Math.min(1, y.t / YARD.fly);
    q.up = { x: 520 * u, y: YARD.hookHigh * 0.86 + 420 * u - 640 * u * u, a: u * 9, s: 1 - 0.72 * u };
    y.x = y.mid + Math.sin(Math.min(1, u * 2) * Math.PI) * 70;
    y.y = -YARD.hookHigh;
    if (u < 1) return;
    q.done = true;
    q.up = null;
    Sound.impact(yardSound[q.look], 0.8, 2);
    puff(q.x + 520, H(q.x + 520) + 40, 0, 40, 26, TH[L.th].snow ? 'snow' : 'dust', 0.9, 0.6);
    if (!L.endless) yardFound();
    closeYard();
  }
}
const yardSound = { city: 'metal', night: 'metal', forest: 'wood', winter: 'glass', coast: 'wood' };
/* pentru un obstacol dat la o parte primești câțiva bani, o singură dată pe cursă fiecare */
function yardFound() {
  yardPay += YARD.clear;
  toast(tr('yardClear', { n: YARD.clear }), 1.8);
}

/* ce se ține minte la checkpoint */
const yardSnap = () => ({ pay: yardPay, picks: route.picks.map((q) => q.done), blocks: route.blocks.map((q) => q.done) });
function yardResume(s) {
  yardPay = s.pay;
  route.picks.forEach((q, i) => (q.done = s.picks[i]));
  route.blocks.forEach((q, i) => (q.done = s.blocks[i]));
}
