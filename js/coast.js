/*
  coast.js: ce e nou în lumea 4: patul cu arcuri, rafalele anunțate, feribotul și pontoanele, nisipul, tunelurile joase,
  rezervorul cu apă care se mișcă. Unde stă fiecare se scrie în levels.js, cifrele în config.js, la coast.
  Desenul lor e în coastdraw.js.
*/

/* ---------- patul cu arcuri ----------
   Ce cade pe el sare înapoi. Loviturile se strâng aici și se aplică după fiecare pas al fizicii */
let kicks = [];
function springHit(a, b, imp) {
  if (mode !== 'drive') return; // la încărcare patul stă cuminte
  for (const [bed, o] of [[a, b], [b, a]]) {
    if (!bed.it?.def.spring || !o.it || o.position.y > bed.position.y) continue;
    if (imp > COAST.bed.from) kicks.push([o, Math.min(COAST.bed.most, COAST.bed.least + imp * COAST.bed.back)]);
  }
}
function applyKicks() {
  for (const [b, v] of kicks) {
    const now = Body.getVelocity(b);
    if (-now.y < v) Body.setVelocity(b, { x: now.x, y: -v });
  }
  kicks = [];
}

/* ---------- rafalele ----------
   wind.t = cât mai e până la următoarea schimbare. Întâi liniște, apoi avertisment, apoi vântul */
let wind = { state: 'calm', t: 0, n: 0 };
function resetCoast() {
  wind = { state: 'calm', t: L.gusts ? L.gusts.first : 0, n: 0 };
  sink = 0;
  kicks = [];
}
function windStep() {
  const W = COAST.wind,
    g0 = L.gusts;
  if (mode !== 'drive' || fin || wreck) return void (gust = Math.max(0, gust - DT));
  wind.t -= DT;
  if (wind.t <= 0) {
    if (wind.state === 'calm') (wind.state = 'warn'), (wind.t = W.warn), Sound.play('gust');
    else if (wind.state === 'warn') (wind.state = 'blow'), (wind.t = W.blow), wind.n++;
    else (wind.state = 'calm'), (wind.t = g0.calm - (g0.calm - g0.last) * progress());
  }
  const want = wind.state === 'blow' ? Math.min(1, 0.72 + 0.4 * progress()) : 0;
  gust += Math.max(-DT * 1.8, Math.min(DT * 2.6, want - gust));
}
/* cât de tare se simte în marfă: cu cât mergi mai repede, cu atât mai tare */
const windForce = () => gust * (L.gusts?.force || 1) * (0.02 + 1.08 * Math.min(1.2, Math.max(0, V) / 340));

const windPush = () => gust * COAST.wind.truck;

/* ---------- pontoanele ---------- */
function pontoonY(x) {
  for (const q of route.pontoons) {
    if (x <= q.a || x >= q.b) continue;
    const edge = Math.min(1, (x - q.a) / 130, (q.b - x) / 130),
      near = Math.max(0, 1 - Math.abs(x - X) / 260);
    return edge * (q.amp * Math.sin((x - q.a) / COAST.pontoon.long - T * COAST.pontoon.fast) - 9 * near);
  }
  return 0;
}

/* ---------- nisipul ----------
   sink = cât de afundat e camionul, de la 0 la 1. Crește cât mergi încet. La 1 rămâi acolo */
let sink = 0;
const inSand = () => mode === 'drive' && AX.some((ax) => inZone(route.sand, X + ax));
function sandStep() {
  const S = COAST.sand;
  if (mode !== 'drive' || fin || wreck) return;
  const slow = inSand() && Math.abs(V) < S.keep;
  sink = Math.max(0, Math.min(1, sink + (slow ? DT / S.life : -DT / S.out)));
  if (slow && sink > 0.3 && !route.sandTold) {
    route.sandTold = true;
    toast(tr('sinking'), 2.2);
    feel('scared', 1.5);
  }
  if (!lite && inSand() && Math.abs(V) > 60 && fr() < 0.4) puff(X + AX[0] - 14, H(X + AX[0]) + 6, -V * 0.25, 40 + fr() * 60, 9 + fr() * 9, 'sand', 0.6, 0.7);
  if (sink >= 1) {
    wreck = { t: 0, y: H(X), snow: 1, sand: 1 };
    gas = rev = false;
    toast(tr('stuckSand'), 2.4);
    Sound.play('lost');
    feel('scared', 3);
  }
}

/* ---------- tunelurile joase ----------
   clear = cât de sus e tavanul față de drum. Ce trece de el se lovește de intrare și rămâne în urmă */
