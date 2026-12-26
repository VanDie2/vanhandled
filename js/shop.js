/*
  shop.js: ecranul garajului: îmbunătățiri, mașini, aspect, cufărul gratuit. Și ce anunță lucruri noi: după cursă și la o zonă nouă.
  Ce ai cumpărat și prețurile sunt în garage.js și config.js.
*/

/* back = de unde s-a deschis: 'menu' sau 'end'. tab = 'ups', 'trucks' sau 'style'
   kind = ce fel de personalizare e pe ecran. pick = lucrul ales, chiar dacă nu e încă al tău */
let back = 'menu',
  tab = 'ups',
  kind = 'color',
  pick = null;
const TABS = ['ups', 'trucks', 'style'];
const KINDS = Object.keys(CONFIG.style);

/* cum arată camionul acum. În garaj, lucrul ales se vede pe camion înainte să-l cumperi */
let trying = null;
const lookNow = () => (trying ? { ...save.look, ...trying } : save.look);
/* mașina arătată în garaj: cea din ultima zonă deschisă, până alegi alta */
let shown = 'city';
const lastRig = () => RIGS.filter(rigOpen).pop();

/* un punct roșu pe butonul Garaj, când îți ajung banii pentru o îmbunătățire */
function shopDot() {
  for (const id of ['toShop', 'shop2']) $(id).classList.toggle('dot', canUpgrade());
}

function shop(from, openTab, openKind) {
  back = from;
  if (openTab) tab = openTab;
  if (openKind) kind = openKind;
  pick = null;
  shown = lastRig();
  $('shop').hidden = false;
  drawShop();
}
function drawShop() {
  $('m2').textContent = tr('money', { n: save.money });
  drawGift();
  $('tabs').innerHTML = TABS.map((k) => `<button data-tab="${k}" aria-pressed="${k === tab}">${tr('tab_' + k)}</button>`).join('');
  $('ups').hidden = tab !== 'ups';
  $('show').hidden = $('wares').hidden = tab === 'ups';
  $('kinds').hidden = tab !== 'style';
  if (tab === 'ups') return drawUps();
  if (tab === 'trucks') return drawRigs();
  const list = Object.keys(CONFIG.style[kind]),
    worn = save.look[kind],
    id = (pick ??= worn),
    has = (k) => ownsStyle(kind, k);
  $('kinds').innerHTML = KINDS.map((k) => `<button data-kind="${k}" aria-pressed="${k === kind}">${tr('kind_' + k)}</button>`).join('');
  $('wares').className = kind;
  $('wares').innerHTML = list
    .map((k) => `<button data-id="${k}" class="${k === id ? 'sel' : ''} ${has(k) ? '' : 'shut'} ${k === worn ? 'worn' : ''}" aria-label="${tr(kind + '_' + k)}" aria-pressed="${k === id}">${wareFace(kind, k)}${has(k) ? '' : `<i>${LOCK}</i>`}</button>`)
    .join('');
  $('wares').querySelectorAll('canvas').forEach((c) => paintWare(c, kind, c.parentElement.dataset.id));
  trying = { [kind]: id };
  paintShow();
  trying = null;
  /* numele, apoi butonul */
  const q = CONFIG.style[kind][id];
  $('showName').textContent = tr(kind + '_' + id);
  $('showGood').textContent = '';
  const b = $('take');
  b.hidden = false;
  b.disabled = true;
  if (id === worn) b.textContent = tr('inUse');
  else if (has(id)) (b.textContent = tr('use')), (b.disabled = false);
  else if (q.runs) b.textContent = tr('atRuns', { n: runCount(), all: q.runs });
  else if (q.rank) b.textContent = tr('atRank', { rank: rankName(q.rank) });
  else if (q.stars) b.textContent = tr('atStars', { n: starCount(), all: q.stars });
  else (b.textContent = tr('money', { n: q.cost })), (b.disabled = q.cost > save.money);
}
/* mașinile: câte una pentru fiecare zonă. Cele din zonele încă închise rămân o surpriză */
function drawRigs() {
  const id = (pick ??= shown);
  $('wares').className = 'truck';
  $('wares').innerHTML = RIGS.map((k) => `<button data-id="${k}" class="${k === id ? 'sel' : ''} ${rigOpen(k) ? '' : 'shut'}" aria-label="${rigOpen(k) ? tr('truck_' + k) : '???'}" aria-pressed="${k === id}"><canvas width="200" height="120"></canvas></button>`).join('');
  $('wares').querySelectorAll('canvas').forEach((c) => paintRig(c, c.parentElement.dataset.id, !rigOpen(c.parentElement.dataset.id)));
  paintRig($('showTruck'), id, !rigOpen(id));
  $('showName').textContent = rigOpen(id) ? tr('truck_' + id) : '???';
  $('showGood').textContent = rigOpen(id) ? tr(`truck_${id}_info`) : tr('rigLocked', { n: RIGS.indexOf(id) * PER_ZONE });
  $('take').hidden = true;
}
function drawUps() {
  $('ups').innerHTML = Object.keys(CONFIG.upgrades)
    .map((k) => {
      const n = lvl(k),
        c = upCost(k);
      return `<div class="up${n ? ' has' : ''}"><b>${tr('up_' + k)}</b><span class="info">${tr('up_' + k + '_info')}</span><span class="stat">${upStat(k, n)}${c === undefined ? '' : `<em>${upStat(k, n + 1, true)}</em>`}</span><span class="dots" role="img" aria-label="${n}/${CONFIG.upgradeCosts.length}">${CONFIG.upgradeCosts.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><button data-k="${k}" ${c === undefined || c > save.money ? 'disabled' : ''} aria-label="${tr('up_' + k)}: ${c === undefined ? tr('max') : tr('money', { n: c })}">${c === undefined ? tr('max') : tr('wallet', { n: c })}</button></div>`;
    })
    .join('');
}

