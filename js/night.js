/*
  night.js: ce e nou în lumea 5: bătaia farurilor, aricii, zonele cu radar, plăcile de metal, cilindrul de pe șantier,
  farurile care se sting și pianul care cântă. Unde stă fiecare se scrie în levels.js, cifrele în config.js, la night.
  Desenul lor e în nightdraw.js.
*/

/* ---------- farurile ----------
   beam = cât luminează acum, de la 0 la 1. dead = ești într-o porțiune unde farurile nu mai merg
   black = cât de beznă e, crește lin. sparkAt = când ai lovit ultima oară bordul: o scânteie le aprinde pentru o clipă */
let beam = 1,
  dead = false,
  black = 0,
  sparkAt = -9,
  tuneAt = 0,
  tuneNote = 0;
function resetNight() {
  beam = 1;
  dead = false;
  black = tuneNote = 0;
  sparkAt = tuneAt = -9;
  nap = { t: L.sleepy ? L.sleepy.first : 0, s: 0, n: 0, asleep: false };
}
function lampStep() {
  const nose = X + FRONT,
    zone = route.outs.find((q) => nose > q.x && nose < q.end),
    was = dead;
  dead = !!zone;
  if (dead && !was) {
    Sound.play('lampOff');
    feel('scared', 1.6);
  } else if (was && !dead) {
    Sound.play('lampOn');
    feel('happy', 1);
  }
  black = Math.max(0, Math.min(1, black + (dead ? DT * 4 : -DT * 2)));
  if (dead) return void (beam = Math.max(0, beam - DT / NIGHT.lamps.spark));
  /* înainte să se stingă, pâlpâie o clipă: cine e atent încetinește deja */
  const next = route.outs.find((q) => q.x > nose),
    soon = next && nose > next.x - NIGHT.lamps.warn;
  const want = soon && Math.sin(T * 34) > 0.1 ? 0.35 : 1;
  beam += Math.max(-DT * 9, Math.min(DT * 6, want - beam));
}
/* o lovitură în bord (tasta claxonului) face o scânteie: farurile se aprind și se sting încet la loc */
const canSpark = () => mode === 'drive' && dead && T > sparkAt + NIGHT.lamps.rest;
function hitDash() {
  if (!canSpark()) return;
  sparkAt = T;
  beam = 1;
  Sound.play('spark');
}

/* ---------- somnul ----------
   La drumul lung șoferului îi cad pleoapele. s = cât de închise sunt ochii (0-1). La 1 adoarme: piciorul rămâne pe gaz și frâna nu mai ascultă.
   Claxonul îl trezește; dacă a adormit de tot, trebuie de mai multe ori */
let nap = { t: 0, s: 0, n: 0, asleep: false };
function napStep() {
  const N = NIGHT.nap;
  if ((nap.t -= DT) > 0) return;
  if (!nap.s) {
    nap.n++;
    Sound.play('yawn');
  }
  nap.s = Math.min(1, nap.s + DT / N.fall);
  if (nap.s === 1 && !nap.asleep) {
    nap.asleep = true;
    nap.hits = N.hits;
    toast(tr('napAsleep'), 2);
  }
}
function wakeUp() {
  if (mode !== 'drive' || !nap.s) return;
  if (nap.asleep && --nap.hits > 0) return void (nap.s = 0.999);
  const Z = L.sleepy;
  nap.s = 0;
  nap.asleep = false;
  nap.t = (Z.calm + (Z.last - Z.calm) * progress()) * (0.75 + Math.random() * 0.5);
  feel('happy', 1);
}
const nightNeed = () => (mode !== 'drive' || fin || wreck ? '' : nap.s ? 'honk_nap' : canSpark() ? 'honk_lights' : '');

/* ---------- aricii ----------
   Se văd abia când îi prind farurile. Trec strada în pas de arici. La claxon se fac ghem și stau și mai mult */
const newHogs = (x, { n = 3 } = {}) => ({ x, n, go: 0, on: false, ball: 0, slammed: false });
const hogsGone = (h) => h.go >= 1;
const nextHogs = () => route.hogs.find((h) => !hogsGone(h) && h.x > X);
const hogsEdge = (h) => h.x - 58;
function hogStep(h) {
  if (hogsGone(h)) return;
  if (!h.on && h.x - X - FRONT < NIGHT.hogs.see) h.on = true;
  if (h.ball > 0) h.ball -= DT;
  else if (h.on) h.go = Math.min(1, h.go + DT / NIGHT.hogs.cross);
}
function scareHogs() {
  const h = mode === 'drive' && nextHogs();
  if (!h || !h.on || h.x - X - FRONT > NIGHT.hogs.see) return;
  h.ball = NIGHT.hogs.ball;
  if (!h.told) (h.told = true), toast(tr('hogsBall'), 2.2);
}

/* ---------- cilindrul compactor ----------
   Merge încet în fața ta până la capătul lucrării, apoi trage pe dreapta */
const newRoller = (x, v) => ({ x, end: x + v.len, speed: v.speed, at: x, on: false, done: false, aside: 0, slammed: false });
const nextRoller = () => route.rollers.find((q) => !q.done && q.on);
const rollerEdge = (q) => q.at - 92;
function rollerStep(q) {
  if (q.done) return void (q.aside = Math.min(1, q.aside + DT * 0.8));
  if (!q.on && X + FRONT > q.x - 620) q.on = true;
  if (!q.on) return;
  q.at += q.speed * DT;
  if (q.at >= q.end) q.done = true;
}

