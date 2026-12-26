/*
  ui.js: ecranele și trecerea dintre ele: meniu, încărcare, cursă, rezultat, garaj.
*/

/* ---------- încărcare și pornire ---------- */
function openLevel(i, seed) {
  keepTour(); // dacă ieși dintr-o cursă infinită, scorul ei rămâne
  lv = i;
  L = i === ENDLESS ? newTour(seed) : LV[i];
  setRig(i === ENDLESS ? 'city' : rigOf(L));
  buildRoad(L);
  resetRoute();
  resetCoast();
  resetNight();
  resetCat();
  resetGuide();
  drawSpots();
  items = [];
  debris = [];
  tray = cargoOf(L).filter((o) => !IT[o.k].spring);
  sel = 0;
  rotq = 0;
  px = (BED0 + BED1) / 2;
  X = 0;
  Y = 62;
  gaps = [62, 62]; // roțile stau pe drum, chiar dacă ultima cursă s-a încheiat în aer sau în apă
  V = VY = A = W = time = fin = gust = settle = acc = 0;
  gas = brk = rev = false;
  motionReset();
  dirn = gear = 1;
  dirWait = shiftT = rescues = 0;
  lift = null;
  setPause(false);
  fxReset();
  soundReset();
  Sound.music(TH[L.th].song);
  res = null;
  mkWorld();
  /* patul cu arcuri e deja în camion */
  for (const o of cargoOf(L)) if (IT[o.k].spring) mkItem(o.k, (BED0 + BED1) / 2, -IT[o.k].h / 2 - 1, 0);
  mode = 'load';
  show('hud');
  $('loadui').hidden = false;
  $('drive').hidden = true;
  levelTexts();
  $('track').hidden = $('pct').hidden = $('care').hidden = true;
  $('quit').hidden = false;
  $('pauseBtn').hidden = true;
  showKeys(LOAD_HINTS);
  drawTray();
  drawAdvice();
  cam.init = true;
  meetRig(i);
}
/* numele și sfatul nivelului, în bara de sus */
function levelTexts() {
  $('pct').classList.remove('late');
  $('pct').classList.toggle('clock', !!L.endless);
  if (L.endless) {
    $('ttl').textContent = tr('endless');
    if (mode === 'load') $('sub').textContent = tr('endless_tip');
    return;
  }
  $('ttl').textContent = lv + 1 + '. ' + tr('level_' + (lv + 1));
  if (mode === 'load') $('sub').textContent = tr('level_' + (lv + 1) + '_tip');
}
function drop() {
  if (mode !== 'load' || !tray.length) return;
  const k = tray[sel];
  mkItem(k.k, px, holdY(), (rotq * Math.PI) / 2, k.to);
  tray.splice(sel, 1);
  sel = 0;
  rotq = 0;
  drawTray();
  settle = 0;
}
function go() {
  if (mode !== 'load' || !items.length) return;
  tray = [];
  startDriving();
  if (!L.guide) toast(tr(document.body.classList.contains('touch') ? 'holdGas' : 'holdGasKey'));
}
function startDriving() {
  mode = 'drive';
  $('loadui').hidden = true;
  $('drive').hidden = false;
  $('track').hidden = $('pct').hidden = false;
  $('care').hidden = !!L.endless;
  careSeen = -1;
  $('advice').hidden = true;
  $('quit').hidden = true;
  $('pauseBtn').hidden = false;
  showKeys(driveHints());
  readControls();
  $('sub').textContent = '';
}
function rotate() {
  if (!tray.length) return;
  if (IT[tray[sel].k].upright) return toast(tr('keepUpright', { item: theItem(tray[sel].k) }));
  rotq = (rotq + 1) % 4;
}

/* ---------- pauză ---------- */
let awayPause = false; // pauza a venit pentru că jucătorul a plecat din fereastră
function setPause(on) {
  if (!on) awayPause = false;
  if (on && mode !== 'load' && mode !== 'drive') return;
  if (on === paused) return;
  paused = on;
  $('pause').hidden = !on;
  $('pauseCp').hidden = !snapUseful() || mode !== 'drive';
  /* cursa infinită nu se pierde când ieși: se încheie, cu scorul de până acum */
  $('leave').textContent = tr(inTour() ? 'endRun' : 'runs');
  $('restart').textContent = tr(L.endless ? 'again' : 'restart');
  Sound.pauseWorld(on);
  if (on) {
    releaseAll();
    $('resume').focus();
  }
}

