/*
  input.js: mouse, deget, taste și butoanele de condus.
  Tastele se citesc după locul lor (e.code), ca să meargă pe orice tastatură.
*/
let holding = false;

/* ---------- încărcarea cu mouse-ul sau degetul ---------- */
const toLocal = (e) => (e.clientX - innerWidth / 2) / cam.s + cam.x;
function placeAt(x) {
  const d = IT[tray[sel].k],
    hw = d.r || (rotq % 2 ? d.h : d.w) / 2;
  px = Math.max(BED0 - 20 + Math.min(hw, 60) * 0.4, Math.min(BED1 + 110, x));
}
cv.addEventListener('pointerdown', (e) => {
  if (yardPress()) return;
  if (mode === 'load' && tray.length && !paused) {
    holding = true;
    placeAt(toLocal(e));
  }
});
addEventListener('pointermove', (e) => {
  if (mode === 'load' && tray.length && !paused && (holding || e.pointerType === 'mouse'))
    placeAt(toLocal(e));
});
addEventListener('pointerup', () => {
  if (holding) {
    holding = false;
    drop();
  }
});
addEventListener('pointercancel', () => (holding = false));
addEventListener('contextmenu', (e) => e.preventDefault());

/* ---------- ce e apăsat acum: taste și butoane de pe ecran ---------- */
const DRIVE_KEYS = {
  ArrowRight: 'gas',
  KeyD: 'gas',
  ArrowLeft: 'rev',
  KeyA: 'rev',
  Space: 'brk',
};
const heldKeys = new Set(),
  heldButtons = new Set();
const isHeld = (what) => heldButtons.has(what) || [...heldKeys].some((code) => DRIVE_KEYS[code] === what);
function readControls() {
  const on = mode === 'drive' && !paused;
  gas = on && isHeld('gas');
  rev = on && isHeld('rev');
  brk = on && isHeld('brk');
}
function releaseAll() {
  heldKeys.clear();
  heldButtons.clear();
  holding = false;
  Sound.hornOff();
  document.querySelectorAll('#drive .on, #keys .on').forEach((b) => b.classList.remove('on'));
  readControls();
}
/* la încărcare, săgețile ținute apăsat mută obiectul */
function moveHeld() {
  const dir = (isHeld('gas') ? 1 : 0) - (isHeld('rev') ? 1 : 0);
  if (dir) placeAt(px + dir * 260 * DT);
}

/* claxonul: se aude și sperie oile */
function honk() {
  if (paused) return;
  Sound.hornOn();
  scareSheep();
  hitDash();
  wakeUp();
  scareHogs();
  catJump();
}

/* ---------- butoanele de pe telefon ---------- */
for (const id of ['gas', 'rev', 'brk']) {
  const b = $(id),
    off = () => {
      heldButtons.delete(id);
      b.classList.remove('on');
      readControls();
    };
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try {
      b.setPointerCapture(e.pointerId);
    } catch (x) {}
    if (mode !== 'drive' || paused) return;
    if (yard) return void yardPress(); // cât lucrează macaraua, orice pedală lasă marfa
    heldButtons.add(id);
    b.classList.add('on');
    readControls();
  });
  b.addEventListener('pointerup', off);
  b.addEventListener('pointercancel', off);
  b.addEventListener('lostpointercapture', off);
}
$('horn').addEventListener('pointerdown', (e) => {
  e.preventDefault();
  honk();
});
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) $('horn').addEventListener(type, Sound.hornOff);

/* Butoanele de condus apar doar unde degetul e comanda principală.
   Un laptop cu touchscreen are mouse, deci rămâne pe taste. */
const touchScreen = matchMedia('(pointer: coarse)');
const markTouch = () => document.body.classList.toggle('touch', touchScreen.matches);
touchScreen.addEventListener('change', markTouch);
markTouch();

