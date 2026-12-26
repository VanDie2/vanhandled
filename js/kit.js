/*
  kit.js: motive să mai joci o cursă și sfatul de la încărcare:
  1. sfatul: ce îmbunătățiri ajută la nivelul ales. Doar arată, nu cumpără nimic; se cumpără în garaj;
  2. seria perfectă: fiecare cursă de 3 stele la rând plătește mai mult;
  3. comanda zilei: un nivel deja trecut, cu plată mare dacă îl faci de 3 stele. Alta în fiecare zi.
  Cifrele sunt în config.js, la rewards.streak și job.
*/

/* ---------- sfatul ----------
   L.helps = îmbunătățirile care ajută cel mai mult aici, măsurate cu robotul (tabelul HELPS din levels.js) */
function drawAdvice() {
  const box = $('advice'),
    list = L.helps || [];
  box.hidden = mode !== 'load' || !list.length;
  if (box.hidden) return;
  box.innerHTML =
    `<small>${tr('adviceTitle')}</small>` +
    list.map((k) => `<p class="${lvl(k) < 5 ? '' : 'full'}"><b>${tr('up_' + k)}</b><span aria-label="${lvl(k)}/5">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= lvl(k) ? 'on' : ''}"></i>`).join('')}</span></p>`).join('') +
    `<small>${tr('adviceWhere')}</small>`;
}

/* ---------- seria perfectă ---------- */
/* cu cât se plătește în plus acum, după câte curse de 3 stele la rând ai făcut: 0.1 = 10% */
const streakPay = (n) => Math.min(CONFIG.rewards.streak.most, Math.max(0, n - 1) * CONFIG.rewards.streak.step);

/* ---------- comanda zilei ---------- */
const today = () => Math.floor((Date.now() / 1000 - new Date().getTimezoneOffset() * 60) / 86400);
function jobNow() {
  if (save.job.day !== today()) {
    /* un nivel deja trecut, nu primul; altul decât ieri, dacă se poate */
    const list = LV.map((_, i) => i).filter((i) => i > 0 && (save.stars[i] || 0) >= CONFIG.rewards.passStars && i !== save.job.lv);
    if (!list.length) return null;
    save.job = { day: today(), lv: list[(today() * 7) % list.length], done: 0 };
    store();
  }
  return save.job.done ? null : save.job;
}
const jobPay = () => Math.round((CONFIG.job.pay + CONFIG.job.grow * runCount()) / 5) * 5;
function drawJob() {
  const job = jobNow();
  $('toJob').hidden = !job;
  if (job) $('toJob').innerHTML = `<b>★</b><span>${tr('jobTitle')}<small>${tr('jobInfo', { n: job.lv + 1, m: jobPay() })}</small></span>`;
}
$('toJob').onclick = () => {
  const job = jobNow();
  if (job && map.open === null) selectLevel(job.lv, true);
};
