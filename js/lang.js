/*
  lang.js: alegerea limbii: steagurile, lista și schimbarea pe loc.
  Textele sunt în i18n.js.

  Prima pornire: limba dată de CrazyGames (Full Launch), apoi limba browserului, dacă e una dintre cele 5, altfel engleza.
  După ce jucătorul alege un steag, alegerea lui se salvează și are prioritate.
*/

/* ---------- steagurile, desenate ---------- */
/* o stea cu 5 colțuri; turn = cât e rotită, în radiani */
function starPath(x, y, r, turn = 0) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const a = turn + (i * Math.PI) / 5,
      q = i % 2 ? r * 0.382 : r;
    points.push((x + q * Math.sin(a)).toFixed(2) + ' ' + (y - q * Math.cos(a)).toFixed(2));
  }
  return 'M' + points.join('L') + 'z';
}
/* stelele mici ale Chinei arată cu un colț spre cea mare */
const SMALL_STARS = [[10, 2], [12, 4], [12, 7], [10, 9]]
  .map(([x, y]) => starPath(x, y, 1, Math.atan2(5 - x, y - 5)))
  .join('');
const FLAGS = {
  en:
    '<path fill="#012169" d="M0 0h45v30H0z"/><path stroke="#fff" stroke-width="6" d="M-7.5 0l60 30M-7.5 30l60-30"/>' +
    '<path fill="#c8102e" d="M-7.5 0l30 15h-4.47L-7.5 2.24zM52.5 30l-30-15h4.47l25.53 12.76zM-7.5 30l30-15v2.24L-3.03 30zM52.5 0l-30 15v-2.24L48.03 0z"/>' +
    '<path stroke="#fff" stroke-width="10" d="M22.5 0v30M0 15h45"/><path stroke="#c8102e" stroke-width="6" d="M22.5 0v30M0 15h45"/>',
  zh: `<g transform="scale(1.5)"><path fill="#ee1c25" d="M0 0h30v20H0z"/><path fill="#ffde00" d="${starPath(5, 5, 3)}${SMALL_STARS}"/></g>`,
  ru: '<path fill="#fff" d="M0 0h45v10H0z"/><path fill="#0039a6" d="M0 10h45v10H0z"/><path fill="#d52b1e" d="M0 20h45v10H0z"/>',
  es: '<path fill="#aa151b" d="M0 0h45v30H0z"/><path fill="#f1bf00" d="M0 7.5h45v15H0z"/>',
  ro: '<path fill="#002b7f" d="M0 0h15v30H0z"/><path fill="#fcd116" d="M15 0h15v30H15z"/><path fill="#ce1126" d="M30 0h15v30H30z"/>',
};
const flagSvg = (id) => `<svg class="flag" viewBox="0 0 45 30" preserveAspectRatio="none" aria-hidden="true">${FLAGS[id]}</svg>`;

/* titlul se micșorează cât trebuie ca bara de sus din meniu să încapă, în orice limbă */
function fitTitle() {
  const h = document.querySelector('h1'),
    header = h.parentElement,
    rows = innerWidth <= 560 ? 2 : 1;
  if (mode !== 'menu') return;
  h.style.fontSize = '';
  let size = parseFloat(getComputedStyle(h).fontSize);
  while (size > 18 && (h.scrollWidth > h.clientWidth || header.offsetHeight > rows * 58)) h.style.fontSize = --size + 'px';
}
addEventListener('resize', fitTitle);
/* după ce se încarcă fontul limbii, lățimea titlului se schimbă */
document.fonts.addEventListener('loadingdone', fitTitle);

/* ---------- schimbarea limbii ---------- */
function setLang(id) {
  lang = id;
  applyTexts();
  drawSound();
  document.querySelectorAll('.langBtn').forEach((b) => {
    b.innerHTML = flagSvg(id) + (b.classList.contains('named') ? `<span>${LANGS[id].name}</span>` : '');
  });
  $('langs').innerHTML = Object.entries(LANGS)
    .map(([k, l]) => `<button data-lang="${k}" lang="${l.code}" style="font-family:${l.font.replaceAll('"', '')}" aria-pressed="${k === id}">${flagSvg(k)}<span>${l.name}</span></button>`)
    .join('');
  $('toast').hidden = true;
  $('m1').textContent = tr('wallet', { n: save.money });
  fitTitle();
  drawName();
  if (!$('board').hidden) drawBoard();
  if (!$('shop').hidden) drawShop();
  if (!$('manual').hidden) drawManual();
  /* ecranul deschis acum se scrie din nou, fără să se piardă nimic din joc */
  if (mode === 'menu') buildMap();
  if (mode === 'load' || mode === 'drive') {
    levelTexts();
    showKeys(mode === 'load' ? LOAD_HINTS : driveHints());
  }
  if (mode === 'load') drawTray();
  if (mode === 'end') tally();
}
function firstLang() {
  if (LANGS[save.lang]) return save.lang;
  const wanted = [Platform.state.locale, ...(navigator.languages || [navigator.language || ''])].filter(Boolean);
  return wanted.map((l) => l.slice(0, 2).toLowerCase()).find((l) => LANGS[l]) || 'en';
}

/* ---------- lista ---------- */
let langOpener = null;
function closeLangs() {
  $('langBox').hidden = true;
  if (langOpener) langOpener.focus({ preventScroll: true });
}
document.querySelectorAll('.langBtn').forEach((b) => {
  b.onclick = () => {
    langOpener = b;
    $('langBox').hidden = false;
    $('langs').querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  };
});
$('langBox').onclick = (e) => {
  const b = e.target.closest('[data-lang]');
  if (b) {
    save.lang = b.dataset.lang;
    store();
    setLang(save.lang);
  }
  /* se închide după alegere sau când apeși pe lângă fereastră */
  if (b || e.target === $('langBox')) closeLangs();
};
setLang(firstLang());