/* ---------- tastele desenate, la fiecare nivel ----------
   LOAD_HINTS stau în stânga cât încarci, DRIVE_HINTS stau jos cât conduci.
   Fiecare rând: textul, apoi tastele lui [codurile tastei, ce scrie pe ea].
   Ce începe cu „cap” e un text din i18n.js: SPACE, ПРОБЕЛ, 空格 */
const LOAD_HINTS = [
  ['keyMove', ['ArrowLeft KeyA', '←'], ['ArrowRight KeyD', '→']],
  ['keyRotate', ['KeyR ArrowUp', 'R']],
  ['keyDrop', ['Space ArrowDown', 'capSpace']],
  ['keyStart', ['Enter', 'capEnter']],
  ['keyPause', ['KeyP', 'P']],
  ['keyRestart', ['KeyT', 'T']],
  ['keyMute', ['KeyM', 'M']],
];
const DRIVE_HINTS = [
  ['keyReverse', ['ArrowLeft KeyA', '←']],
  ['keyBrake', ['Space', 'capSpace']],
  ['keyGas', ['ArrowRight KeyD', '→']],
];
/* unde e nevoie de claxon, apare și tasta lui */
const driveHints = () => (L.endless || route.flocks.length || route.outs.length || L.sleepy || route.birds.length ? [...DRIVE_HINTS, ['horn', ['KeyH', 'H']]] : DRIVE_HINTS);
function showKeys(list) {
  $('keys').className = mode === 'load' ? 'loading' : '';
  $('keys').innerHTML = list
    .map(([text, ...keys]) => {
      const caps = keys.map(([codes, cap]) => `<kbd data-codes="${codes}">${cap.startsWith('cap') ? tr(cap) : cap}</kbd>`).join('');
      return `<div class="key">${caps}<span>${tr(text)}</span></div>`;
    })
    .join('');
}

/* checkpointurile și opririle, desenate pe bara de progres */
function drawSpots() {
  const at = (x) => ((x / route.goal) * 100).toFixed(1);
  $('spots').innerHTML =
    route.cps.map((c) => `<i style="left:${at(c.x)}%"></i>`).join('') +
    route.stops
      .slice(0, -1)
      .map((s) => `<u style="left:${at(s.x)}%"></u>`)
      .join('');
}