/* ce face fiecare treaptă, în cifre adevărate, calculate cu aceleași formule ca în cursă. short = doar cifra */
function upStat(k, n, short) {
  const was = save.up[k];
  save.up[k] = n;
  const M = CONFIG.truck,
    kmh = 60 * KMH;
  let sec = 0;
  if (k === 'eng') for (let v = 0; v < kmh && sec < 20; sec += 0.01) v += (enginePower() - v * M.drag) * 0.01;
  const v = {
    wall: () => Math.round(wallH() * 2.5),
    susp: () => Math.round((100 * springForce() * M.springRoom) / springRoom() / (M.springStrength * by('spring'))),
    eng: () => decimal(sec, 2),
    brk: () => decimal((kmh * kmh) / 2 / brakePower() / 18),
    mat: () => Math.round(floorGrip() * 150),
    crane: () => craneLifts() + ' × ' + decimal(craneTime(CONFIG.crane.liftTime * 2)),
  }[k]();
  save.up[k] = was;
  return short ? v : tr('stat_' + k, { n: v });
}

/* ---------- desenele din garaj ---------- */
const wareFace = (group, k) => (group === 'color' ? `<b style="background:linear-gradient(135deg, ${CONFIG.style.color[k].hex} 25%, ${CONFIG.style.color[k].to || CONFIG.style.color[k].hex})"></b>` : group === 'toy' && k === 'none' ? '<b class="none"></b>' : '<canvas width="112" height="88"></canvas>');
/* desenează pe altă pânză decât cea a jocului, cu mașina curată și dreaptă */
function onCanvas(c, id, paint) {
  const was = [g, gaps, dip, wheelMud, noseDirt, wreck, A, roll, lean, heave],
    wasRig = rigId;
  g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, c.width, c.height);
  gaps = [62, 62];
  dip = noseDirt = A = lean = heave = 0;
  wheelMud = [0, 0];
  roll = [0, 0];
  wreck = null;
  setRig(id);
  trying ??= {};
  paint();
  setRig(wasRig);
  [g, gaps, dip, wheelMud, noseDirt, wreck, A, roll, lean, heave] = was;
}
function paintWare(c, group, k) {
  trying = { [group]: k };
  onCanvas(c, 'city', () => {
    if (group === 'toy') {
      g.translate(56, 78);
      g.scale(2.5, 2.5);
      return drawToy(k);
    }
    if (group === 'driver') {
      g.translate(52, 56);
      g.scale(2.05, 2.05);
      return drawHead(g, k, 'calm', 0, 0);
    }
    if (group === 'rims') {
      g.translate(56, 44);
      g.scale(1.45, 1.45);
      return wheel(0, 0, 0.3, 0);
    }
    /* la dungi se vede doar cabina */
    g.translate(-28, 74);
    g.scale(0.72, 0.72);
    drawTruck();
    drawSideWall();
  });
  trying = null;
}
/* o mașină întreagă, cât încape. dark = doar silueta, cu un semn de întrebare. shift = cât e mutată */
function paintRig(c, id, dark, shift = 0) {
  onCanvas(c, id, () => {
    const wide = FRONT - BED0 + 70,
      s = Math.min(c.width / wide, c.height / 235);
    g.translate(c.width / 2 + shift, c.height * 0.5 + 44 * s);
    g.scale(s, s);
    g.translate(-(FRONT + BED0) / 2, 0);
    if (!dark) {
      g.fillStyle = 'rgba(43,34,51,.16)';
      g.beginPath();
      g.ellipse((FRONT + BED0) / 2, 64, (FRONT - BED0) / 2 + 10, 7, 0, 0, 7);
      g.fill();
    }
    drawTruck();
    drawSideWall();
    if (!dark) return;
    /* silueta: tot ce s-a desenat devine de o singură culoare */
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#3b3254';
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#ffd34f';
    g.font = `800 ${c.height * 0.42}px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('?', c.width / 2 + shift, c.height * 0.52);
  });
  trying = null;
}
const paintShow = () => paintRig($('showTruck'), shown, false);

/* ---------- butoanele ---------- */
$('ups').onclick = (e) => {
  const k = e.target.dataset.k;
  if (!k || e.target.disabled || !buyUpgrade(k)) return;
  Sound.play('coins');
  drawShop();
  $('ups').querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true });
};
$('tabs').onclick = (e) => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  tab = b.dataset.tab;
  pick = null;
  drawShop();
};
$('kinds').onclick = (e) => {
  const b = e.target.closest('[data-kind]');
  if (!b) return;
  kind = b.dataset.kind;
  pick = null;
  drawShop();
};
$('wares').onclick = (e) => {
  const b = e.target.closest('[data-id]');
  if (!b) return;
  pick = b.dataset.id;
  if (tab === 'trucks') {
    if (rigOpen(pick)) shown = pick;
    drawShop();
    return $('wares').querySelector('.sel')?.focus({ preventScroll: true });
  }
  /* ce e deja al tău se pune pe loc */
  if (ownsStyle(kind, pick)) save.look[kind] = pick;
  store();
  drawShop();
  dressPage();
  $('wares').querySelector('.sel')?.focus({ preventScroll: true });
};
$('take').onclick = () => {
  if (!ownsStyle(kind, pick) && !buyStyle(kind, pick)) return;
  save.look[kind] = pick;
  store();
  Sound.play('coins');
  drawShop();
  dressPage();
};
$('shopx').onclick = () => {
  $('shop').hidden = true;
  if (back === 'menu') $('m1').textContent = tr('wallet', { n: save.money });
  shopDot();
};
$('toShop').onclick = () => shop('menu');
$('shop2').onclick = () => shop('end');

/* camionașul din bara de progres are aceeași culoare */
function dressPage() {
  document.documentElement.style.setProperty('--truck', CONFIG.style.color[save.look.color].hex);
}
dressPage();

/* ---------- cufărul gratuit: o reclamă, câțiva bani, apoi așteaptă până se umple la loc ---------- */
const giftSize = () => ADS.gift[0] + ADS.gift[1] * runCount();
const giftLeft = () => Math.max(0, Math.min(ADS.giftEvery, Math.ceil(save.gift + ADS.giftEvery - Date.now() / 1000)));
function drawGift() {
  const b = $('gift'),
    left = giftLeft();
  b.hidden = !adsOn();
  if (b.textContent === tr('adFail')) return; // tocmai a scris că nu e nicio reclamă
  if (!left) return adButton(b, tr('giftReady', { n: giftSize() }));
  b.disabled = true;
  b.textContent = tr('giftWait', { time: Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') });
}
setInterval(() => $('shop').hidden || drawGift(), 1000);
$('gift').onclick = () => {
  if (giftLeft()) return;
  ad(() => {
    save.money += giftSize();
    save.gift = Math.floor(Date.now() / 1000);
    store();
    drawShop();
  }, $('gift'));
};

/* ---------- după cursă: ce ai câștigat ---------- */
function showNews() {
  const q = res.news[res.news.length - 1],
    b = $('news');
  b.hidden = !q;
  shopDot();
  if (!q) return;
  b.textContent = tr('newGift', { item: tr('kind_' + q.kind) + ': ' + tr(q.kind + '_' + q.id) });
  b.onclick = () => {
    shop('end', 'style', q.kind);
    pick = q.id;
    drawShop();
  };
}

/* ---------- surpriza: mașina unei zone noi ----------
   Apare o singură dată, când deschizi primul nivel al zonei: întâi silueta, apoi mașina adevărată */
let meet = null; // { id, from } de când se arată
function meetRig(i) {
  const k = zoneOf(i);
  if (!(k > 0) || save.zones[k]) return;
  save.zones[k] = 1;
  store();
  meet = { id: RIGS[k], from: performance.now(), done: false };
  $('meetZone').textContent = tr('world_' + (k + 1));
  $('meetName').textContent = '???';
  $('meetInfo').textContent = '';
  $('meetGo').hidden = true;
  $('meet').hidden = false;
  $('meet').classList.remove('open');
  drawMeet();
}
function drawMeet() {
  if (!meet) return;
  const t = (performance.now() - meet.from) / 1000,
    c = $('meetRig');
  if (t < 1.5) paintRig(c, meet.id, true, calm() ? 0 : Math.sin(t * 40) * Math.max(0, t - 0.7) * 7);
  else {
    const u = calm() ? 1 : Math.min(1, (t - 1.5) / 0.6);
    if (!meet.done) {
      meet.done = true;
      $('meet').classList.add('open');
      $('meetName').textContent = tr('truck_' + meet.id);
      $('meetInfo').textContent = tr(`truck_${meet.id}_info`);
      $('meetGo').hidden = false;
      $('meetGo').focus({ preventScroll: true });
      Sound.stars(3);
      Sound.hornOn();
      setTimeout(Sound.hornOff, 500);
    }
    paintRig(c, meet.id, false, (1 - u) ** 3 * -c.width);
    if (u === 1) return;
  }
  requestAnimationFrame(drawMeet);
}
$('meetGo').onclick = () => {
  meet = null;
  $('meet').hidden = true;
};
