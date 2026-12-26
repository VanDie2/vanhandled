/*
  hills.js: ce e nou în lumea 2: poduri care cedează, rupturi în drum, oi, baloane luate de aer, tortul.
  Unde stă fiecare se scrie în levels.js. Cifrele sunt în config.js, la hills. Desenul lor e în hillsdraw.js.
*/

/* wreck = camionul a căzut într-o ruptură sau cu podul: t = de când, y = malul, splash = a atins apa */
let wreck = null;

/* ---------- podurile și rupturile ---------- */
/* cât se lasă podul la locul x (număr negativ). Rupt = gol */
function bridgeY(x) {
  for (const q of route.bridges) {
    if (x <= q.a || x >= q.b) continue;
    if (q.broken) return -HILLS.depth * 2;
    if (!q.s) return 0;
    /* cel mai jos e sub camion */
    const p = Math.max(q.a + 60, Math.min(q.b - 60, X)),
      u = (p - q.a) / (q.b - q.a),
      k = x < p ? (x - q.a) / (p - q.a) : (q.b - x) / (q.b - p);
    return -q.s * 4 * u * (1 - u) * k * (2 - k);
  }
  return 0;
}
/* golul de la locul x: o ruptură sau un pod rupt */
const holeAt = (x) => route.gaps.find((q) => x > q.a && x < q.b) || route.bridges.find((q) => q.broken && x > q.a && x < q.b);
/* înălțimea pentru decor: în dreptul unui gol, cea a malului */
const landY = (x) => {
  const q = holeAt(x);
  return q ? q.land : H(x);
};

function bridgeStep(q) {
  const on = AX.some((ax) => X + ax > q.a && X + ax < q.b) && !q.broken;
  /* podul e un arc: se lasă și se leagănă */
  const want = on ? q.sag * (1 + q.stress * 0.7) : 0;
  q.v += ((want - q.s) * 130 - q.v * 7) * DT;
  q.s += q.v * DT;
  if (!on && Math.abs(q.s) < 0.05 && Math.abs(q.v) < 0.5) q.s = q.v = 0;
  if (!on || fin || wreck) return;
  const B = HILLS.bridge,
    before = q.stress;
  const fast = Math.max(0, V - B.race) / 100;
  q.stress += DT * (Math.max(0, 1 - Math.abs(V) / B.keep) / B.life + fast / B.raceLife);
  /* primul pod, dacă e la începutul nivelului, doar te sperie dacă gonești; se rupe numai dacă stai pe el */
  if (!L.endless && q === route.bridges[0] && q.b < route.goal * ROUTE.parts[0] && fast) q.stress = Math.min(q.stress, Math.max(before, 0.7));
  /* trosnește de trei ori înainte să cedeze */
  if (Math.floor(q.stress * 4) > Math.floor(before * 4)) {
    Sound.play('crack');
    shake = Math.max(shake, 3 + q.stress * 5);
    feel('scared', 1);
    for (let i = 0; i < 5; i++) splinter(X + spread(110), q);
    if (before < 0.25) toast(tr(fast ? 'bridgeFast' : 'bridgeCracks'));
  }
  if (q.stress >= 1) {
    q.broken = T;
    Sound.play('collapse');
    for (let i = 0; i < 26; i++) splinter(q.a + fr() * (q.b - q.a), q);
    startWreck(q, 'bridgeBroke');
  }
}
const splinter = (x, q) =>
  spawn({ kind: 'bit', x, y: q.top - 8, vx: spread(110), vy: 30 + fr() * 190, life: 1.1, g: 800, s: 5 + fr() * 5, a: fr() * 6, w: spread(9), color: fr() < 0.5 ? '#b98a5c' : '#8a6549' });

