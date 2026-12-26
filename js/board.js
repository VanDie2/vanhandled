/*
  board.js: numele șoferului și clasamentul cursei infinite.
  - numele se cere o dată, la prima intrare; se ține minte în browser, cu progresul, și se poate schimba oricând;
  - clasamentul are două părți: cursele tale (mereu) și clasamentul comun, văzut de toată lumea.
  Clasamentul comun merge după ce pui adresa lui în config.js, la board.url. Pașii sunt în CLASAMENT.md.
  Pe internet pleacă doar numele scris aici, punctele, metrii și un număr la întâmplare, nimic altceva.
*/
const BOARD = CONFIG.board;
const boardOnline = () => !!BOARD.url && !TRY_ALL;

/* ---------- numele ---------- */
/* litere, cifre și câteva semne; fără spații în plus */
const cleanName = (text) =>
  [...String(text).replace(/[^\p{L}\p{M}\p{N} ._'-]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, BOARD.nameMost).join('').trim();
/* cuvinte care n-au ce căuta pe un clasament văzut de toți. Prinde doar ce e evident; restul se șterge de mână din baza de date */
const RUDE = ['fuck', 'shit', 'cunt', 'bitch', 'nigg', 'fagg', 'whore', 'penis', 'hitler', 'nazi', 'pula', 'pizd', 'muie', 'futu', 'puta', 'mierda', 'cabron', 'хуй', 'хуе', 'пизд', 'ебат', 'бляд', '操你', '傻逼'];
const isRude = (name) => {
  const plain = name.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[ ._'-]/g, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's');
  return RUDE.some((w) => plain.includes(w.normalize('NFD').replace(/\p{M}/gu, '')));
};
const randomName = () => tr('whoAny') + ' ' + (100 + Math.floor(Math.random() * 900));
/* un șir la întâmplare: cine ești pe clasamentul comun și parola cu care doar tu îți schimbi rândul */
function randomKey(length) {
  const signs = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  return [...crypto.getRandomValues(new Uint8Array(length))].map((n) => signs[n % signs.length]).join('');
}
function setName(text) {
  const name = cleanName(text),
    changed = name !== save.name;
  if (isRude(name)) return false;
  save.name = name || save.name || randomName();
  save.id ||= randomKey(20);
  save.key ||= randomKey(24);
  /* numele nou ajunge și pe clasamentul comun */
  if (changed && save.endless.sent) save.endless.unsent = save.endless.sent;
  store();
  drawName();
  sendScore();
  return true;
}
const HELMET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 14a9 9 0 0 1 18 0v4H12l-2-3H3z" fill="currentColor"/><path d="M12.5 9.5H20l.9 4h-7.4z" fill="#14151b"/></svg>';
function drawName() {
  document.querySelectorAll('.whoBtn').forEach((b) => {
    /* în Full Launch: numele și poza din contul CrazyGames, care nu se schimbă de aici. Oaspeții nu au buton */
    const user = Platform.state.user;
    b.hidden = !save.name || (FULL && !user);
    b.disabled = FULL;
    b.innerHTML = HELMET + '<span></span>';
    b.lastChild.textContent = save.name || '';
    if (FULL && user?.profilePictureUrl) {
      const face = new Image();
      face.alt = '';
      face.src = user.profilePictureUrl;
      b.firstChild.replaceWith(face);
    }
  });
}
/* fereastra cu numele. Se poate trece peste ea cu ENTER: atunci primești un nume cu număr */
let nameOpener = null;
function askName() {
  if (FULL) return;
  nameOpener = document.activeElement;
  $('whoText').textContent = tr(boardOnline() ? 'whoPublic' : 'whoText');
  $('whoText').classList.remove('bad');
  $('whoName').maxLength = BOARD.nameMost;
  $('whoName').value = save.name || '';
  $('whoName').placeholder = tr('whoAny');
  $('who').hidden = false;
  $('whoName').focus({ preventScroll: true });
}
function closeName() {
  if (!save.name) setName('');
  $('who').hidden = true;
  if (!$('board').hidden) drawBoard();
  if (nameOpener && nameOpener !== document.body) nameOpener.focus({ preventScroll: true });
  else document.activeElement.blur();
}
$('whoForm').onsubmit = (e) => {
  e.preventDefault();
  const first = !save.name;
  if (!setName($('whoName').value)) {
    $('whoText').textContent = tr('whoRude');
    return $('whoText').classList.add('bad');
  }
  closeName();
  if (first) toast(tr('whoHello', { name: save.name }), 2.6);
};
document.querySelectorAll('.whoBtn').forEach((b) => (b.onclick = askName));
/* la pornire: cine a mai fost e salutat, cine nu, își scrie numele */
function hello() {
  if (FULL) {
    /* numele din cont se ia din nou la fiecare pornire, pentru că se poate schimba */
    const account = Platform.state.user?.username;
    if (!save.name || !save.id) setName('');
    if (account && account !== save.name) {
      save.name = account;
      store();
    }
    drawName();
    return void sendScore();
  }
  if (!save.name) return askName();
  drawName();
  if (starCount() && !TRY_ALL) toast(tr('whoBack', { name: save.name }), 2.6);
  sendScore();
}

/* ---------- cursele tale ---------- */
/* pune cursa în listă; întoarce al câtelea loc a luat (1 = cea mai bună) sau 0 */
function keepRun(run) {
  /* aceeași cursă (d = când a început) se înlocuiește, nu se adaugă încă o dată */
  const old = save.endless.runs.find((q) => q.d === run.d);
  if (old && old.s > run.s) run = old;
  const list = [...save.endless.runs.filter((q) => q.d !== run.d), run].sort((a, b) => b.s - a.s).slice(0, BOARD.keep);
  save.endless.runs = list;
  if (run.s >= save.endless.score) {
    save.endless.score = run.s;
    save.endless.unsent = { s: run.s, m: run.m };
  }
  store();
  sendScore();
  return list.indexOf(run) + 1;
}

/* ---------- clasamentul comun (Firebase Realtime Database, prin internet) ---------- */
async function ask(path, options = {}) {
  const stop = new AbortController(),
    timer = setTimeout(() => stop.abort(), BOARD.wait * 1000);
  try {
    const r = await fetch(BOARD.url.replace(/\/+$/, '') + path, { ...options, signal: stop.signal });
    if (!r.ok) throw new Error('clasament: ' + r.status);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}
/* trimite recordul care n-a ajuns încă. Fără internet rămâne pe data viitoare */
let sending = false;
async function sendScore() {
  const run = save.endless.unsent;
  if (!boardOnline() || !run || !save.id || sending) return false;
  sending = true;
  const now = { '.sv': 'timestamp' };
  try {
    await ask('/.json?print=silent', { method: 'PATCH', body: JSON.stringify({ ['keys/' + save.id]: { k: save.key, t: now }, ['scores/' + save.id]: { n: save.name, s: run.s, m: run.m, t: now } }) }).catch((e) => {
      /* print=silent răspunde fără text, deci fără JSON: e în regulă */
      if (!(e instanceof SyntaxError)) throw e;
    });
    save.endless.sent = run;
    if (save.endless.unsent === run) save.endless.unsent = null;
    store();
    return true;
  } catch (e) {
    return false;
  } finally {
    sending = false;
  }
}
/* primii din clasament, de la cel mai bun */
async function loadBoard() {
  const all = await ask(`/scores.json?orderBy=${encodeURIComponent('"s"')}&limitToLast=${BOARD.top}`);
  return Object.entries(all || {})
    .filter(([, q]) => q && q.s > 0)
    .map(([id, q]) => ({ me: id === save.id, n: cleanName(q.n) || '?', s: Math.round(+q.s), m: Math.round(+q.m) || 0 }))
    .map((q) => (isRude(q.n) ? { ...q, n: '***' } : q))
    .sort((a, b) => b.s - a.s);
}
/* cine e în clasament acum, ca ținta din cursă să fie un șofer adevărat */
async function meetRivals() {
  if (!boardOnline()) return;
  try {
    rivals = await loadBoard();
  } catch (e) {}
}

/* ---------- fereastra ---------- */
let boardTab = 'all',
  boardAsk = 0;
function openBoard() {
  boardTab = boardOnline() ? 'all' : 'mine';
  $('board').hidden = false;
  drawBoard();
  $(endlessOpen() ? 'boardGo' : 'boardx').focus({ preventScroll: true });
}
function closeBoard() {
  boardAsk++;
  $('board').hidden = true;
}
/* ce mai lipsește până la cursa infinită */
function lockRows() {
  const done = runCount(),
    stars = starCount(),
    ups = Object.values(save.up).reduce((a, b) => a + b, 0),
    row = (ok, text, value) => `<li class="${ok ? 'ok' : 'no'}"><span><i>${ok ? '✓' : '✗'}</i>${text}</span><span>${value}</span></li>`;
  return `<p>${tr('boardLocked')}</p><ul>${row(done >= LV.length, tr('boardLevels'), `${done}/${LV.length}`)}${row(stars >= TOUR.stars, tr('boardStars'), `${stars}/${TOUR.stars}`)}<li class="mid"><span><i>•</i>${tr('boardUps')}</span><span>${ups}/${Object.keys(save.up).length * (CONFIG.upgradeGain.length - 1)}</span></li></ul>`;
}
function boardRows(list) {
  const box = $('boardList');
  box.innerHTML = list.map((q, i) => `<div class="${q.me ? 'me' : ''}"><b>${i + 1}</b>${q.me && rankOf(save.endless.total) ? medal(rankOf(save.endless.total)) : '<i></i>'}<span></span><small>${tr('meters', { n: q.m })}</small><strong>${tr('points', { n: q.s })}</strong></div>`).join('');
  /* numele se scriu ca text, nu ca HTML: vin de la alți oameni */
  list.forEach((q, i) => (box.children[i].children[2].textContent = q.n));
  box.querySelector('.me')?.scrollIntoView({ block: 'nearest' });
}
/* scara rangurilor: ce ai atins, ce urmează și cu ce premiu */
function rankLadder() {
  const total = save.endless.total,
    now = rankOf(total),
    next = TOUR.ranks[now];
  return `<div class="steps">${TOUR.ranks.map((q, i) => `<span class="${i < now ? 'on' : ''}">${medal(i + 1)}<b>${rankName(i + 1)}</b><small>${big(q.at)}</small></span>`).join('')}</div><p><b>${tr('rankTotal')}: ${tr('points', { n: big(total) })}.</b> ${next ? tr('rankGoal', { rank: rankName(now + 1), n: big(next.at - total), prize: rankPrize(now + 1) }) : tr('rankTop')}</p>`;
}
const boardNote = (text) => ($('boardList').innerHTML = `<p>${tr(text)}</p>`);
async function drawBoard() {
  const open = endlessOpen(),
    turn = ++boardAsk;
  $('boardLock').hidden = open;
  $('boardLock').innerHTML = open ? '' : lockRows();
  $('boardGo').hidden = !open;
  $('boardRanks').hidden = !open;
  $('boardRanks').innerHTML = rankLadder();
  $('boardTabs').hidden = !boardOnline();
  $('boardTabs').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === boardTab));
  if (boardTab === 'mine') {
    const date = (d) => new Date(d).toLocaleDateString(LANGS[lang].code, { day: 'numeric', month: 'short', year: 'numeric' });
    return save.endless.runs.length ? boardRows(save.endless.runs.map((q) => ({ ...q, n: date(q.d) }))) : boardNote('boardNone');
  }
  boardNote('boardWait');
  try {
    await sendScore();
    const list = await loadBoard();
    if (turn !== boardAsk) return; // între timp s-a închis sau s-a ales altceva
    list.length ? boardRows(list) : boardNote('boardEmpty');
  } catch (e) {
    if (turn === boardAsk) boardNote('boardFail');
  }
}
$('boardTabs').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  boardTab = b.dataset.tab;
  drawBoard();
};
$('toBoard').onclick = $('endBoard').onclick = openBoard;
$('boardx').onclick = closeBoard;
$('boardGo').onclick = () => {
  closeBoard();
  openLevel(ENDLESS);
};
