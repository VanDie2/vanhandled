/*
  manual.js: ghidul jocului, deschis din butonul „Instrucțiuni” de pe hartă (tasta I).
  Textele sunt în i18n.js (cele care încep cu man_), pozele în assets/guide. Cifrele se iau din config.js, deci rămân mereu adevărate.
  Prezentarea din nivelul 1 e altceva: guide.js.
*/

/* ---------- bucățile din care se face o pagină ---------- */
const picture = (name) => `<img src="assets/guide/${name}.webp" width="480" height="270" loading="lazy" alt="">`;
/* un card: poză, titlu și text */
const card = (pic, title, text) => `<article>${picture(pic)}<div>${title ? `<b>${title}</b>` : ''}<p>${text}</p></div></article>`;
const keyCap = (cap) => `<kbd>${cap.startsWith('cap') ? tr(cap) : cap}</kbd>`;
/* un rând din tabelul tastelor: tastele, numele comenzii și la ce folosește */
const keyRow = (caps, name, what) => `<li><span class="caps">${caps.map(keyCap).join('')}</span><span><b>${tr(name)}</b>${what ? `<small>${tr(what)}</small>` : ''}</span></li>`;
/* un rând cu semn în stânga: stele, o sumă sau un simbol */
const factRow = (sign, text) => `<li><span class="sign">${sign}</span><span>${text}</span></li>`;
const starSign = (n) => `<span class="gold">${'★'.repeat(n)}</span><s>${'★'.repeat(3 - n)}</s>`;
const shieldSign = (is, n) => `<span class="shield ${is}"><svg viewBox="0 0 16 18" aria-hidden="true"><path d="M8 0l8 3v6c0 5-3.6 8-8 9-4.4-1-8-4-8-9V3z"/></svg>${n}%</span>`;
const percent = (part) => Math.round(part * 100);