const loadLimit = () => (route.tunnels.length ? Math.min(...route.tunnels.map((q) => q.clear)) - 62 : 0);
function tunnelStep(o) {
  if (mode !== 'drive' || !route.tunnels.length) return;
  const b = o.b,
    p = toWorld(b.position),
    half = (b.bounds.max.y - b.bounds.min.y) / 2,
    wide = (b.bounds.max.x - b.bounds.min.x) / 2;
  for (const q of route.tunnels) {
    const roof = q.base + q.clear,
      over = p.y + half - roof;
    if (over < 2 || p.x + wide < q.a || p.x - wide > q.b) continue;
    const v = Body.getVelocity(b);
    if (p.x < q.a + 20) {
      /* lovește grinda de la intrare */
      if (v.x > (-V / 60) * 0.7) {
        hurt(o, V / 34);
        itemHit(o, V / 40);
        shake = Math.max(shake, 5);
        Body.setVelocity(b, { x: -V / 60, y: Math.min(v.y, 0) });
        if (!q.told) (q.told = true), toast(tr('tooTall', { item: theItem(o.k) }), 2.2);
      }
    } else {
      /* e deja înăuntru: tavanul îl împinge în jos și îl freacă */
      Body.setPosition(b, { x: b.position.x, y: b.position.y + Math.min(over, 3) });
      Body.setVelocity(b, { x: v.x - V * 0.0006, y: Math.max(v.y, 0.4) });
    }
  }
}

/* ---------- rezervorul cu rechin ----------
   slosh = unde e apa: -1 toată în spate, 1 toată în față. water = câtă a mai rămas */
const tank = () => items.find((o) => o.def.tank);
/* apa trage camionul după ea */
function tankPull() {
  const o = L.tank && tank();
  return o && !o.broken ? (o.slosh || 0) * COAST.tank.pull : 0;
}
function tankStep(o, gx, gy) {
  const C = COAST.tank;
  o.slosh ??= 0;
  o.sloshV ??= 0;
  o.water ??= 1;
  const push = mode === 'drive' ? gx + Math.sin(o.b.angle) * G * 0.5 : 0;
  o.sloshV += (push * C.push - o.slosh * C.spring - o.sloshV * C.calm) * DT;
  o.slosh += o.sloshV * DT;
  if (Math.abs(o.slosh) > 1) {
    o.slosh = Math.sign(o.slosh);
    o.sloshV *= -0.3;
  }
  /* apa trece peste margine când e prea înclinată sau când camionul lovește tare o groapă */
  const over = Math.max(0, Math.abs(o.slosh) - C.edge) + Math.max(0, gy / G - C.jolt) * C.splash;
  if (over <= 0 || o.broken || mode !== 'drive' || fin || wreck) return;
  const before = o.water;
  o.water -= over * C.spill * (1 - tier('susp') * C.calmer) * DT;
  o.hp = Math.min(o.hp, o.water); // starea lui e câtă apă mai are
  if (fr() < 0.5) {
    const p = toWorld({ x: o.b.position.x + Math.sign(o.slosh || 1) * o.def.w * 0.48, y: o.b.position.y - o.def.h / 2 });
    drop0(p.x, p.y, V * 0.7 + Math.sign(o.slosh) * (60 + fr() * 120), 60 + fr() * 160, '#8fd8ee', 2.5 + fr() * 3);
  }
  for (const [at, text] of [[0.75, 'waterHalf'], [0.6, 'waterLow']]) if (before > at && o.water <= at) toast(tr(text), 2.2);
  if (o.water <= C.least) {
    o.broken = true;
    toast(tr('waterGone'), 2.6);
    Sound.play('shatter');
  }
}

/* ---------- la fiecare pas ---------- */
function coastStep() {
  if (L.gusts) windStep();
  if (route.sand.length) sandStep();
}
function coastHints() {
  const early = 330;
  for (const [name, list] of [['pontoon', route.pontoons], ['sand', route.sand], ['tunnel', route.tunnels]]) if (list[0]) hint(name, list[0].a - early);
  if (L.gusts && wind.state === 'warn' && !save.seen.gust) {
    save.seen.gust = true;
    store();
    toast(tr('hint_gust'), ROUTE.hintTime);
  }
}
/* feribotul: cât încarci, puntea se leagănă */
function ferrySway() {
  A = L.ferry * Math.sin(T * COAST.ferry.fast) * (0.75 + 0.25 * Math.sin(T * 0.37));
  return -G * Math.sin(A);
}