/* a căzut o roată prea jos sub mal? */
function pitStep() {
  /* în săritură camionul rămâne aproape drept, altfel botul cade imediat ce iese de pe rampă */
  if (route.gaps.some((q) => X + AX[1] > q.a && X + AX[0] < q.b)) W -= W * Math.min(1, rig().glide * DT);
  for (const ax of AX) {
    const q = holeAt(X + ax * Math.cos(A));
    if (q && Y + ax * Math.sin(A) - q.land < 62 - HILLS.gap.wheelDrop) return startWreck(q, q.lift ? 'fellWater' : 'fellIn');
  }
}
function startWreck(q, text) {
  if (wreck) return;
  wreck = { t: 0, y: q.land, q, splash: false };
  gas = rev = false;
  toast(tr(text), 2.4);
  Sound.play('lost');
  feel('scared', 3);
}
function wreckStep() {
  wreck.t += DT;
  /* îngropat de bulgăre: nu cade nicăieri */
  if (wreck.snow) {
    if (wreck.t > 1.7 && mode === 'drive') finish();
    return;
  }
  /* camionul nu trece prin mal */
  X = Math.max(wreck.q.a - AX[0] - 40, Math.min(Math.max(wreck.q.b - AX[1] + 40, wreck.q.a - AX[0] - 40), X));
  if (!wreck.splash && Y < wreck.y - HILLS.depth + 50) {
    wreck.splash = true;
    Sound.play('splash');
    shake = 8;
    for (let i = 0; i < 46; i++) drop0(X + spread(150), wreck.y - HILLS.depth + 6, spread(230), 170 + fr() * 380, fr() < 0.4 ? '#e8f6fb' : '#7cc6de', 3 + fr() * 4);
  }
  if (wreck.splash) {
    /* apa oprește căderea: camionul se leagănă și se scufundă încet */
    VY += (-26 - VY) * Math.min(1, DT * 7);
    W -= W * Math.min(1, DT * 4);
  }
  if (wreck.t > 1.9 && mode === 'drive') finish();
}
/* un obiect căzut într-un gol e pierdut */
function checkSunk(d) {
  const q = holeAt(d.x);
  if (q && d.y < q.land - 45) d.sunk = true;
}

/* ---------- oile ----------
   go = 0 stau pe drum, 1 au plecat. leaving = au auzit claxonul. ram = berbecul: 1 stă, 0 a plecat și el */
const newFlock = (x, { n = 3, ram = false } = {}) => ({ x, n, hasRam: ram, ram: ram ? 1 : 0, go: 0, leaving: null, ramLeaving: null, wait: 0, look: 0 });
const flockClear = (f) => f.go > 0.8 && (!f.hasRam || f.ram < 0.2);
/* unde începe turma, pe drum */
const flockEdge = (f) => f.x - (f.hasRam && f.ram >= 0.2 ? 78 + f.n * 7 : f.go > 0.8 ? 20 : 74 + f.n * 4);
const nextFlock = () => route.flocks.find((f) => !flockClear(f) && f.x > X);

/* s-a claxonat: oile pleacă, berbecul abia la al doilea */
function scareSheep() {
  if (mode !== 'drive') return;
  const f = nextFlock();
  if (!f || f.x - X - FRONT > HILLS.sheep.hear) return;
  if (f.leaving === null) {
    f.leaving = -HILLS.sheep.think;
    Sound.play('grunt');
    if (f.hasRam) f.warn = 0.9;
  } else if (f.hasRam && f.ramLeaving === null) {
    f.ramLeaving = -HILLS.sheep.think;
    Sound.play('gruntLow');
  }
}
/* Ce trebuie să faci acum la oi: 'honk_sheep', 'honk_ram' sau nimic.
   Se vede pe ecran la fiecare turmă, exact cât timp claxonul are efect */
