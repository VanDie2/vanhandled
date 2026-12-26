/*
  save.js: salvarea progresului, în browser sau, în Full Launch, în contul CrazyGames (vezi Platform.read în platform.js).
  Cheia e aceeași ca în prototip, ca să nu se piardă progresul.
*/
const KEY = 'duba-v1';
/* Versiunea salvării. Una mai veche se completează cu ce lipsește, nu se șterge.
   Versiunea 2 (etapa 3) a adăugat „sound”.
   Versiunea 3 (etapa 4): vechile niveluri 4-12 au devenit 7-15, deci stelele lor se mută cu 3 locuri.
   Versiunea 5 (etapa 5) a adăugat „calm” (mișcare redusă), scos în versiunea 25: jocul urmează setarea sistemului.
   Versiunea 6 (etapa 6) a adăugat „lang”: limba aleasă (null = încă nealeasă, vezi lang.js).
   Versiunea 7 (etapa 7): lumea 2 e nouă, deci vechile niveluri 7-15 s-au mutat (vezi MOVED_7).
   Versiunea 8 (lumea 3): vechile niveluri 15-18 au devenit 19-22.
   Versiunea 9 (lumea 4): vechile niveluri 21 și 22 au devenit 25 și 26.
   Versiunea 10 (lumea 5): Pianul a trecut de la 26 la 30. Tura de noapte rămâne la 25.
   Versiunea 11 (Endless Shift) a adăugat „endless”: recordul, în metri.
   Versiunea 12 (etapa 9): îmbunătățirile au 5 trepte în loc de 3 (UP_12) și sunt 6; camioane și personalizări.
     Stelele strânse până atunci primesc și ele banii pentru stele noi.
   Versiunea 13 (jocul mai greu): zonele au altă ordine (MOVED_13), fiecare zonă are mașina ei (nu se mai alege) și alte culori.
     Culorile cumpărate se dau înapoi în bani. „opened”: nivelurile deschise după regula veche rămân deschise.
     „zones”: ce zone a văzut deja jucătorul. „gift”: când a deschis ultima oară cufărul din garaj.
   Versiunea 14 (starea mărfii): jante, ținutele șoferului și seria perfectă („streak”) și comanda zilei („job”).
   Versiunea 15 (cursa infinită pe puncte): numele șoferului, punctele și cele mai bune curse; claxoanele cumpărate se dau înapoi în bani.
   Versiunea 16 (rangurile): „total” = punctele adunate din toate cursele infinite; din ele iese rangul. Premiile luate după regula veche rămân.
   Versiunea 4 a adăugat „seen”: ce instrucțiuni a văzut deja jucătorul. */
