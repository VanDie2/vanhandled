/*
  endless.js: cursa infinită, pe puncte (în joc: Endless Race). Se deschide după cele 30 de niveluri.
  Drumul se face singur, bucată cu bucată, cât conduci. De la o stație la alta e un „tronson”: o lume, cu pericolele ei.
  La fiecare stație primești timp, bani și o cutie nouă. Tura se termină când expiră timpul,
  când rămân mai puțin de 2 obiecte bune sau când camionul nu mai poate merge.
  Scopul: cât mai multe puncte. Punctele din toate cursele se adună, iar cu ele urci în rang (TOUR.ranks).
  Fiecare rang aduce un premiu care nu se poate cumpăra.
  Puncte: câte unul pentru fiecare metru, plus cele pentru marfa întreagă, la fiecare stație.
  Cifrele sunt în config.js, la endless.
*/
const ENDLESS = 'endless'; // numărul nivelului (lv) cât ești în tura asta
const TOUR = CONFIG.endless;
const PX_PER_M = KMH * 3.6; // câți pixeli de drum înseamnă un metru
const metersAt = (x) => Math.max(0, Math.floor(x / PX_PER_M));
/* toate nivelurile trecute și destule stele. index.html?all o deschide mereu, pentru încercări */
const endlessOpen = () => TRY_ALL || (runCount() >= LV.length && starCount() >= TOUR.stars);
const tourScore = () => metersAt(X) + tour.whole;
const inTour = () => !!L?.endless && !!tour && mode === 'drive';

/* ---------- rangurile ---------- */
/* medalia unui rang (1 = primul); 0 = niciunul încă */
const medal = (n) => `<i class="medal r${n}" aria-hidden="true">★</i>`;
const rankName = (n) => tr('rank_' + TOUR.ranks[n - 1].id);
/* numere mari, ușor de citit: 120,000 în engleză, 120.000 în română */
const big = (n) => n.toLocaleString(LANGS[lang].code);
/* premiul unui rang: ce personalizare se deschide cu el */
const rankPrize = (n) => {
  const q = PRIZES.find((p) => CONFIG.style[p.kind][p.id].rank === n);
  return q ? tr('kind_' + q.kind) + ': ' + tr(q.kind + '_' + q.id) : '';
};
/* câte puncte sunt adunate, cu tot cu cursa de acum */
const tourTotal = () => tour.before + tourScore();
/* ce urmează să întreci: rangul următor, recordul tău sau șoferul de deasupra ta din clasamentul comun, care e mai aproape */
let rivals = [];
function tourTarget(score) {
  const n = rankOf(tour.before + score) + 1,
    list = [];
  if (TOUR.ranks[n - 1]) list.push({ at: TOUR.ranks[n - 1].at - tour.before, name: rankName(n) });
  if (tour.top > score) list.push({ at: tour.top + 1, name: tr('record') });
  for (const q of rivals) if (!q.me && q.s >= score) list.push({ at: q.s + 1, name: q.n });
  return list.sort((a, b) => a.at - b.at)[0];
}

/* tour = tura de acum: seed = numărul drumului, n = a câta stație urmează (de la 0), hard = cât de greu e drumul făcut până acum
   legs = tronsoanele care se văd, due = la ce secundă expiră timpul, fade = de când se întunecă ecranul la o stație */
let tour = null;