/* ---------- tastatura ---------- */
const LOAD_ACTIONS = {
  Space: () => drop(),
  ArrowDown: () => drop(),
  KeyR: () => rotate(),
  ArrowUp: () => rotate(),
  Enter: () => go(),
};
const keyHint = (code) => document.querySelector(`#keys kbd[data-codes~="${code}"]`);
/* Condusul merge după locul tastei. Comenzile cu literă merg după ce scrie pe tastă: pe o tastatură franceză M e în alt loc */
const LETTERS = ['KeyM', 'KeyP', 'KeyT', 'KeyR', 'KeyH', 'KeyE', 'KeyB', 'KeyI'];
function keyOf(e) {
  const typed = 'Key' + (e.key || '').toUpperCase();
  return !(e.code in DRIVE_KEYS) && LETTERS.includes(typed) ? typed : e.code;
}
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  /* cât rulează o reclamă, nicio tastă nu ajunge în joc */
  if (!$('adbox').hidden) return e.preventDefault();
  /* săgețile și SPACE nu derulează pagina în care stă jocul */
  if (['ArrowUp', 'ArrowDown', 'Space'].includes(e.code) && (e.target === document.body || e.target === cv)) e.preventDefault();
  const code = keyOf(e);
  /* cât scrii numele, literele nu sunt comenzi */
  if (!$('who').hidden) return void (code === 'Escape' && closeName());
  if (code === 'KeyM' && !e.repeat) toggleSound();
  if (code === 'Escape' && !$('langBox').hidden) return closeLangs();
  if (code === 'Escape') $('wipe').hidden = true;
  if (!$('board').hidden) return void (code === 'Escape' && closeBoard());
  if (!$('manual').hidden) {
    if (code.startsWith('Arrow')) e.preventDefault();
    return manualKey(code);
  }
  if (!$('shop').hidden) return;
  /* cât se arată mașina nouă, tastele merg la butonul ei */
  if (!$('meet').hidden) return;
  if (code === 'KeyT' && !e.repeat && mode !== 'menu') return openLevel(lv);
  if (code === 'KeyP' && !e.repeat) return setPause(!paused);
  if (mode === 'menu') {
    /* pe un buton, ENTER îl apasă pe el, nu pornește nivelul */
    const on = document.activeElement,
      free = !on || on === document.body || (on.closest('#levels') && code.startsWith('Arrow'));
    if ($('wipe').hidden && $('soundBox').hidden && $('langBox').hidden && free && !e.repeat && mapKey(code)) e.preventDefault();
    return;
  }
  if (paused || (mode !== 'load' && mode !== 'drive')) return;

  /* săgețile, SPACE și ENTER nu mișcă pagina și nu apasă din greșeală un buton */
  if (
    code in DRIVE_KEYS ||
    (mode === 'load' && code in LOAD_ACTIONS) ||
    code.startsWith('Arrow') ||
    code === 'Enter'
  ) {
    e.preventDefault();
    if (document.activeElement) document.activeElement.blur();
  }
  const hint = keyHint(code);
  if (hint) hint.classList.add('on');
  if (code in DRIVE_KEYS) {
    heldKeys.add(code);
    readControls();
  }
  if (e.repeat) return;
  if (code === 'Space' && mode === 'drive') yardPress();
  if (code === 'KeyH') honk();
  if (mode === 'load' && code in LOAD_ACTIONS) LOAD_ACTIONS[code]();
});
addEventListener('keyup', (e) => {
  if (keyOf(e) === 'KeyH') Sound.hornOff();
  heldKeys.delete(e.code);
  readControls();
  const hint = keyHint(keyOf(e));
  if (hint) hint.classList.remove('on');
});

/* când pleci din fereastră, tastele se eliberează și jocul intră în pauză */
function goAway() {
  releaseAll();
  if (paused) return;
  setPause(true);
  awayPause = paused;
}
addEventListener('blur', goAway);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) goAway();
});
/* rotița nu derulează pagina în care stă jocul, doar ferestrele care au ce derula */
addEventListener(
  'wheel',
  (e) => {
    for (let q = e.target; q && q !== document.body; q = q.parentElement) {
      const more = e.deltaY < 0 ? q.scrollTop > 0 : q.scrollTop + q.clientHeight < q.scrollHeight - 1;
      if (more && /auto|scroll/.test(getComputedStyle(q).overflowY)) return;
    }
    e.preventDefault();
  },
  { passive: false },
);
