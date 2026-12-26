/*
  main.js: pornirea și bucla jocului.
  Fizica merge în pași ficși (vezi config.js), oricât de rapid ar fi monitorul.
*/
let last = 0;
function frame(t) {
  /* cadrul următor se cere primul: dacă ceva se strică la un desen, jocul merge mai departe, nu rămâne înghețat */
  requestAnimationFrame(frame);
  const d = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  if (!paused) acc += d * timeRate(d);
  let n = 0;
  while (acc >= DT && n++ < 8) {
    step();
    acc -= DT;
  }
  if (n > 8) acc = 0;
  watchSpeed(d);
  soundFrame(d);
  stormFrame(d);
  draw();
  Platform.follow();
}
function begin() {
  menu();
  /* un jucător nou poate intra direct în nivelul 1. În Full Launch e obligatoriu; altfel hotărăște firstRun din config.js */
  const direct = (FULL || CONFIG.firstRun === 'drive') && !TRY_ALL && !Object.keys(save.stars).length;
  if (FULL || !direct) hello();
  if (direct) openLevel(0);
  started = true;
  requestAnimationFrame(frame);
}
if (!FULL) begin();
else
  Platform.start().then(() => {
    /* progresul din contul CrazyGames, apoi tot ce ține de el */
    save = readSave();
    checkLook();
    setLang(firstLang());
    dressPage();
    drawSound();
    document.body.classList.remove('wait');
    Platform.ready();
    begin();
  });
