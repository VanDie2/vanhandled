/*
  care.js: două lucruri care fac drumul să se simtă adevărat:
  1. starea mărfii: fiecare obiect pornește la 100% și pierde câte puțin când se freacă de podea, când e lovit și când suspensia ajunge la fund.
     Plata și stelele țin cont de ea. La 0% un obiect fragil se sparge.
  2. legănatul caroseriei: mașina stă pe arcuri, deci se lasă pe spate la gaz, pe bot la frână și rămâne puțin în urma roților la gropi.
  Cifrele sunt în config.js, la care și motion.
*/
const CARE = CONFIG.care,
  MOTION = CONFIG.motion;

/* ---------- starea mărfii ---------- */
/* cât de ușor se strică un obiect: cele care se pot sparge, mai repede */
const tender = (d) => (d.frag ? Math.max(0.9, Math.min(1.3, CARE.fragile * (7 / d.frag))) : d.mat === 'soft' ? 0.7 : 1);
/* scade starea. much = cât, din 1. why = 'rub', 'hit' sau 'bump' */
function harm(o, much, why) {
  if (mode !== 'drive' || fin || wreck || o.broken || !(much > 0)) return;
  if (why === 'hit') much *= 1 - tier('mat') * CONFIG.upgrades.mat.cushion;
  much *= tender(o.def) * (L.guide ? 0.6 : 1);
  o.hp = Math.max(o.def.frag ? 0 : CARE.least, o.hp - much);
  o.sore = (o.sore || 0) + much; // cât s-a adunat de la ultimul număr arătat pe ecran
  if (o.hp < CARE.worn) o.wear = 1;
  if (o.sore > 0.03 && T - (o.told || -9) > 0.5) {
    const p = toWorld(o.b.position);
    spawn({ kind: 'text', text: '-' + Math.round(o.sore * 100) + '%', x: p.x, y: p.y + (o.def.h || 50) / 2 + 12, vx: V, vy: 46, life: 0.9, hurt: o.sore > 0.08 });
    o.told = T;
    o.sore = 0;
  }
  if (o.hp <= 0) smash(o);
}
/* obiectul e distrus: ca atunci când se sparge */
function smash(o, at) {
  o.broken = true;
  o.hp = 0;
  toast(tr('broke', { item: theItem(o.k) }));
  Sound.play(o.k === 'cake' ? 'splat' : 'shatter');
  fxBreak(o, at || toWorld(o.b.position));
}
/* la fiecare pas: frecarea de podea. Covorul ține marfa pe loc, deci se freacă mai puțin */
function rubStep(o) {
  const b = o.b,
    /* viteza tălpii pe podea: un obiect înalt care doar se clatină nu se freacă */
    v = Body.getVelocity(b).x - Body.getAngularVelocity(b) * (b.bounds.max.y - b.position.y);
  o.slide = 0;
  if (o.def.r || o.def.grip || o.def.tank || Math.abs(v) < CARE.rubFrom || b.bounds.max.y < -7) return;
  o.slide = v;
  harm(o, Math.min(CARE.rubMost, Math.abs(v)) * CARE.rub * (1 - tier('mat') * CONFIG.upgrades.mat.softer), 'rub');
}
/* suspensia lovită la fund: toată marfa primește un șoc. F = cât împing arcurile */
function shockStep(F) {
  if (F < CARE.shockFrom) return;
  for (const o of items) if (o.b.bounds.max.y > -120) harm(o, Math.min(CARE.shockMost, F - CARE.shockFrom) * CARE.shock * DT, 'bump');
}
/* cerințele cresc de la primul la ultimul nivel */
const levelPart = () => (L.endless ? 1 : lv / (LV.length - 1));
const rising = ([a, b]) => a + (b - a) * levelPart();
/* cât trebuie să rămână din marfă pentru 2 (which = 0) sau 3 stele (which = 1) */
const careNeed = (which) => rising(CARE.stars.map((q) => q[which]));
/* starea întregii mărfi a nivelului: ce s-a spart sau a căzut numără 0, altfel cifra ar crește când pierzi ceva */
const cargoCare = (list) => mine(list).reduce((s, o) => s + (o.broken ? 0 : (o.hp ?? 1)), 0) / L.it.length;
/* marfa care e încă la tine: din camion, livrată și cea mutată chiar acum de macara la o oprire */
const cargoKept = () => [...items, ...got, ...aside.map((q) => q.o), ...(lift && lift.kind !== 'rescue' ? [lift.o] : [])];
const careNow = () => cargoCare(cargoKept());

/* starea mărfii în bara de sus: verde = încă de 3 stele, portocaliu = de 2, roșu = prea stricată, spartă sau pierdută */
let careSeen = -1;
function careHud() {
  const kept = mine(cargoKept()),
    n = Math.round(careNow() * 100),
    /* cu ceva spart sau pierdut nu se mai pot lua 2 stele, oricât de bine e restul */
    whole = kept.length >= L.it.length && kept.every((o) => !o.broken),
    is = !whole ? 'bad' : n >= Math.round(careNeed(1) * 100) ? 'good' : n >= Math.round(careNeed(0) * 100) || L.guide ? 'mid' : 'bad';
  if ($('care').dataset.is !== is) $('care').dataset.is = is;
  if (n === careSeen) return;
  if (n < careSeen && !calm()) {
    $('care').classList.remove('hit');
    void $('care').offsetWidth; // pornește animația din nou
    $('care').classList.add('hit');
  }
  careSeen = n;
  $('careN').textContent = n + '%';
  $('careBar').style.width = n + '%';
}

/* ---------- legănatul caroseriei: doar cum arată, plus puțină înclinare pe care o simte marfa ----------
   lean = cât e înclinată față de roți (+ = botul sus). heave = cât s-a ridicat sau lăsat pe arcuri */
let lean = 0,
  leanV = 0,
  heave = 0,
  heaveV = 0;
function motionReset() {
  lean = leanV = heave = heaveV = 0;
}
/* a = accelerația mașinii înainte, up = în sus, turn = cât de repede se rotește */
function motionStep(a, up, turn) {
  const soft = 1 - tier('susp') * MOTION.firmer,
    w = MOTION.pace * (1 + tier('susp') * 0.05),
    calmer = 2 * w * (MOTION.damping + tier('susp') * MOTION.damper);
  const want = Math.max(-1, Math.min(1, a / 600)) * MOTION.squat * soft;
  leanV += (-(lean - want) * w * w - leanV * calmer - Math.max(-60, Math.min(60, turn)) * MOTION.lag * soft) * DT;
  lean += leanV * DT;
  heaveV += (-heave * w * w - heaveV * calmer - Math.max(-9000, Math.min(9000, up)) * MOTION.float * soft) * DT;
  heave += heaveV * DT;
  const most = MOTION.travel;
  if (Math.abs(heave) > most) (heave = Math.sign(heave) * most), (heaveV *= -0.2);
  if (Math.abs(lean) > MOTION.most) (lean = Math.sign(lean) * MOTION.most), (leanV *= -0.2);
}