function honkNeed() {
  const f = mode === 'drive' && !fin && !wreck && nextFlock();
  if (!f || f.x - X - FRONT > HILLS.sheep.hear) return '';
  if (f.leaving === null) return 'honk_sheep';
  return f.hasRam && f.ramLeaving === null && !(f.warn > 0) ? 'honk_ram' : '';
}
let honkShown = '';
function honkSign() {
  const need = honkNeed() || nightNeed() || catNeed(),
    touch = document.body.classList.contains('touch'),
    now = need && [need, save.lang, touch].join();
  if (now === honkShown) return;
  honkShown = now;
  document.body.classList.toggle('mustHonk', !!need && need !== 'cat_wait');
  const e = $('honk');
  e.hidden = !need;
  if (!need) return;
  /* pe calculator tasta, pe telefon numele butonului */
  e.innerHTML = '<kbd></kbd><span></span>';
  const cat = need.startsWith('cat');
  e.classList.toggle('aside', cat); // la pisică stă mai la dreapta, să se vadă săritura
  e.classList.toggle('now', need === 'cat_jump');
  e.firstChild.textContent = touch ? tr('horn') : 'H';
  e.firstChild.hidden = need === 'cat_wait';
  e.lastChild.textContent = tr(need);
}
function flockStep(f) {
  const S = HILLS.sheep,
    gap = flockEdge(f) - X - FRONT;
  f.look = gap < 700 ? Math.min(1, f.look + DT * 3) : 0;
  /* camionul stă în fața lor: după un timp pleacă singure */
  if (gap < 380 && Math.abs(V) < 40 && !flockClear(f)) {
    f.wait += DT;
    if (f.wait > S.patience && f.leaving === null) f.leaving = 0;
    if (f.hasRam && f.wait > S.ramPatience && f.ramLeaving === null) f.ramLeaving = 0;
  }
  if (f.leaving !== null && f.go < 1) {
    f.leaving += DT;
    f.go = Math.max(0, Math.min(1, f.leaving / S.leave));
  }
  if (f.warn > 0) f.warn -= DT;
  if (f.ramLeaving !== null && f.ram > 0) {
    f.ramLeaving += DT;
    f.ram = Math.max(0, Math.min(1, 1 - f.ramLeaving / S.leave));
  }
}
/* șoferul nu calcă nicio oaie: dacă ajungi prea aproape, frânează el, brusc. Marfa simte asta */
function flockBrake() {
  if (mode !== 'drive' || fin) return false;
  const f = nextFlock();
  if (!f || (V <= 0 && !gas)) return false;
  const gap = flockEdge(f) - X - FRONT;
  if (gap > (V * V) / (2 * HILLS.sheep.slam) + 16) return false;
  if (V > 130 && !f.slammed) {
    f.slammed = true;
    toast(tr('sheepStop'), 2.2);
    feel('scared', 1.4);
    Sound.play('grunt');
  }
  return true;
}

/* ---------- marfa specială ---------- */
/* cât de tare bate aerul într-un loc din camion: în spatele cabinei e adăpost, sus nu */
function airAt(p) {
  const up = Math.max(0, Math.min(1, (-p.y - 45) / 65)), // 0 = jos, 1 = peste cabină
    far = Math.max(0, Math.min(1, (BED1 - 45 - p.x) / 120)); // 0 = lipit de cabină, 1 = la coadă
  return Math.min(1, 0.12 + 0.45 * far + 0.8 * up);
}
/* tortul: etajele se leagănă ca un arc. Dacă se apleacă prea tare, alunecă unul de pe altul */
function swayStep(o, gx) {
  const C = HILLS.cake;
  o.lean ??= 0;
  o.leanV ??= 0;
  const push = mode === 'drive' ? gx + (o.b.angle > 3.14 ? 0 : Math.sin(o.b.angle) * G * 0.6) : 0;
  o.leanV += (push * C.push * o.def.sway * (1 - tier('susp') * C.steady) - o.lean * C.spring - o.leanV * C.calm) * DT;
  o.lean += o.leanV * DT;
  if (mode === 'drive' && !fin && Math.abs(o.lean) > 1) hurt(o, 99);
}

/* ---------- la fiecare pas ---------- */
function hillsStep() {
  for (const q of route.bridges) bridgeStep(q);
  if (mode === 'drive' && !fin) for (const f of route.flocks) flockStep(f);
  if (wreck) wreckStep();
  else if (route.gaps.length || route.bridges.length) pitStep();
}
/* instrucțiuni: fiecare o singură dată, puțin înainte de primul pod și de prima ruptură */
function hillsHints() {
  const early = 260;
  if (route.bridges[0]) hint('bridge', route.bridges[0].a - early);
  const gap = route.gaps.find((q) => !q.lift);
  if (gap) hint('gap', gap.a - early);
}
