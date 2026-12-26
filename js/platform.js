/*
  platform.js: legătura cu CrazyGames: reclame, salvare, nume, sunet, limbă.

  ADS_MODE e singurul comutator:
    'off'         Basic Launch: nicio reclamă, butoanele de reclamă nu se văd deloc, jocul nu cere nimic de pe internet
    'test'        pe calculatorul tău: reclama e simulată (3 secunde)
    'crazygames'  Full Launch: SDK-ul CrazyGames, cu reclame adevărate. Doar dacă jocul e ales pentru Full Launch.
                  Are nevoie și de scriptul SDK în index.html; îl pune singur tools/make-zips.js

  Reclamele cu recompensă sunt mereu la alegere și niciodată în timpul condusului.
  Dacă SDK-ul lipsește sau nu răspunde, jocul merge la fel, fără reclame și cu salvarea din browser.
*/
const ADS_MODE = 'off';
const FULL = ADS_MODE === 'crazygames';
const ADS = CONFIG.ads;
/* până răspunde SDK-ul, ecranul arată doar o rotiță */
if (FULL) document.body.classList.add('wait');

const Platform = (() => {
  let sdk = null, // SDK-ul, după ce a pornit cu bine
    cloud = false, // salvarea merge prin CrazyGames
    playing = false; // ce i-am spus ultima dată: se joacă sau nu
  const state = {
    user: null, // contul CrazyGames: { username, profilePictureUrl } sau null pentru oaspeți
    locale: '',
    mutedBySite: false, // sunetul oprit din pagina CrazyGames
    adPlays: false, // cât rulează o reclamă, jocul tace
    blocked: false, // jucătorul are un blocator de reclame
    noAds: false, // CrazyGames nu dă reclame acum
    leaving: false, // pagina se reîncarcă: nu mai salvăm nimic
  };
  const safe = (work, other) => {
    try {
      return sdk ? work(sdk) : other;
    } catch (e) {
      console.warn('CrazyGames SDK:', e?.message || e);
      return other;
    }
  };
  /* așteaptă un răspuns, dar nu la nesfârșit */
  const within = (promise, seconds, other) => Promise.race([promise, new Promise((ok) => setTimeout(ok, seconds * 1000, other))]);

  /* se cheamă o singură dată, înainte să pornească jocul */
  async function start() {
    const SDK = window.CrazyGames?.SDK;
    if (!SDK) return;
    try {
      if ((await within(SDK.init().then(() => 'gata'), CONFIG.platform.wait, 'nu')) !== 'gata') return;
      if (!['crazygames', 'local'].includes(SDK.environment)) return;
    } catch (e) {
      return;
    }
    sdk = SDK;
    safe((q) => q.game.loadingStart());
    state.locale = safe((q) => q.user.systemInfo.locale) || '';
    const heard = (s) => {
      state.mutedBySite = !!s?.muteAudio;
      Sound.volumes();
      drawSound();
    };
    safe((q) => {
      heard(q.game.settings);
      q.game.addSettingsChangeListener(heard);
    });
    try {
      if (sdk.user.isUserAccountAvailable) state.user = (await within(sdk.user.getUser(), 3, null)) || null;
    } catch (e) {}
    /* s-a conectat în timpul jocului: contul poate avea alt progres, deci jocul se ia de la capăt cu el */
    safe((q) =>
      q.user.addAuthListener((user) => {
        if (!user || user.username === state.user?.username) return;
        state.leaving = true;
        location.reload();
      }),
    );
    cloud = safe((q) => (q.data.getItem(KEY), true), false);
    safe((q) => Promise.resolve(q.ad.hasAdblock()).then((yes) => (state.blocked = !!yes), () => {}));
  }
  const ready = () => safe((q) => q.game.loadingStop());

  /* ---------- salvarea ---------- */
  const local = {
    get: (key) => {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set: (key, text) => {
      try {
        localStorage.setItem(key, text);
      } catch (e) {}
    },
  };
  function read(key) {
    if (!cloud) return local.get(key);
    let text = safe((q) => q.data.getItem(key), null);
    /* progresul din Basic Launch se mută o singură dată, și doar dacă în cont nu e nimic */
    if (!text && !local.get(key + '-moved')) {
      text = local.get(key);
      if (text) safe((q) => q.data.setItem(key, text));
    }
    local.set(key + '-moved', '1');
    return text || null;
  }
  function write(key, text) {
    if (state.leaving) return;
    if (!cloud) return local.set(key, text);
    safe((q) => q.data.setItem(key, text));
  }

  /* ---------- ce face jucătorul ---------- */
  /* se cheamă la fiecare cadru; CrazyGames află doar când se schimbă ceva.
     Dacă jucătorul doar a plecat din fereastră, nu spunem că s-a oprit: asta vede singur CrazyGames */
  function follow() {
    const now = (mode === 'load' || mode === 'drive') && (!paused || awayPause) && $('meet').hidden;
    if (!sdk || now === playing) return;
    playing = now;
    safe((q) => (now ? q.game.gameplayStart() : q.game.gameplayStop()));
  }
  /* doar la reușitele mari: o zonă terminată, un rang nou */
  const happy = () => safe((q) => q.game.happytime());

  /* ---------- reclamele ---------- */
  const adsReady = () => !!sdk && !state.noAds;
  const silent = () => state.mutedBySite || state.adPlays;
  function quiet(on) {
    state.adPlays = on;
    Sound.volumes();
  }
  /* o reclamă adevărată. type = 'rewarded' sau 'midgame'. after(a mers, codul greșelii) se cheamă o singură dată */
  function showAd(type, after) {
    let over = false,
      timer = 0;
    const end = (ok, code) => {
      clearTimeout(timer);
      quiet(false);
      if (code === 'adblock') state.blocked = true;
      if (code === 'adsDisabled') state.noAds = true;
      if (over) return;
      over = true;
      after(ok, code);
    };
    /* dacă reclama nu mai vine, jocul nu rămâne blocat */
    timer = setTimeout(() => end(false, 'other'), CONFIG.platform.adWait * 1000);
    try {
      sdk.ad.requestAd(type, {
        adStarted: () => {
          clearTimeout(timer);
          quiet(true);
        },
        adFinished: () => end(true),
        adError: (e) => end(false, e?.code || 'other'),
      });
    } catch (e) {
      end(false, 'other');
    }
  }
  return { state, start, ready, read, write, follow, happy, adsReady, silent, showAd };
})();

const adsOn = () => ADS_MODE === 'test' || (FULL && Platform.adsReady());

/* ecranul de reclamă: cât e deschis, nicio tastă și niciun buton nu mai merg */
let adBusy = false,
  adFocus = null;
function adScreen(on) {
  adBusy = on;
  if (on) {
    adFocus = document.activeElement;
    adFocus?.blur?.();
  }
  $('adbox').classList.toggle('real', FULL);
  $('adbox').hidden = !on;
  if (!on && adFocus?.isConnected && !adFocus.closest('[hidden]')) adFocus.focus({ preventScroll: true });
}
/* o reclamă cu recompensă: done() dă recompensa, doar după ce reclama s-a terminat. button = butonul apăsat */
let ad = (done, button) => {
  if (adBusy) return;
  adScreen(true);
  if (FULL)
    return Platform.showAd('rewarded', (ok) => {
      adScreen(false);
      if (!ok) return adFailed(button);
      done();
      Sound.play('coins');
    });
  /* simularea */
  let n = ADS.seconds;
  $('adn').textContent = n;
  const t = setInterval(() => {
    n--;
    $('adn').textContent = n;
    if (n > 0) return;
    clearInterval(t);
    adScreen(false);
    done();
    Sound.play('coins');
  }, 1000);
};
/* textul unui buton de reclamă. Cu un blocator de reclame butonul nu se poate apăsa și spune de ce */
function adButton(b, text) {
  b.disabled = FULL && Platform.state.blocked;
  b.textContent = b.disabled ? tr('adBlocked') : text;
}
/* n-a venit nicio reclamă: fără recompensă, dar spunem de ce, chiar pe buton */
function adFailed(b) {
  if (!b) return;
  const text = b.textContent;
  b.disabled = true;
  b.textContent = tr(Platform.state.blocked ? 'adBlocked' : 'adFail');
  if (Platform.state.blocked) return;
  setTimeout(() => {
    if (b.textContent !== tr('adFail')) return;
    b.textContent = text;
    b.disabled = false;
    if (!adsOn()) b.hidden = true;
  }, 5000);
}
/* reclama dintre curse (doar Full Launch): numai pe ecranul de rezultat, după primele niveluri
   și numai când acolo nu e oferită o reclamă cu recompensă. Cât de des, hotărăște CrazyGames: cel mult una la 3 minute */
function adBreak() {
  if (!FULL || !adsOn() || Platform.state.blocked || runCount() < ADS.betweenFrom) return;
  const shown = res,
    free = () => mode === 'end' && res === shown && !adBusy && $('ad2').hidden && $('adFix').hidden && $('shop').hidden && $('board').hidden;
  if (!free()) return;
  setTimeout(() => {
    if (!free()) return;
    adScreen(true);
    Platform.showAd('midgame', () => adScreen(false));
  }, ADS.betweenAfter * 1000);
}