/* zaruri proprii: același seed dă mereu același drum, ca să poată fi verificat dinainte */
function dice(seed) {
  let s = seed * 7919 + 13;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- bucățile din care se face drumul ----------
   Fiecare e o listă ca în levels.js. d = cât de greu e, de la 0 la 1. r = zarurile.
   Toate au loc de luat avânt înainte și loc de liniștit marfa după, deci merg în orice ordine. */
const mix2 = (a, b, d) => a + (b - a) * d;
const between = (r, a, b) => a + Math.floor(r() * (b - a + 1));
const PLAIN = {
  bump: (d, r) => [['h', 250, mix2(19, 29, d)], ['f', 260], ...(r() < 0.5 ? [['d', 200, mix2(22, 31, d)]] : [['h', 240, mix2(18, 28, d)]])],
  pits: (d, r) => [['d', 200, mix2(23, 32, d)], ...(r() < d ? [] : [['f', 170]]), ['d', 200, mix2(23, 32, d)], ...(r() < d - 0.4 ? [['f', 200], ['d', 200, 31]] : [])],
  waves: (d, r) => { const n = between(r, 3, 4 + Math.round(d)); return [['w', n * 212, mix2(14, 21, d), n]]; },
  hill: (d, r) => { const a = mix2(80, 118, d) * (0.85 + r() * 0.3); return [['r', 600, a], ['f', 220], ...(r() < 0.3 + d * 0.5 ? [['d', 200, mix2(22, 29, d)], ['f', 150]] : []), ['r', 620, -a]]; },
  steps: (d, r) => { const n = 2 + Math.round(Math.min(1, d)), up = r() < 0.5 ? 1 : -1, a = mix2(38, 48, d); const out = []; for (let i = 0; i < n; i++) out.push(['r', 250, a * up], ['f', 170]); return [...out, ['r', 260 * n, -a * up * n]]; },
};
const SPECIAL = {
  boom: (d) => [['f', 800], ['boom', { down: mix2(2.8, 3.1, Math.min(1, d)) }], ['f', 300]],
  pick: () => [['f', 900], ['pick'], ['f', 550]],
  block: () => [['f', 900], ['block'], ['f', 550]],
  light: (d, r) => [['f', 850], ['light', r() < 0.35 ? 'stays' : ''], ['f', 350]],
  cam: (d, r) => (r() < 0.5 ? [['f', 550], ['cam', 760, d > 0.6 ? 60 : 70]] : [['f', 550], ['cam', 860, 60, mix2(12, 16, d), 'w', 4]]),
  roller: (d) => [['f', 600], ['roller', { len: 900, speed: mix2(185, 160, Math.min(1, d)) }], ['f', 1450]],
  plates: (d, r) => [['f', 450], ['plates', between(r, 3, 4 + Math.round(Math.min(1, d) * 2)), mix2(14, 19, d)]],
  bridge: (d, r) => [['f', 600], ['bridge', between(r, 6, 9) * 100, mix2(26, 36, d), Math.round(r() * (0.6 + d * 1.6))]],
  gap: (d, r) => [['f', 850], ['gap', Math.min(165, Math.round(mix2(58, 145, d) * (0.85 + r() * 0.15))), mix2(30, 44, Math.min(1.2, d))], ['f', 260]],
  sheep: (d, r) => [['f', 800], ['sheep', { n: between(r, 3, 5), ram: r() < d }], ['f', 450]],
  lift: (d) => [['f', 900], ['ice', 720], ['s', mix2(130, 50, Math.min(1, d))], ['lift', mix2(4.4, 5.4, Math.min(1, d))], ['f', 350]],
  ice: (d, r) => [['f', 450], ['ice', 840, mix2(13, 19, d), 'w', 4]],
  ball: (d) => [['f', 500], ['ball', { len: 2300, speed: mix2(325, 375, d) }], ['f', 500], ['w', 640, mix2(13, 18, d), 3], ['f', 420], ['d', 200, mix2(21, 27, d)], ['f', 900]],
  sand: (d, r) => { const n = between(r, 4, 5); return [['f', 550], ['sand', n * 240, mix2(22, 33, d), 'w', n]]; },
  dune: (d) => [['f', 550], ['sand', 560, mix2(48, 76, d), 'h']],
  pontoon: (d, r) => [['f', 500], ['pontoon', between(r, 9, 12) * 100, mix2(15, 24, d)]],
  hogs: (d, r) => [['f', 650], ['hogs', { n: between(r, 2, 3) }], ['f', 400]],
  out: (d) => [['f', 700], ['out'], ['f', 640], ['d', 200, mix2(21, 29, d)], ['f', 640], ['d', 200, mix2(21, 29, d)], ['f', 420], ['on'], ['f', 450]],
};
/* lumile, în ordinea în care vin. own = pericolele lor. looks = cum pot arăta; ce e scris acolo se pune pe nivel (L) */
const TOUR_WORLDS = [
  { own: ['light', 'cam', 'plates', 'boom', 'roller', 'pick', 'block'], looks: [{ th: 'day', speed: 1, cones: 1 }, { th: 'dusk', speed: 1, cones: 1 }] },
  { own: ['hogs', 'out', 'cam', 'gap', 'plates', 'light', 'pick', 'block'], looks: [{ th: 'late', dark: 392, speed: 1 }, { th: 'nowhere', dark: 392, speed: 1 }, { th: 'boulevard', speed: 1 }] },
  { own: ['sheep', 'bridge', 'gap', 'pick', 'block'], looks: [{ th: 'woods' }, { th: 'glade' }, { th: 'redleaf' }, { th: 'amber' }] },
  { own: ['lift', 'ball', 'ice', 'pick', 'block'], looks: [{ th: 'winter', slip: 1 }, { th: 'peaks' }, { th: 'frost' }, { th: 'aurora', slip: 1 }] },
  { own: ['sand', 'pontoon', 'dune', 'bridge', 'pick', 'block'], looks: [{ th: 'beach' }, { th: 'dunes' }, { th: 'storm', gusts: { first: 5, calm: 5.5, last: 4 }, wind: 1 }, { th: 'sunset' }] },
];
const PLAIN_LOOK = { slip: 0, gusts: null, wind: 0, dark: 0, speed: 0, cones: 0 };

/* cât de greu e tronsonul n: crește la fiecare stație, până la hardAt. De acolo gropile rămân la fel, dar timpul scade mereu */
const legHard = (n) => mix2(TOUR.easiest, TOUR.hardest, Math.min(1, n / TOUR.hardAt));
const legSlack = (n) => mix2(TOUR.slack[0], TOUR.slack[1], Math.min(1, n / TOUR.hardAt)) * TOUR.tighter ** Math.max(0, n - TOUR.hardAt);

/* câte secunde cere o bucată de drum, condusă cuminte */
function pieceTime([k, v, a, n]) {
  const T1 = TOUR.pace;
  if (k === 'light') return v === 'stays' ? 0 : 2.4;
  if (k === 'boom') return 3.4;
  if (k === 'pick' || k === 'block') return 3.2;
  if (k === 'cam') return v / (a * KMH - 30) + 0.8;
  if (k === 'roller') return 2.6;
  if (k === 'lift') return a === undefined ? v * 0.7 : 0;
  if (k === 'sheep') return v.ram ? 2.4 : 1;
  if (k === 'hogs') return 3;
  if (k === 'out') return 2.5;
  return pieceLen([k, v, a, n]) / (T1[k] || T1.other);
}

/* un tronson: pericole de-ale lumii, iar între ele drum obișnuit cu gropi și dealuri */
function makeLeg(n, r) {
  const d = legHard(n),
    world = TOUR_WORLDS[n % TOUR_WORLDS.length],
    look = world.looks[between(r, 0, world.looks.length - 1)];
  const pick = (names, many) => {
    const left = [...new Set(names)],
      out = [];
    while (out.length < many && left.length) out.push(left.splice(between(r, 0, left.length - 1), 1)[0]);
    return out;
  };
  const specials = pick(world.own, 2 + Math.round(Math.min(1.2, d) * 1.4)),
    plains = pick(Object.keys(PLAIN), specials.length);
  const calm = () => ['f', Math.round(mix2(520, 330, Math.min(2, d)) * (0.85 + r() * 0.3))];
  const pieces = [['f', n ? 700 : 1100]];
  specials.forEach((name, i) => {
    /* gropile cresc cât e nevoie; pericolele au o limită, ca să poată fi trecute mereu */
    pieces.push(...PLAIN[plains[i]](d, r), calm(), ...SPECIAL[name](Math.min(2, d), r), calm());
  });
  pieces.push(['f', 420]);
  const slack = legSlack(n);
  const wind = look.gusts ? 1.3 : 1;
  return { n, look, pieces, names: specials, time: Math.round(pieces.reduce((s, p) => s + pieceTime(p), 0) * slack * wind) };
}

/* ---------- drumul crește în fața camionului ---------- */
function addLeg() {
  const leg = makeLeg(tour.made++, tour.roll),
    hazards = [];
  leg.a = hs.length * 4 - PRE;
  tour.look = TH[leg.look.th];
  for (const p of leg.pieces) tour.base = layPiece(p, tour.base, hazards);
  leg.b = roadLen = hs.length * 4 - PRE;
  tour.legs.push(leg);
  route.hazards.push(...hazards);
  route.signs.push(...placeSigns(hazards));
}
/* ce a rămas mult în urmă se uită, ca jocul să meargă la fel de repede și după o oră */
function forgetRoad() {
  const old = X - 2600;
  const end = { hazards: 'x1', signs: 'x', lights: 'x', flocks: 'x', balls: 'end', hogs: 'x', rollers: 'end', outs: 'end', booms: 'x', cps: 'x', picks: 'x', blocks: 'x' };
  for (const [name, list] of Object.entries(route)) if (Array.isArray(list)) route[name] = list.filter((q) => (q[end[name] || 'b'] ?? Infinity) > old);
  tour.legs = tour.legs.filter((q) => q.b > old || q.n >= tour.n);
  debris = debris.filter((q) => q.x > old);
  dropped = [];
}
function endlessRoad() {
  tour.base = 0;
  route.hazards = [];
  route.goal = Infinity;
  addLeg();
  addLeg();
  return tour.base;
}

/* ---------- începutul turei ---------- */
let lastSeed = 0;
function newTour(seed) {
  /* drumurile de la 1 la TOUR.roads sunt cele verificate de testul automat; nu vine de două ori la rând același */
  if (!seed) do seed = 1 + Math.floor(Math.random() * TOUR.roads);
    while (seed === lastSeed);
  lastSeed = seed;
  meetRivals();
  const roll = dice(seed);
  tour = { seed, roll, made: 0, n: 0, legs: [], base: 0, due: 0, fade: -9, swap: null, began: Date.now(), prizes: prizesNow().map((q) => q.kind + q.id), before: save.endless.total, rank: rankOf(save.endless.total), earned: 0, whole: 0, finesPaid: 0, best: save.endless.best, top: save.endless.score, why: '', told: 0 };
  return { ...PLAIN_LOOK, endless: 1, th: 'day', it: TOUR.cargo[between(roll, 0, TOUR.cargo.length - 1)] };
}
/* obiectele care mai contează: întregi și nu prea stricate */
const tourGood = () => items.filter((o) => !o.broken && o.hp >= TOUR.scrap);
const tourLeg = () => tour.legs.find((q) => q.n === tour.n);
/* cât din tronsonul de acum a trecut */
const legPart = () => {
  const q = tourLeg();
  return Math.max(0, Math.min(1, (X - q.a) / (q.b - q.a)));
};
const timeLeft = () => Math.max(0, tour.due - time);

/* ---------- la fiecare pas ---------- */
function tourStep() {
  if (tour.swap && T - tour.fade > TOUR.fade * 0.4) enterLeg();
  if (mode !== 'drive' || fin || wreck) return;
  if (!tour.due) tour.due = tourLeg().time + TOUR.start;
  const leg = tourLeg();
  if (X >= leg.b) reachStation(leg);
  if (X + 5200 > roadLen) {
    forgetRoad();
    addLeg();
  }
  const rank = rankOf(tourTotal());
  if (rank > tour.rank) {
    tour.rank = rank;
    toast(tr('rankUp', { rank: rankName(rank) }), 2.6);
    Sound.stars(3);
    feel('happy', 2);
    Platform.happy();
  }
  if (!tour.record && tour.top && tourScore() > tour.top) {
    tour.record = true;
    toast(tr('newRecord'), 2.4);
    Sound.stars(3);
    feel('happy', 2);
  }
  /* timpul pe ducă: un semnal la 8 secunde */
  const left = timeLeft();
  if (left < 8 && tour.told !== tour.n + 1) {
    tour.told = tour.n + 1;
    toast(tr('hurry'), 2);
    feel('scared', 1.5);
  }
  if (!left) return stopTour('timeUp');
  if (tourGood().length < TOUR.least && !hasRescue() && !tour.swap) stopTour('tooFew');
}
/* camionul frânează singur, apoi apare rezultatul */
function stopTour(why) {
  tour.why = why;
  fin = 0.01;
  gas = rev = false;
  toast(tr(why), 2.4);
}
/* o stație: timp, bani și macaraua din nou plină. Ecranul se întunecă o clipă, iar lumea se schimbă */
function reachStation(leg) {
  tour.n++;
  const next = tourLeg(),
    pay = Math.round(items.reduce((s, o) => s + (o.broken ? 0 : o.def.v * o.hp), 0) * TOUR.pay * (1 + leg.n * TOUR.payGrows)),
    owed = (fines - tour.finesPaid) * ROUTE.fine,
    got1 = Math.max(0, pay - owed);
  tour.finesPaid = fines;
  const points = Math.round(items.reduce((s, o) => s + (o.broken || o.extra ? 0 : o.hp), 0) * TOUR.whole);
  tour.whole += points;
  tour.due = time + next.time + Math.min(TOUR.bank, timeLeft());
  tour.earned += got1;
  save.money += got1;
  rescues = 0;
  tour.fade = T;
  tour.swap = next;
  keepTour();
  toast(tr('station', { n: tour.n, s: next.time, m: got1, p: points }), 2.6);
  Sound.play('coins');
}
/* cât e întuneric: lumea nouă, cioburile afară, o cutie nouă în camion */
function enterLeg() {
  const leg = tour.swap;
  tour.swap = null;
  Object.assign(L, PLAIN_LOOK, leg.look);
  resetCoast();
  gust = 0;
  for (const o of items.filter((q) => q.broken || q.hp < TOUR.scrap)) {
    Composite.remove(eng.world, o.b);
    items.splice(items.indexOf(o), 1);
  }
  if (mode === 'drive' && !fin && !lift && !yard && items.length < L.it.length) {
    const spot = findSpot(IT.box);
    Body.setVelocity(mkItem('box', spot.x, spot.y, spot.a).b, { x: 0, y: 0 });
  }
  for (const o of items) o.b.friction = gripOf(o.def);
  Sound.music(TH[L.th].song);
}
/* cursa de acum intră în punctele adunate. Oricât de des se cheamă, o cursă se adună o singură dată */
const addTotal = () => (save.endless.total = Math.max(save.endless.total, tourTotal()));
/* scorul de până acum, pus la recorduri: la fiecare stație, la sfârșit și oricum ai ieși din cursă.
   Aceeași cursă ocupă un singur loc în listă */
function keepTour() {
  if (!inTour() || !tourScore()) return;
  const m = metersAt(X);
  save.endless.best = Math.max(save.endless.best, m);
  addTotal();
  tour.place = keepRun({ s: tourScore(), m, n: tour.n, d: tour.began });
}
/* ieșirea din pauză: cursa se încheie și se vede ce ai strâns */
function leaveTour() {
  setPause(false);
  tour.why = 'stopped';
  finish();
}
addEventListener('pagehide', keepTour);
document.addEventListener('visibilitychange', () => document.hidden && keepTour());
/* amenda din tură costă și timp: altfel pe roșu s-ar putea trece fără grijă */
function tourFine() {
  time += TOUR.fineTime;
  toast(tr('tourFine', { n: ROUTE.fine, s: TOUR.fineTime }), 2.4);
}

/* ---------- rezultatul ---------- */
function tourResult(first) {
  const m = metersAt(X),
    s = tourScore(),
    isNew = s > tour.top;
  if (first) {
    save.endless.best = Math.max(save.endless.best, m);
    addTotal();
    res.place = keepRun({ s, m, n: tour.n, d: tour.began });
    res.news = prizesNow().filter((q) => !tour.prizes.includes(q.kind + q.id));
  }
  const why = wreck ? (wreck.sand ? 'stuck' : wreck.snow ? 'buried' : 'wrecked') : tour.why || 'tooFew';
  $('eh').textContent = tr(isNew ? 'newRecord' : why);
  $('stars').textContent = tr('points', { n: s });
  $('stars').removeAttribute('aria-label');
  const row = (a, b) => `<li><span>${a}</span><span>${b}</span></li>`;
  const total = tourTotal(),
    rank = rankOf(total),
    next = TOUR.ranks[rank];
  $('why').innerHTML =
    (isNew ? row(tr(why), '') : '') +
    row(tr('record'), tr('points', { n: Math.max(s, tour.top) })) +
    (res.place ? row(tr('boardMine'), '#' + res.place) : '') +
    row(tr('distance'), tr('meters', { n: m })) +
    row(tr('wholeCargo'), tr('points', { n: tour.whole })) +
    row(tr('stations'), tour.n) +
    row(tr('rankTotal'), tr('points', { n: big(total) })) +
    (rank ? row(tr('rank'), medal(rank) + rankName(rank)) : '') +
    (next ? row(tr('rankNext', { rank: rankName(rank + 1) }), '+' + tr('points', { n: big(next.at - total) })) : '');
  $('pay').textContent = tr('pay', { n: tour.earned * (res.doubled ? ADS.multiplier : 1) });
  const a = $('ad2');
  a.hidden = !adsOn() || !tour.earned || res.doubled;
  adButton(a, tr('adDouble', { n: tour.earned * (ADS.multiplier - 1) }));
  a.onclick = () =>
    ad(() => {
      res.doubled = true;
      save.money += tour.earned * (ADS.multiplier - 1);
      store();
      tourResult();
    }, a);
  $('next').hidden = $('endCp').hidden = $('adFix').hidden = $('need').hidden = $('tipUp').hidden = true;
  $('endBoard').hidden = false;
  showNews();
  $('end').hidden = false;
  $('drive').hidden = true;
  if (!first) return;
  Sound.play(isNew ? 'coins' : 'fail');
  if (isNew) Sound.stars(3);
  $('again').focus({ preventScroll: true });
  adBreak();
}

/* ---------- desenul: stațiile, steagul recordului și întunecarea ---------- */
function drawTour(wx, wy, l, r) {
  if (!tour || !L.endless) return;
  for (const leg of tour.legs) {
    const x = wx(leg.b);
    if (x < l - 260 || x > r + 260) continue;
    drawStation(x, wy(H(leg.b)), leg.n + 1);
  }
  if (tour.best) {
    const at = (tour.best + 1) * PX_PER_M,
      x = wx(at);
    if (x > l - 60 && x < r + 60 && at < roadLen) drawRecordFlag(x, wy(landY(at)));
  }
}
function drawStation(x, y, n) {
  const snow = TH[L.th].snow;
  g.save();
  g.translate(x, y);
  box(g, -170, -5, 340, 6, '#ffc93c');
  for (const p of [-140, 126]) rr(g, p, -236, 14, 232, 3, '#7c7391', 3);
  /* copertina, cu dungi */
  rr(g, -186, -282, 372, 50, 9, '#ffc93c', 3.5);
  g.save();
  g.beginPath();
  g.rect(-183, -279, 366, 44);
  g.clip();
  for (let i = -6; i < 8; i++) if (Math.abs(i * 34) > 60) poly(g, [[i * 34, -232], [i * 34 + 16, -232], [i * 34 + 40, -282], [i * 34 + 24, -282]], '#3b3347', 0);
  g.restore();
  rr(g, -186, -282, 372, 50, 9, null, 3.5);
  if (snow) rr(g, -188, -290, 376, 13, 6, '#fff', 2.5);
  /* numărul stației */
  circ(g, 0, -257, 40, '#fff', 4);
  g.fillStyle = INK;
  g.font = `800 ${n > 99 ? 34 : 44}px ${LANGS[lang].font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(n, 0, -254);
  g.restore();
}
function drawRecordFlag(x, y) {
  rr(g, x - 3, y - 170, 6, 168, 2, '#f0f2f3', 2.5);
  const w = Math.sin(T * 5) * 5;
  poly(g, [[x + 3, y - 168], [x + 66, y - 160 + w], [x + 60, y - 142 + w], [x + 66, y - 122 + w], [x + 3, y - 126]], '#2f9482', 3);
  g.fillStyle = '#ffc93c';
  g.font = '800 30px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('★', x + 31, y - 144 + w * 0.6);
}
function drawTourFade() {
  if (!tour || !L.endless || mode === 'menu') return;
  const u = (T - tour.fade) / TOUR.fade;
  if (u < 0 || u > 1) return;
  g.globalAlpha = Math.min(1, u < 0.4 ? u / 0.33 : (1 - u) / 0.5);
  g.fillStyle = INK;
  g.fillRect(0, 0, CW, CH);
  g.globalAlpha = 1;
}
/* bara de sus: metrii făcuți, cât mai e până la stație și timpul rămas */
function tourHud() {
  const left = tour.due ? timeLeft() : tourLeg().time + TOUR.start;
  $('fill').style.width = $('mini').style.left = legPart() * 100 + '%';
  $('pct').textContent = tr('seconds', { n: Math.ceil(left) });
  $('sub').textContent = tr('statusTour', { m: tourScore(), n: tour.n + 1, on: tourGood().length });
  $('pct').classList.toggle('late', left < 8);
  /* ținta de acum, în locul numelui cursei */
  const score = tourScore(),
    to = tourTarget(score);
  $('ttl').textContent = to ? tr('target', { name: to.name, n: big(to.at - score) }) : tr('endless');
}