/* ---------- paginile, în ordinea din listă ---------- */
const PAGES = {
  start: () =>
    `<div class="cards">${card('load', '1. ' + tr('man_load_t'), tr('man_load'))}${card('drive', '2. ' + tr('man_drive_t'), tr('man_drive'))}${card('arrive', '3. ' + tr('man_arrive_t'), tr('man_arrive'))}${card('crane', tr('man_crane_t'), tr('man_crane'))}</div>`,
  keys: () =>
    `<h3>${tr('man_onRoad')}</h3><ul class="caplist">${keyRow(['→', 'D'], 'keyGas', 'man_k_gas')}${keyRow(['capSpace'], 'keyBrake', 'man_k_brake')}${keyRow(['←', 'A'], 'keyReverse', 'man_k_reverse')}${keyRow(['H'], 'horn', 'man_k_horn')}${keyRow(['capSpace'], 'up_crane', 'man_k_crane')}</ul>` +
    `<h3>${tr('man_onLoad')}</h3><ul class="caplist">${keyRow(['←', '→'], 'keyMove', 'man_k_mouse')}${keyRow(['R'], 'keyRotate', 'man_k_rotate')}${keyRow(['capSpace'], 'keyDrop')}${keyRow(['capEnter'], 'keyStart')}</ul>` +
    `<h3>${tr('man_always')}</h3><ul class="caplist">${keyRow(['P'], 'keyPause')}${keyRow(['T'], 'keyRestart')}${keyRow(['M'], 'keyMute')}${keyRow(['E'], 'endless', 'man_k_map')}${keyRow(['B'], 'board', 'man_k_map')}${keyRow(['I'], 'manual', 'man_k_map')}</ul>` +
    `<p class="note">${tr('man_touch')}</p>`,
  stars: () => {
    const [[a2, a3], [b2, b3]] = CARE.stars,
      [lateA, lateB] = CONFIG.rewards.late;
    return (
      `<ul class="facts">${factRow(starSign(1), tr('man_star1'))}${factRow(starSign(2), tr('man_star2', { a: percent(a2), b: percent(b2) }))}${factRow(starSign(3), tr('man_star3', { a: percent(a3), b: percent(b3) }))}</ul>` +
      `<p class="note">${tr('man_open', { s: '★★' })}</p><p>${tr('man_late', { a: percent(lateA - 1), b: percent(lateB - 1) })}</p>` +
      `<h3>${tr('goalCare')}</h3><p>${tr('man_care')}</p><ul class="facts">${factRow(shieldSign('good', 96), tr('man_care_good'))}${factRow(shieldSign('mid', 78), tr('man_care_mid'))}${factRow(shieldSign('bad', 83), tr('man_care_bad'))}</ul>`
    );
  },
  money: () => {
    const R = CONFIG.rewards;
    return (
      `<ul class="facts">${factRow(starSign(3), tr('man_m_pay', { a: percent(R.payShare[1]), b: percent(R.payShare[2]), c: percent(R.payShare[3]) }))}${factRow('+' + R.starBonus.reduce((a, b) => a + b, 0), tr('man_m_new'))}${factRow('+' + percent(R.streak.step) + '%', tr('man_m_streak', { n: percent(R.streak.most) }))}${factRow('★', tr('man_m_job'))}${factRow('∞', tr('man_m_tour'))}${factRow('-' + ROUTE.fine, tr('man_m_fine'))}${adsOn() ? factRow('×' + ADS.multiplier, tr('man_m_ads')) : ''}</ul>` +
      `<div class="cards one">${card('pick', tr('craneBonus'), tr('man_m_crane'))}</div>`
    );
  },
  garage: () =>
    `<canvas id="manRig" width="640" height="250" aria-hidden="true"></canvas><p>${tr('man_g_text')}</p><ul class="facts wide">${Object.keys(CONFIG.upgrades).map((k) => factRow(tr('up_' + k), tr(`up_${k}_info`))).join('')}</ul><p class="note">${tr('man_g_stuck')}</p><p>${tr('man_g_look')}</p>`,
  road: () =>
    `<p>${tr('man_r_text')}</p><div class="cards small">${[['light', 'hint_light'], ['boom', 'hint_boom'], ['cam', 'hint_cam'], ['plates', 'hint_plates'], ['roller', 'hint_roller'], ['gap', 'hint_gap'], ['bridge', 'hint_bridge'], ['sheep', 'honk_sheep'], ['hogs', 'hint_hogs'], ['block', 'hint_block'], ['ice', 'hint_ice'], ['ball', 'hint_ball'], ['wind', 'hint_gust'], ['sand', 'hint_sand'], ['pontoon', 'hint_pontoon'], ['tunnel', 'hint_tunnel']].map(([pic, text]) => card(pic, '', tr(text))).join('')}</div>`,
  tour: () =>
    `<div class="cards one">${card('tour', tr('man_t_goal_t'), tr('man_t_goal'))}</div><ul class="facts">${factRow('+1', tr('man_t_metre'))}${factRow('+' + TOUR.whole, tr('man_t_whole'))}${factRow('✗', tr('man_t_end', { n: TOUR.least }))}${factRow('♥', tr('man_t_kept'))}${factRow(LOCK, tr('man_t_open', { n: TOUR.stars }))}</ul>` +
    `<h3>${tr('man_t_ranks')}</h3><p>${tr('man_t_prizes')}</p><ul class="ranks">${TOUR.ranks.map((q, i) => `<li>${medal(i + 1)}<b>${rankName(i + 1)}</b><span>${tr('points', { n: big(q.at) })}</span><small>${rankPrize(i + 1)}</small></li>`).join('')}</ul>`,
};
const PAGE_IDS = Object.keys(PAGES);
/* două pagini au numele butoanelor lor de pe hartă */
const PAGE_NAMES = { garage: 'garage', tour: 'endless' };
const pageName = (id) => tr(PAGE_NAMES[id] || 'man_' + id);

/* ---------- fereastra ---------- */
let page = 'start';
function drawManual() {
  $('manualTabs').innerHTML = PAGE_IDS.map((id) => `<button data-page="${id}" aria-pressed="${id === page}">${pageName(id)}</button>`).join('');
  const box = $('manualPage');
  box.innerHTML = PAGES[page]();
  box.scrollTop = 0;
  if (page === 'garage') paintRig($('manRig'), lastRig());
}
function openManual() {
  page = 'start';
  $('manual').hidden = false;
  drawManual();
  $('manualx').focus({ preventScroll: true });
}
const closeManual = () => ($('manual').hidden = true);
function turnPage(by) {
  page = PAGE_IDS[Math.max(0, Math.min(PAGE_IDS.length - 1, PAGE_IDS.indexOf(page) + by))];
  drawManual();
}
/* cu tastatura: săgețile schimbă pagina sau o derulează, ESC închide */
function manualKey(code) {
  if (code === 'Escape' || code === 'KeyI') closeManual();
  if (code === 'ArrowRight' || code === 'ArrowLeft') turnPage(code === 'ArrowRight' ? 1 : -1);
  if (code === 'ArrowDown' || code === 'ArrowUp') $('manualPage').scrollBy({ top: code === 'ArrowDown' ? 120 : -120 });
}
$('manualTabs').onclick = (e) => {
  const b = e.target.closest('[data-page]');
  if (!b) return;
  page = b.dataset.page;
  drawManual();
};
$('toManual').onclick = openManual;
$('manualx').onclick = closeManual;
