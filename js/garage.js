/*
  garage.js: ce ai cumpărat și ce ai câștigat: îmbunătățiri, camioane, personalizări. Cât de bun e camionul de acum.
  Ecranul garajului e în shop.js. Prețurile și cifrele sunt în config.js, la upgrades, trucks și style.
*/

/* ---------- mașina de acum ---------- */
const rig = () => CONFIG.trucks[rigId];
/* o mașină se vede în garaj după ce i s-a deschis zona */
const rigOpen = (id) => RIGS.indexOf(id) === 0 || isOpen(RIGS.indexOf(id) * PER_ZONE);
/* cifra mașinii: cât e scris la ea în config.js sau, dacă nu scrie nimic, 1 */
const by = (name) => rig()[name] ?? 1;
const lvl = (name) => save.up[name];
/* cât ajută treptele cumpărate: primele se simt cel mai tare */
const tier = (name) => CONFIG.upgradeGain[lvl(name)];

const topSpeed = () => CONFIG.truck.maxSpeed * by('speed') + tier('eng') * CONFIG.upgrades.eng.speed;
const enginePower = () => CONFIG.truck.enginePower * by('power') + tier('eng') * CONFIG.upgrades.eng.power;
const brakePower = (slippery) =>
  (slippery ? CONFIG.truck.brakePowerSlippery + tier('brk') * CONFIG.upgrades.brk.slippery : CONFIG.truck.brakePower + tier('brk') * CONFIG.upgrades.brk.power) * by('brake');
const iceBrake = () => CONFIG.winter.ice.brake * by('ice') + tier('brk') * CONFIG.upgrades.brk.ice;
const springForce = () => (CONFIG.truck.springStrength - tier('susp') * CONFIG.upgrades.susp.softer) * by('spring');
const springCalm = () => (CONFIG.truck.springDamping + tier('susp') * CONFIG.upgrades.susp.damping) * by('damping');
/* cât se poate strânge arcul până lovește fundul: atunci zdruncinătura e cea mai rea */
const springRoom = () => CONFIG.truck.springRoom + tier('susp') * CONFIG.upgrades.susp.room;
const wallH = () => CONFIG.truck.wallHeight + (rig().wall || 0) + tier('wall') * CONFIG.upgrades.wall.height;
/* cât de bine se ține marfa pe podea */
const floorGrip = (slippery) =>
  slippery ? CONFIG.cargo.gripSlippery * by('slip') + tier('mat') * CONFIG.upgrades.mat.gripSlippery : CONFIG.cargo.grip + tier('mat') * CONFIG.upgrades.mat.grip;
/* macaraua: câte obiecte ridică pe cursă, cât durează o mișcare, cât de departe ajunge */
const craneLifts = () => CONFIG.crane.maxPerRun + CONFIG.upgrades.crane.lifts[lvl('crane')];
const craneTime = (seconds) => seconds * (1 - tier('crane') * CONFIG.upgrades.crane.faster);
const craneReach = () => CONFIG.crane.reach + tier('crane') * CONFIG.upgrades.crane.reach;

/* ---------- banii ---------- */
/* prețul treptei următoare, rotunjit la 10; undefined dacă e la maximum */
const upCost = (name) => {
  const base = CONFIG.upgradeCosts[lvl(name)];
  return base && Math.round((base * CONFIG.upgrades[name].price) / 10) * 10;
};
const canUpgrade = () => Object.keys(CONFIG.upgrades).some((k) => upCost(k) <= save.money);
function buyUpgrade(name) {
  const cost = upCost(name);
  if (cost === undefined || cost > save.money) return false;
  save.money -= cost;
  save.up[name]++;
  store();
  return true;
}

/* ---------- personalizările ---------- */
const starCount = () => LV.reduce((sum, _, i) => sum + (save.stars[i] || 0), 0);
/* rangul pentru atâtea puncte adunate din toate cursele infinite: 0 = niciunul, 1 = primul. Praguri în config.js, la endless.ranks */
const rankOf = (score) => CONFIG.endless.ranks.filter((q) => score >= q.at).length;
/* câte curse sunt trecute cu adevărat, adică au deschis nivelul următor */
const runCount = () => LV.filter((_, i) => (save.stars[i] || 0) >= CONFIG.rewards.passStars).length;
const ownsStyle = (kind, id, stars = starCount(), runs = runCount()) => {
  const q = CONFIG.style[kind][id];
  return q.rank ? rankOf(save.endless.total) >= q.rank || !!save.own[kind + '_' + id] : q.stars ? stars >= q.stars : q.runs ? runs >= q.runs : !q.cost || !!save.own[kind + '_' + id];
};
function buyStyle(kind, id) {
  const { cost } = CONFIG.style[kind][id];
  if (!cost || ownsStyle(kind, id) || cost > save.money) return false;
  save.money -= cost;
  save.own[kind + '_' + id] = 1;
  store();
  return true;
}
/* toate lucrurile care se câștigă, nu se cumpără */
const PRIZES = Object.entries(CONFIG.style).flatMap(([kind, list]) => Object.keys(list).filter((id) => list[id].stars || list[id].runs || list[id].rank).map((id) => ({ kind, id })));
/* cele câștigate până acum */
const prizesNow = () => PRIZES.filter((q) => ownsStyle(q.kind, q.id));
/* dacă o culoare s-a mutat mai încolo (versiunea 22) și încă n-o ai, mașina e din nou roșie */
function checkLook() {
  if (!TRY_ALL && !ownsStyle('color', save.look.color)) save.look.color = 'cherry';
}
checkLook();
