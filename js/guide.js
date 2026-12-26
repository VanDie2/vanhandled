/*
  guide.js: prezentarea din nivelul 1. La fiecare lucru nou apare, din timp, ce tastă apeși.
  Jocul nu se oprește niciodată. După ce ai trecut nivelul 1, nu mai apare.
  Textele sunt în i18n.js, la guide_….
*/
/* guide = pasul de acum: { steps, n, shown, waiting } */
let guide = null;
const guideOn = () => !!guide && guide.n < guide.steps.length;

/* pașii: at = de la ce loc de pe drum apare (în fața botului), key = ce trebuie apăsat, end = când a trecut */
function resetGuide() {
  guide = null;
  $('guide').hidden = true;
  if (!L.guide || (save.stars[lv] || 0) >= CONFIG.rewards.passStars) return;
  const hump = route.hazards.find((h) => h.type === 'h' || h.type === 'd'),
    light = route.lights[0],
    gap = route.gaps[0],
    boom = route.booms[0];
  guide = {
    n: 0,
    shown: false,
    waiting: false,
    steps: [
      { id: 'load', load: true, end: () => mode === 'drive' },
      { id: 'gas', at: -999, key: 'gas', end: () => X > 260 },
      { id: 'brake', at: hump.x0 - 620, key: 'brk', end: () => X + FRONT > hump.x1 - 60 },
      { id: 'light', at: light.x - 760, key: 'brk', end: () => light.passed },
      { id: 'boom', at: boom.x - 800, end: () => X > boom.x },
      { id: 'jump', at: gap.a - 1000, key: 'gas', end: () => X > gap.b + 60 },
      { id: 'last', at: gap.b + 420, end: () => !!fin },
    ],
  };
  guideFrame();
}
/* la fiecare cadru: ce instrucțiune se vede acum */
function guideFrame() {
  if (!guideOn()) return;
  const s = guide.steps[guide.n],
    held = { gas, brk }[s.key];
  if (mode !== 'load' && mode !== 'drive') return void ($('guide').hidden = true);
  if (!guide.shown) {
    if (!s.load && (mode !== 'drive' || X + FRONT < s.at)) return;
    guide.shown = true;
    guide.waiting = !!s.key;
    showGuide(s);
  }
  if (guide.waiting && held) guide.waiting = false;
  if (s.end()) {
    guide.n++;
    guide.shown = false;
    $('guide').hidden = true;
    return;
  }
  /* tasta pulsează până o apeși */
  $('guide').classList.toggle('now', guide.waiting);
}
function showGuide(s) {
  const e = $('guide'),
    touch = document.body.classList.contains('touch'),
    cap = { gas: ['→', 'gas'], brk: [tr('capSpace'), 'brake'] }[s.key];
  e.innerHTML = '<kbd></kbd><span></span>';
  e.firstChild.hidden = !cap;
  if (cap) e.firstChild.textContent = touch ? tr(cap[1]) : cap[0];
  e.lastChild.textContent = tr('guide_' + s.id);
  e.hidden = false;
}