const SAVE_VERSION = 16;
/* unde a ajuns fiecare nivel vechi, numărat de la 0. Dealul bunicii, Baloanele și Săritura au acum varianta nouă */
const MOVED_7 = { 6: 6, 7: 9, 8: 12, 9: 13, 10: 14, 11: 15, 12: 10, 13: 16, 14: 17 };
/* a câta treaptă de acum e la fel de bună ca treapta veche 0, 1, 2 sau 3 */
const UP_12 = [0, 2, 3, 5];
/* Orașul rămâne, Noaptea trece a doua, iar restul se mută cu o zonă mai încolo */
const MOVED_13 = (i) => (i < 6 ? i : i >= 24 ? i - 18 : i + 6);
/* cât au costat culorile vechi, ca să fie date înapoi */
const REFUND_15 = { beep: 250, duck: 600 };
const REFUND_13 = { blue: 60, green: 60, orange: 90, purple: 120, pink: 150, white: 150, black: 250 };
/* rangurile până la versiunea 16: de la câte puncte într-o singură cursă și ce premiu aveau */
const RANKS_15 = [[1000, 'stripe_bolt'], [3000, 'color_chrome'], [6000, 'toy_cup'], [9000, 'rims_star'], [12000, 'color_diamond']];
function migrate(s) {
  if ((s.version || 1) < 3 && s.stars) {
    const moved = {};
    for (const [i, n] of Object.entries(s.stars)) moved[+i < 3 ? i : +i + 3] = n;
    s.stars = moved;
  }
  if ((s.version || 1) < 7 && s.stars) {
    const moved = {};
    for (const [i, n] of Object.entries(s.stars)) moved[MOVED_7[i] ?? i] = n;
    s.stars = moved;
  }
  if ((s.version || 1) < 8 && s.stars) {
    const moved = {};
    for (const [i, n] of Object.entries(s.stars)) moved[+i < 14 ? i : +i + 4] = n;
    s.stars = moved;
  }
  if ((s.version || 1) < 9 && s.stars) {
    const moved = {};
    for (const [i, n] of Object.entries(s.stars)) moved[+i < 20 ? i : +i + 4] = n;
    s.stars = moved;
  }
  if ((s.version || 1) < 10 && s.stars && 25 in s.stars) {
    s.stars[29] = s.stars[25];
    delete s.stars[25];
  }
  if ((s.version || 1) < 12) {
    for (const k in s.up) s.up[k] = UP_12[s.up[k]] ?? 0;
    s.money = (s.money || 0) + 50 * Object.values(s.stars || {}).reduce((sum, n) => sum + n, 0);
  }
  if ((s.version || 1) < 13) {
    const old = s.stars || {},
      stars = {},
      opened = {};
    for (let i = 0; i < 30; i++) {
      const to = MOVED_13(i);
      if (old[i]) stars[to] = old[i];
      if (old[i] || old[i - 1]) opened[to] = 1;
    }
    /* și nivelul care vine acum după unul terminat */
    for (const i in stars) if (+i < 29) opened[+i + 1] = 1;
    s.stars = stars;
    s.opened = opened;
    for (const [id, cost] of Object.entries(REFUND_13)) {
      if (s.own?.['color_' + id]) s.money = (s.money || 0) + cost;
      delete s.own?.['color_' + id];
    }
    if (s.look && !CONFIG.style.color[s.look.color]) s.look.color = 'cherry';
    delete s.truck;
  }
  if ((s.version || 1) < 15) {
    for (const [id, cost] of Object.entries(REFUND_15)) if (s.own?.['horn_' + id]) s.money = (s.money || 0) + cost;
    for (const id in s.own) if (id.startsWith('horn_')) delete s.own[id];
    if (s.look) delete s.look.horn;
    /* recordul vechi era în metri; un metru e un punct */
    if (s.endless) s.endless.score = s.endless.best || 0;
  }
  if ((s.version || 1) < 16 && s.endless) {
    const e = s.endless;
    /* se adună cursele ținute minte: cele mai bune 10 */
    e.total = Math.max(e.score || 0, (e.runs || []).reduce((sum, q) => sum + (q.s || 0), 0));
    for (const [at, id] of RANKS_15) if ((e.score || 0) >= at) (s.own ||= {})[id] = 1;
  }
  return s;
}
/* salvarea unui joc nou */
const freshSave = () => ({
  version: SAVE_VERSION,
  money: 0,
  stars: {},
  opened: {},
  up: { wall: 0, susp: 0, eng: 0, brk: 0, mat: 0, crane: 0 },
  own: {}, // personalizările cumpărate
  look: { color: 'cherry', stripe: 'band', toy: 'none', rims: 'steel', driver: 'road' }, // cele puse acum pe mașină
  name: null, // numele șoferului, cerut la prima intrare
  id: null, // cine e pe clasamentul comun: un număr la întâmplare
  key: null, // parola lui de acolo, făcută tot la întâmplare; nu se arată nimănui
  endless: { best: 0, score: 0, total: 0, runs: [], unsent: null }, // best = metri, score = cele mai multe puncte într-o cursă, total = punctele din toate cursele, unsent = recordul care n-a ajuns încă pe clasamentul comun
  zones: {},
  gift: 0,
  streak: 0, // câte curse de 3 stele la rând
  job: { day: 0, lv: -1, done: 0 }, // comanda zilei
  seen: {},
  lang: null, // limba aleasă de jucător: en, zh, ru, es, ro
  mute: false, // M: tot sunetul oprit
  sound: { ...CONFIG.sound.start },
});
/* progresul salvat, adus la versiunea de acum; dacă nu e nimic, un joc nou */
function readSave() {
  const save = freshSave();
  try {
    const s = JSON.parse(Platform.read(KEY));
    if (!s) return save;
    migrate(s);
    return { ...save, ...s, version: SAVE_VERSION, up: { ...save.up, ...s.up }, own: { ...s.own }, opened: { ...s.opened }, zones: { ...s.zones }, look: { ...save.look, ...s.look }, endless: { ...save.endless, ...s.endless }, seen: { ...s.seen }, job: { ...save.job, ...s.job }, sound: { ...save.sound, ...s.sound } };
  } catch (e) {
    return save;
  }
}
let save = readSave();
/* index.html?all = totul e deschis, ca să poți încerca orice nivel. Nu se salvează nimic (vezi tools/try.html).
   Merge doar în proiect, nu și în versiunile pentru CrazyGames */
const TRY_ALL = ADS_MODE === 'test' && /[?&]all\b/.test(location.search);
if (TRY_ALL) {
  save = { ...freshSave(), lang: save.lang, sound: save.sound, name: 'Test', money: 20000 };
  for (let i = 0; i < 30; i++) save.opened[i] = 1;
}
/* de la capăt: rămân doar limba, sunetul și numele șoferului */
function newGame() {
  save = { ...freshSave(), lang: save.lang, sound: save.sound, mute: save.mute, name: save.name, id: save.id, key: save.key };
  store();
}
function store() {
  if (TRY_ALL) return;
  Platform.write(KEY, JSON.stringify(save));
}