/* șoferul nu lovește nimic: dacă ajungi prea aproape, frânează el, brusc. Marfa simte asta */
function nightBrake() {
  if (mode !== 'drive' || fin || (V <= 0 && !gas)) return false;
  const slam = HILLS.sheep.slam,
    h = nextHogs(),
    q = nextRoller();
  let who = null;
  if (h && h.on && hogsEdge(h) - X - FRONT < (V * V) / (2 * slam) + 14) who = h;
  const over = q ? V - q.speed : 0;
  if (q && over > 0 && rollerEdge(q) - X - FRONT < (over * over) / (2 * slam) + 14) who = q;
  if (!who) return false;
  if (V > 130 && !who.slammed) {
    who.slammed = true;
    toast(tr(who === h ? 'hogsStop' : 'rollerStop'), 2.2);
    feel('scared', 1.4);
  }
  return true;
}

/* ---------- radarul ----------
   limit = limita în km/h. Dacă o depășești în zonă, te fotografiază: amendă și timp pierdut */
const KMH = 5; // câtă viteză din joc înseamnă 1 km/h
const speedKmh = () => Math.round(Math.abs(V) / KMH);
const camZone = () => route.cams.find((q) => X + FRONT > q.a && X < q.b);
function camStep() {
  const q = camZone();
  if (!q || q.hit || speedKmh() <= q.limit + NIGHT.cams.spare) return;
  q.hit = T;
  fines++;
  if (L.endless) tourFine();
  else {
    time += NIGHT.cams.lost;
    toast(tr('radar', { n: ROUTE.fine, s: NIGHT.cams.lost }), 2.4);
  }
  Sound.play('photo');
  feel('scared', 1);
}

/* ---------- plăcile de metal ----------
   Placa se leagănă pe mijloc: când trece roata de jumătate, celălalt capăt cade. La viteză mare, lovitura aruncă marfa */
const plateSide = (x) => {
  let s = 0;
  for (const ax of AX) {
    const u = (X + ax - x) / NIGHT.plates.long;
    if (u > 0 && u < 1) s = u < 0.5 ? 1 : -1;
  }
  return s;
};
let flatPlates = false; // cât se desenează asfaltul de sub plăci
function plateY(x) {
  if (flatPlates) return 0;
  for (const q of route.plates) {
    if (x <= q.a || x >= q.b) continue;
    const i = Math.floor((x - q.a) / NIGHT.plates.gap),
      u = (x - q.a - i * NIGHT.plates.gap) / NIGHT.plates.long;
    if (i >= q.tilt.length || u <= 0 || u >= 1) return 0;
    const edge = Math.min(1, u / 0.07, (1 - u) / 0.07);
    return edge * (5 + q.lift * q.tilt[i] * (u - 0.5));
  }
  return 0;
}
function plateStep(q) {
  if (X + AX[1] < q.a - 40 || X + AX[0] > q.b + 60) return;
  q.tilt.forEach((t, i) => {
    const want = plateSide(q.a + i * NIGHT.plates.gap);
    if (want && want !== q.side[i]) {
      if (q.side[i] || want > 0) {
        /* doar dacă roțile chiar sunt pe drum: din aer nu mai aruncă încă o dată */
        const hard = Y - H(X) < 72 ? Math.max(0, Math.abs(V) - NIGHT.plates.safe) : 0;
        Sound.impact('metal', Math.min(1, 0.35 + hard / 260), 2.4);
        VY += hard * NIGHT.plates.kick;
        W += spread(1) * hard * NIGHT.plates.kick * 0.002;
      }
      q.side[i] = want;
    }
    q.tilt[i] += Math.max(-DT * 14, Math.min(DT * 14, (q.side[i] || 0) - t));
  });
}

/* ---------- pianul ----------
   La fiecare groapă cântă următoarea notă din melodie */
function pianoNote(imp) {
  if (mode !== 'drive' || T - tuneAt < 0.13 || !items.some((o) => o.def.tune)) return;
  tuneAt = T;
  Sound.piano(tuneNote++, Math.min(1, 0.35 + imp));
  const o = items.find((n) => n.def.tune),
    p = toWorld(o.b.position);
  o.press = 1;
  spawn({ kind: 'note', x: p.x + spread(40), y: p.y + 50, vx: V * 0.75 + spread(30), vy: 70 + fr() * 40, life: 1.3, g: -20, s: 15 + fr() * 6, a: spread(0.4), w: spread(1), color: ['#ffc93c', '#f6a0b0', '#8fd0ff'][tuneNote % 3] });
}

/* F = cât de tare apasă drumul în roți. O groapă înseamnă: se ușurează, apoi apasă */
let tuneReady = true;
function pianoFeel(F) {
  if (F < 1080) tuneReady = true;
  else if (tuneReady && F > 1330) {
    tuneReady = false;
    pianoNote((F - 1000) / 5000);
  }
}

/* ---------- la fiecare pas ---------- */
function nightStep() {
  if (mode !== 'drive' || fin || yard) return;
  if (route.outs.length || beam < 1) lampStep();
  if (L.sleepy && !wreck) napStep();
  for (const h of route.hogs) hogStep(h);
  for (const q of route.rollers) rollerStep(q);
  for (const q of route.plates) plateStep(q);
  if (route.cams.length && !wreck) camStep();
}
function nightHints() {
  const early = 330;
  for (const [name, list] of [['cam', route.cams], ['plates', route.plates]]) if (list[0]) hint(name, list[0].a - early);
  if (route.rollers[0]) hint('roller', route.rollers[0].x - early);
  if (route.hogs[0]) hint('hogs', route.hogs[0].x - early);
}
/* continuare de la checkpoint: ce e în urmă s-a întâmplat deja */
function nightResume() {
  for (const h of route.hogs) if (h.x < X + FRONT + 60) h.go = 1;
  for (const q of route.rollers) if (q.x < X + FRONT) q.done = true;
  for (const q of route.cams) if (q.a < X) q.hit = -9;
}