/* ---------- rezultat ---------- */
/* a pierdut toată marfa pe drum, nu a ajuns la capăt */
const allLost = () => !mine(items).length && (route.stops.length ? !!nextStop() : !fin);
function finish() {
  mode = 'end';
  gas = brk = rev = false;
  showKeys([]);
  /* la nivelurile cu opriri contează doar ce s-a dat jos acolo unde trebuia */
  const all = [...got, ...(route.stops.length || wreck ? [] : items.map((o) => ({ k: o.k, broken: o.broken, hp: o.hp, extra: o.extra })))],
    good = mine(all),
    lost = cargoOf(L).map((o) => o.k);
  good.forEach((o) => lost.splice(lost.indexOf(o.k), 1));
  const before = L.endless ? 0 : save.stars[lv] || 0;
  res = { wreck: wreck ? (wreck.sand ? 'stuck' : wreck.snow ? 'buried' : 'wrecked') : '', good, lost, doubled: false, saved: false, paid: paidBefore, bonus: 0, news: [], before, extras: all.filter((o) => o.extra) };
  L.endless ? tourResult(true) : tally(true);
}
/* cele trei stele: 1 = măcar jumătate din marfă, 2 = toată, întreagă și nu prea târziu (iar pisica și-a prins păsările), 3 = și în timpul țintă, fără amenzi */
const lateAt = () => (L.guide || L.endless ? Infinity : Math.round(par() * rising(CONFIG.rewards.late)));
const tooLate = () => time > lateAt();
function starGoals() {
  const whole = res.good.every((o) => !o.broken),
    birds = puss ? puss.caught : 0,
    some = res.good.length >= L.it.length * CONFIG.rewards.minDelivered,
    care = cargoCare(res.good),
    /* starea mărfii: jumătate pentru 2 stele, aproape neatinsă pentru 3 */
    fine = L.guide || care >= careNeed(0),
    all = some && !res.lost.length && whole && fine && !tooLate() && (!L.cat || birds >= L.cat);
  return { some, all, care, fine, fast: all && care >= careNeed(1) && time <= par() && !fines && !usedCp && !res.saved, birds };
}
/* după o cursă nereușită: ce îmbunătățire ar ajuta. Alege după ce s-a întâmplat, dintre cele care nu sunt încă la maximum */
function showTip(goals) {
  const hurt = res.good.some((o) => o.broken),
    list = !res.wreck && !res.lost.length && !hurt ? ['eng', 'brk'] : res.wreck && res.wreck !== 'stuck' ? (route.ice.length ? ['brk'] : ['eng', 'brk']) : res.wreck ? ['eng'] : hurt ? ['susp', 'wall', 'mat'] : L.slip || route.ice.length ? ['mat', 'wall', 'susp'] : ['wall', 'susp', 'mat'];
  /* totul a ajuns, dar prea stricat: covorul și suspensia țin marfa întreagă */
  if (!res.wreck && !res.lost.length && !hurt && goals.care < careNeed(goals.all ? 1 : 0)) list.splice(0, 9, 'mat', 'susp', 'wall');
  const k = goals.fast || (goals.all && goals.care >= careNeed(1)) ? null : list.sort((a, b) => lvl(a) - lvl(b)).find((q) => lvl(q) < 5);
  $('tipUp').hidden = !k;
  if (!k) return;
  $('tipUp').innerHTML = '<small></small><b></b>';
  $('tipUp').firstChild.textContent = tr('tipUp');
  $('tipUp').lastChild.textContent = tr('up_' + k) + (upCost(k) > save.money ? ` (${tr('wallet', { n: save.money })}/${upCost(k)})` : '');
  $('tipUp').onclick = () => shop('end', 'ups');
}
let lastFix = -1e9; // când s-a salvat ultima oară un obiect cu o reclamă
/* un singur obiect pierdut sau spart: o reclamă îl poate salva */
function nearMiss(goals) {
  const hurt = res.good.filter((o) => o.broken);
  if (goals.all || res.saved || res.wreck || tooLate() || res.lost.length + hurt.length !== 1 || (L.cat && goals.birds < L.cat)) return null;
  return hurt[0] ? { k: hurt[0].k, fix: () => ((hurt[0].broken = false), (hurt[0].hp = Math.max(hurt[0].hp || 0, careNeed(0)))) } : { k: res.lost[0], fix: () => res.good.push({ k: res.lost.shift(), broken: false }) };
}
function tally(first) {
  const R = CONFIG.rewards,
    goals = starGoals(),
    st = goals.fast ? 3 : goals.all ? 2 : goals.some ? 1 : 0;
  /* seria perfectă se numără o singură dată pe cursă */
  if (first) {
    save.streak = st === 3 ? save.streak + 1 : 0;
    res.extra = streakPay(save.streak);
    const job = jobNow();
    if (job && job.lv === lv && st === 3) {
      res.job = jobPay();
      save.job.done = 1;
      save.money += res.job;
      res.bonus += res.job;
    }
  }
  const worth = res.good.reduce((s, o) => s + IT[o.k].v * (o.broken ? R.brokenPay : (o.hp ?? 1)), 0) * R.payShare[st] * (res.before === 3 ? R.repeatPay : 1),
    fined = fines * ROUTE.fine,
    crane = Math.round(extraPay(res.extras) * (res.before === 3 ? R.repeatPay : 1)),
    single = st ? Math.max(0, Math.round(worth * (1 + (st === 3 ? res.extra : 0))) + crane - fined) : 0,
    total = single * (res.doubled ? ADS.multiplier : 1);
  /* dacă a continuat de la checkpoint, primește doar diferența față de cât s-a plătit deja */
  save.money += Math.max(0, total - res.paid);
  res.paid = Math.max(total, res.paid);
  /* stelele noi aduc bani, iar uneori un cadou */
  const before = save.stars[lv] || 0,
    prizes = prizesNow();
  let bonus = 0;
  for (let n = before; n < st; n++) bonus += R.starBonus[n];
  save.stars[lv] = Math.max(before, st);
  save.money += bonus;
  res.bonus += bonus;
  res.news.push(...prizesNow().filter((q) => !prizes.some((p) => p.id === q.id && p.kind === q.kind)));
  store();
  const opens = lv < LV.length - 1 && isOpen(lv + 1);
  $('eh').textContent = st === 3 ? tr('perfect') : st === 2 ? tr('delivered') : tr(res.wreck || (st ? (tooLate() ? 'tooLate' : goals.fine || res.lost.length || res.good.some((o) => o.broken) ? 'almost' : 'damaged') : 'angry'));
  $('stars').innerHTML = '★'.repeat(st) + `<i>${'★'.repeat(3 - st)}</i>`;
  $('stars').ariaLabel = st + '/3';
  $('stars').setAttribute('aria-label', tr('starsLabel', { n: st }));
  const row = (a, b, cls = '') => `<li class="${cls}"><span>${a}</span><span>${b}</span></li>`,
    /* și ce s-a spart după ce a căzut din camion */
    broken = [...res.good, ...(res.saved ? [] : mine(debris.map((d) => d.o)))].filter((o) => o.broken).length,
    goal = (ok, text, value) => row(`<i>${ok ? '✓' : '✗'}</i>${text}`, value, ok ? 'ok' : 'no');
  $('why').innerHTML =
    goal(goals.some && !res.lost.length, tr('goalAll'), `${res.good.length}/${L.it.length}`) +
    goal(goals.some && !broken, tr('goalWhole'), broken ? tr('brokenCount', { n: broken }) : '') +
    (res.good.length ? row(`<i>${goals.care >= careNeed(1) ? '✓' : goals.fine ? '•' : '✗'}</i>${tr('goalCare')}`, tr('careValue', { n: Math.round(goals.care * 100), need: Math.round(careNeed(goals.fine ? 1 : 0) * 100), stars: '★'.repeat(goals.fine ? 3 : 2) }), goals.care >= careNeed(1) ? 'ok' : goals.fine ? 'mid' : 'no') : '') +
    (L.cat ? goal(goals.birds >= L.cat, tr('goalBirds', { n: L.cat }), `${goals.birds}/${route.birds.length}`) : '') +
    (tooLate() && !allLost() && !res.wreck ? goal(false, tr('goalLate', { n: lateAt() }), '') : '') +
    goal(time <= par() && !allLost() && !res.wreck, tr('goalTime'), tr('timeValue', { time: decimal(time), target: par().toFixed(0) })) +
    (fined ? goal(false, tr('goalFines'), tr('finesValue', { n: fined })) : '') +
    (st && crane ? row(tr('craneBonus', { n: res.extras.length }), tr('pay', { n: crane }), 'plus') : '') +
    (st === 3 && res.extra ? row(tr('streak', { n: save.streak }), '+' + Math.round(res.extra * 100) + '%', 'plus') : '') +
    (res.job ? row(tr('jobDone'), tr('pay', { n: res.job }), 'plus') : '') +
    (res.bonus > (res.job || 0) ? row(tr('newStars'), tr('pay', { n: res.bonus - (res.job || 0) }), 'plus') : '') +
    (usedCp || res.saved ? row(tr(usedCp ? 'fromCheckpoint' : 'fromAd'), tr('maxStars', { n: ROUTE.checkpointStars })) : '');
  $('pay').textContent = st ? tr('pay', { n: total + res.bonus }) : tr('noPay');
  $('need').hidden = opens || lv >= LV.length - 1;
  $('need').textContent = tr('needStars', { n: '★'.repeat(R.passStars) });
  showNews();
  showTip(goals);
  /* reclamele: una salvează singurul obiect pierdut, cealaltă dublează banii */
  const miss = nearMiss(goals),
    rests = FULL && performance.now() - lastFix < ADS.fixEvery * 1000;
  $('adFix').hidden = !adsOn() || !miss || rests;
  if (miss) {
    adButton($('adFix'), tr('adRecover', { item: itemName(miss.k) }));
    $('adFix').onclick = () =>
      ad(() => {
        miss.fix();
        res.saved = true;
        lastFix = performance.now();
        tally();
      }, $('adFix'));
  }
  $('ad2').hidden = !adsOn() || res.doubled || single < 5;
  adButton($('ad2'), tr('adDouble', { n: single * (ADS.multiplier - 1) }));
  $('ad2').onclick = () =>
    ad(() => {
      res.doubled = true;
      tally();
    }, $('ad2'));
  $('next').hidden = !opens;
  $('endBoard').hidden = true;
  /* după o cursă pierdută se poate continua de la ultimul checkpoint */
  $('endCp').hidden = !snapUseful() || !!res.saved || st >= ROUTE.checkpointStars || !cpHelps();
  $('end').hidden = false;
  $('drive').hidden = true;
  if (first) {
    Sound.play(st > 1 ? 'coins' : 'fail');
    if (st > 1 && res.good.some((o) => IT[o.k].tune)) Sound.play('chord');
    Sound.stars(st);
    if (!$('endCp').hidden) $('endCp').focus({ preventScroll: true });
    /* ultimul nivel al unei zone, trecut prima dată */
    if (st >= R.passStars && before < R.passStars && (lv + 1) % PER_ZONE === 0) Platform.happy();
    adBreak();
  }
}
/* checkpointul ajută doar dacă marfa era încă toată și întreagă acolo */
const cpHelps = () => mine([...snap.cargo, ...snap.got]).length === L.it.length && [...snap.cargo, ...snap.got].every((o) => !o.broken);

/* ---------- ecrane ---------- */
let toastT;
function toast(t, seconds = 1.7) {
  const e = $('toast');
  e.textContent = t;
  e.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => (e.hidden = true), seconds * 1000);
}
function show(id) {
  for (const s of ['menu', 'hud', 'end', 'shop']) $(s).hidden = s !== id;
}
/* un nivel se deschide când cel dinainte are destule stele */
const isOpen = (i) => i === 0 || (save.stars[i - 1] || 0) >= CONFIG.rewards.passStars || !!save.stars[i] || !!save.opened[i];
let started = false; // jocul a pornit (main.js)
function menu() {
  keepTour();
  setPause(false);
  lift = null;
  resetRoute();
  mode = 'menu';
  soundReset();
  Sound.music('menu');
  L = LV[0];
  setRig('city');
  buildRoad({ r: [['f', 2400]] });
  X = 0;
  Y = 62;
  gaps = [62, 62]; // roțile stau pe drum, chiar dacă ultima cursă s-a încheiat în aer sau în apă
  V = A = W = 0;
  motionReset();
  gas = brk = rev = false;
  dirn = 1;
  fin = 0;
  debris = [];
  items = [];
  fxReset();
  mkWorld();
  show('menu');
  $('m1').textContent = tr('wallet', { n: save.money });
  shopDot();
  drawJob();
  fitTitle();
  enterMap();
  cam.init = true;
  /* cine a intrat direct în nivelul 1 își scrie numele când ajunge prima dată pe hartă */
  if (started && !save.name) askName();
}
$('home').onclick = menu;
$('quit').onclick = menu;
$('again').onclick = () => openLevel(lv);
$('redo').onclick = () => openLevel(lv);
$('next').onclick = () => openLevel(lv + 1);
$('rot').onclick = rotate;
$('pauseBtn').onclick = () => setPause(true);
$('resume').onclick = () => setPause(false);
$('restart').onclick = () => openLevel(lv);
$('endCp').onclick = $('pauseCp').onclick = resumeCheckpoint;
$('leave').onclick = () => (inTour() ? leaveTour() : menu());
$('start').onclick = go;

/* ---------- setările (sunet și mișcare redusă): aceleași în meniu și în pauză ---------- */
const SOUND_ROWS = [
  ['music', 'musicVolume'],
  ['effects', 'effectsVolume'],
];
/* oprit cu M sau din pagina CrazyGames. Din pagină are prioritate: butoanele din joc nu îl pot porni la loc */
const muted = () => save.mute || Platform.state.mutedBySite;
function drawSound() {
  const locked = Platform.state.mutedBySite;
  $('snd').disabled = locked;
  $('snd').textContent = tr(muted() ? 'soundOff' : 'soundOn');
  document.querySelectorAll('.mixer').forEach((box) => {
    if (!box.children.length) {
      box.innerHTML =
        SOUND_ROWS.map(
          ([on, volume]) =>
            `<button data-on="${on}"></button><input type="range" min="0" max="100" step="5" data-volume="${volume}"><output></output>`,
        ).join('') + '<button data-all data-key="M"></button>';
    }
    SOUND_ROWS.forEach(([on, volume], i) => {
      box.querySelectorAll('input')[i].setAttribute('aria-label', tr(volume));
      const b = box.querySelectorAll('[data-on]')[i],
        percent = Math.round(save.sound[volume] * 100),
        plays = save.sound[on] && !muted();
      b.textContent = tr(on) + ': ' + tr(plays ? 'on' : 'off');
      b.setAttribute('aria-pressed', plays);
      box.querySelectorAll('input')[i].value = percent;
      box.querySelectorAll('output')[i].textContent = percent + '%';
    });
    const all = box.querySelector('[data-all]');
    all.textContent = tr(muted() ? 'unmuteAll' : 'muteAll');
    box.querySelectorAll('button, input').forEach((e) => (e.disabled = locked));
  });
}
function soundChanged() {
  store();
  Sound.volumes();
  drawSound();
}
/* M: oprește tot, apoi pune la loc exact cum era */
function toggleSound() {
  if (Platform.state.mutedBySite) return;
  save.mute = !save.mute;
  soundChanged();
}
$('snd').onclick = toggleSound;
document.querySelectorAll('.mixer').forEach((box) => {
  box.addEventListener('click', (e) => {
    if (e.target.dataset.all !== undefined) return toggleSound();
    const on = e.target.dataset.on;
    if (!on) return;
    /* dacă totul era oprit cu M, butonul pornește sunetul apăsat */
    save.sound[on] = save.mute || !save.sound[on];
    save.mute = false;
    soundChanged();
  });
  box.addEventListener('input', (e) => {
    const volume = e.target.dataset.volume;
    save.sound[volume] = e.target.value / 100;
    save.sound[SOUND_ROWS.find((r) => r[1] === volume)[0]] = true;
    save.mute = false;
    soundChanged();
  });
  /* la eliberarea cursorului de sunete auzi cât de tare e acum */
  box.addEventListener('change', (e) => {
    if (e.target.dataset.volume === 'effectsVolume') Sound.play('coins');
  });
});
/* reset total: întreabă întâi, apoi șterge tot și jocul începe ca prima dată */
$('toReset').onclick = () => {
  $('wipe').hidden = false;
  $('wipeNo').focus({ preventScroll: true });
};
$('wipeNo').onclick = () => ($('wipe').hidden = true);
$('wipeYes').onclick = () => {
  newGame();
  $('wipe').hidden = true;
  lv = 0;
  dressPage();
  menu();
};
$('toSound').onclick = () => ($('soundBox').hidden = false);
$('soundx').onclick = () => ($('soundBox').hidden = true);
drawSound();
function icon(c, k, s) {
  const d = IT[k],
    m = d.r ? d.r * 2 : Math.max(d.w, d.h);
  const z = (s * 0.84) / Math.max(m, d.light ? 90 : 0);
  c.save();
  c.translate(s / 2, s / 2 + (d.light ? s * 0.16 : 0));
  c.scale(z, z);
  paintItem(c, d, {});
  c.restore();
}
function drawTray() {
  $('tray').innerHTML = tray
    .map(
      (o, i) =>
        `<button data-i="${i}" class="${i === sel ? 'sel' : ''}" aria-label="${itemName(o.k)}${o.to === undefined ? '' : ' ' + ADDRESS[o.to].name}"><canvas width="100" height="100"></canvas></button>`,
    )
    .join('');
  $('tray')
    .querySelectorAll('canvas')
    .forEach((c, i) => {
      icon(c.getContext('2d'), tray[i].k, 100);
      if (tray[i].to !== undefined) badge(c.getContext('2d'), tray[i].to, 80, 20, 18);
    });
  $('start').disabled = !items.length;
  $('start').textContent = tray.length && items.length ? tr('startWithout') : tr('start');
  $('rot').disabled = !tray.length;
}
$('tray').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) {
    sel = +b.dataset.i;
    rotq = 0;
    drawTray();
  }
};
