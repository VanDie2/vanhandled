/*
  config.js: cifrele importante ale jocului, toate într-un singur loc.

  Cum schimbi ceva: modifici numărul, salvezi fișierul și reîncarci pagina (F5).
  Schimbă o singură cifră o dată, ca să vezi ce efect are.
  Zecimalele se scriu cu punct (0.4), nu cu virgulă.
*/
const CONFIG = {
  /* ---------- Camionul ---------- */
  truck: {
    maxSpeed: 560, // viteza maximă, fără upgrade la motor (mai mare = mai rapid)
    enginePower: 365, // cât de repede accelerează
    brakePower: 430, // cât de tare frânează pe drum normal
    brakeGrow: 0.3, // în câte secunde ajunge frâna upgradată la toată puterea
    brakePowerSlippery: 270, // cât de tare frânează pe zăpadă
    drag: 0.12, // cât de repede încetinește singur, fără gaz
    reverseShare: 0.3, // viteza maximă înapoi, ca parte din cea înainte (0.3 = 30%)
    switchPause: 0.15, // cât stă pe loc între înainte și înapoi, în secunde
    brakePowerReverse: 400, // cât de tare frânează când merge înapoi (prea mult = cade marfa pe spate)
    rollBackSpeed: 60, // cât de repede alunecă înapoi pe pantă, dacă nu ții gazul sau frâna
    gears: [0.2, 0.4, 0.6, 0.78], // la ce parte din viteza maximă intră treptele 2, 3, 4 și 5
    gearShiftTime: 0.14, // cât ține zvâcnirea la schimbarea treptei, în secunde
    slopePull: 0.32, // cât de mult îl trag dealurile (0 = deloc)
    wallHeight: 8, // înălțimea peretelui din spate, fără upgrade
    springStrength: 232, // cât de tari sunt arcurile (mai mare = gropile zguduie mai tare)
    springRoom: 22, // cât se strâng arcurile până lovesc fundul (mai mic = gropile mari zguduie mai tare)
    springDamping: 6.5, // cât de repede se oprește din legănat
  },

  /* ---------- Marfa ---------- */
  cargo: {
    grip: 0.09, // cât de bine se ține marfa pe podea (mai mic = alunecă)
    slipAt: 0.22, // de la ce pantă pornește marfa la vale, fără covor: 0.22 = vreo 12 grade
    slipGrip: 0.6, // cât o mai frânează podeaua atunci (0 = ca pe gheață, 1 = abia alunecă)
    gripSlippery: 0.035, // la fel, la nivelurile cu zăpadă
  },

  /* ---------- Starea mărfii (care.js): pornește de la 100% și scade ---------- */
  care: {
    rub: 0.0037, // cât pierde când se freacă de podea (mai mare = covorul ajută mai mult)
    rubFrom: 0.12, // de la ce viteză de alunecare contează
    rubMost: 0.8, // peste viteza asta frecarea nu mai strică în plus: marfa alunecă, nu se macină
    hitFrom: 1.5, // de la ce lovitură începe să piardă
    hit: 0.03, // cât pierde la o lovitură
    shockFrom: 2300, // de la ce forță în arcuri simte marfa gropile
    shock: 0.0007, // cât pierde atunci (mai mare = suspensia ajută mai mult)
    shockMost: 1200, // peste atât, o groapă nu mai strică în plus
    least: 0.05, // sub atât nu scade un obiect care nu se poate sparge
    fragile: 1.05, // de câte ori mai repede se strică ce e fragil
    worn: 0.6, // sub atât, obiectul se vede șifonat sau crăpat
    stars: [[0.45, 0.8], [0.72, 0.9]], // cât trebuie să rămână din marfă, în medie, pentru 2 și pentru 3 stele: la primul și la ultimul nivel
  },

  /* ---------- Legănatul caroseriei pe arcuri (care.js) ---------- */
  motion: {
    squat: 0.042, // cât se lasă pe spate la gaz și pe bot la frână
    pace: 9.5, // cât de repede se leagănă
    damping: 0.2, // cât de repede se liniștește, fără upgrade
    damper: 0.075, // și cu cât mai repede la fiecare treaptă de suspensie
    firmer: 0.1, // cu cât se leagănă mai puțin la fiecare treaptă
    lag: 0.32, // cât rămâne caroseria în urmă când drumul se înclină
    float: 0.16, // și când drumul urcă sau coboară brusc
    travel: 11, // cât pot merge arcurile, în pixeli
    most: 0.075, // cât se poate înclina cel mult
  },

  /* ---------- Peretele din spate, care se rabate când marfa împinge prea tare în el (tailgate.js) ---------- */
  gate: {
    hold: 0.26, // cât ține fără upgrade: 0.26 = o înclinare de vreo 15 grade (mai mic = marfa cade mai ușor)
    pull: 0.5, // cât contează și accelerația, pe lângă înclinare
    after: 0.05, // cât timp trebuie împins, în secunde
    fall: 0.14, // în cât timp se rabate
    rise: 0.35, // în cât timp se ridică la loc
    close: 0.2, // sub ce înclinare se poate închide
    stay: 0.9, // și după câte secunde de liniște
  },

  /* ---------- Macaraua care ridică obiectele căzute ---------- */
  crane: {
    maxPerRun: 1, // câte obiecte poți recupera într-o cursă
    liftTime: 1.5, // cât durează ridicarea, în secunde
    reach: 320, // cât de departe în spate ajunge (mai mare = mai ușor de recuperat)
  },

  /* ---------- Macaraua condusă de jucător (yard.js) ---------- */
  yard: {
    half: 150, // cât poți greși când oprești sub macaraua de lângă drum, în față sau în spate
    picks: [1, 1, 2, 2, 3, 3], // câte obiecte în plus îți dă, după treapta macaralei tale
    goods: { city: 'box', night: 'box', forest: 'stump', winter: 'gift', coast: 'cooler' }, // ce îți dă, în fiecare zonă
    bonus: [16, 44], // cât plătește un obiect în plus, la primul și la ultimul nivel
    exact: 6, // bani pentru o lăsare exactă
    exactAt: 13, // cât de aproape de țintă trebuie lăsat, în pixeli
    clear: 8, // bani pentru un obstacol dat la o parte
    swing: 2.5, // cât de repede se leagănă (mai mare = mai greu)
    calmer: 0.08, // și cu cât mai încet la fiecare treaptă a macaralei
    over: 46, // cât iese legănatul în spatele camionului: acolo marfa cade pe lângă
    carry: 0.5, // cât din legănat păstrează obiectul când pleacă din cârlig
    high: 46, // de la ce înălțime cade
    reach: 105, // cât se leagănă cârligul deasupra unui obstacol
    grab: 24, // cât de aproape trebuie să fie ca să-l prindă
    hookHigh: 150, // cât de sus stă cârligul
    blockWide: 112, // cât de lat e un obstacol
    fly: 1, // cât zboară obstacolul aruncat, în secunde
    come: 0.7, // cât durează până vine cârligul, în secunde
    settle: 0.9, // cât se așteaptă să se liniștească marfa
    auto: 9, // după câte secunde lucrează singură, dacă nu apasă nimeni
    refund: 3, // câte secunde primești înapoi pentru oprire
    tower: 330, // înălțimea turnului
    boom: 330, // cât de lung e brațul lui
  },

  /* ---------- Îmbunătățirile din garaj ----------
     price = de câte ori e mai scumpă decât prețul de bază al treptei. Celelalte cifre spun cât adaugă fiecare treaptă. */
  upgradeCosts: [180, 420, 780, 1250, 2000], // prețul de bază al treptei 1, 2, 3, 4 și 5
  upgradeGain: [0, 1.25, 2.4, 3.4, 4.3, 5], // cât adună treptele 1-5 împreună, din 5 (prima ajută cel mai mult)
  upgrades: {
    wall: { price: 2, height: 9, hold: 0.1 }, // pereți: + înălțime, + cât țin când se înclină mașina
    susp: { price: 1.7, softer: 28.4, damping: 1.15, room: 6, stop: 0.15, gentler: 0.07, smooth: 0.11 }, // suspensie: cât din zdruncinătură nu mai ajunge la marfă (0.11 = 11% la fiecare treaptă), arcuri mai moi, legănat mai scurt, loc mai mult până la fund, capăt mai moale, lovitură mai blândă pentru ce e fragil
    eng: { price: 1, speed: 32, power: 48, smooth: 0.08 }, // motor: + viteză maximă, + accelerație, cu cât împinge mai blând marfa
    brk: { price: 1, power: 78, slippery: 42, ice: 6 }, // frâne: pe drum normal, pe zăpadă, pe gheață
    mat: { price: 1.4, slipAt: 0.06, grip: 0.08, gripSlippery: 0.062, hold: 0.05, softer: 0.16, cushion: 0.12 }, // covor: + panta pe care o ține, + aderență normală, + pe zăpadă, cu cât sare mai puțin marfa la gropi, cu cât se freacă mai blând, cu cât amortizează loviturile
    crane: { price: 1, lifts: [0, 0, 1, 1, 2, 2], faster: 0.14, reach: 50 }, // macara: câte ridicări în plus la fiecare treaptă, cu cât e mai rapidă (0.14 = 14%), cât de departe ajunge
  },

  /* ---------- Comanda zilei: plata, și cu cât crește pentru fiecare nivel trecut ---------- */
  job: { pay: 90, grow: 14 },

  /* ---------- Mașinile: câte una pentru fiecare zonă ----------
     Fiecare nivel se joacă cu mașina zonei lui.
     Forma: bed0 = unde începe podeaua în spate (mai mic = mai lungă), ax = unde stau axele, more = alte roți, doar desenate,
     wr = raza roții, nose = cât iese botul, cab = cât e de înaltă cabina, glide = cât de drept zboară peste rupturi.
     Restul se înmulțește cu cifrele camionului de mai sus: 1.2 = cu 20% mai mult. speed = viteza maximă, power = accelerația, brake = frâna,
     spring = arcurile (mai mic = mai moale), damping = cât de repede se liniștește, wall = perete mai înalt (se adună),
     air = cât vânt ajunge la marfă, slip = aderența pe zăpadă, ice = frâna pe gheață, sand = puterea pe nisip */
  trucks: {
    city: { bed0: -132, ax: [-98, 112], more: [], wr: 27, nose: 110, cab: 116, glide: 9 },
    night: { bed0: -186, ax: [-142, 114], more: [-84], wr: 27, nose: 108, cab: 134, glide: 11, speed: 1.08, power: 0.95, brake: 0.92 },
    forest: { bed0: -262, ax: [-214, 150], more: [-154], wr: 30, nose: 152, cab: 120, glide: 8, power: 1.12, wall: 13 },
    winter: { bed0: -124, ax: [-92, 104], more: [], wr: 24, nose: 128, cab: 124, glide: 9, ice: 1.15, speed: 0.97 },
    coast: { bed0: -206, ax: [-166, 124], more: [-104], wr: 31, nose: 152, cab: 118, glide: 12, sand: 1.12, spring: 0.94 },
  },

  /* ---------- Personalizările: doar aspect ----------
     cost = se cumpără cu bani. stars = se primește gratis când ai strâns atâtea stele. runs = după atâtea curse trecute.
     Nimic scris = o ai de la început.
     La culori: hex = culoarea de bază, to = în ce culoare trece, art = modelul desenat peste ea (vezi PAINT_ART în rigs.js) */
  style: {
    color: {
      cherry: { hex: '#e4483a' },
      ocean: { hex: '#22b8cf', to: '#2a4fc4', runs: 3 },
      sunset: { hex: '#ffb02e', to: '#e8357f', runs: 6 },
      copper: { hex: '#f0a36b', to: '#8d4326', runs: 9, art: 'metal' },
      camo: { hex: '#7d9a4c', to: '#4f6a34', runs: 12, art: 'camo' },
      ice: { hex: '#d9f6ff', to: '#5cb4e6', runs: 15, art: 'ice' },
      lava: { hex: '#3a2430', to: '#1f1420', runs: 18, art: 'lava' },
      galaxy: { hex: '#4b2a8f', to: '#141238', runs: 21, art: 'galaxy' },
      toxic: { hex: '#b6f23a', to: '#1f9d55', runs: 24, art: 'drip' },
      neon: { hex: '#ff3fa4', to: '#5b2be0', runs: 27, art: 'neon' },
      gold: { hex: '#ffd84a', to: '#b8790f', runs: 30, art: 'metal' },
      holo: { hex: '#b9f3ee', to: '#d9b3ff', stars: 80, art: 'holo' },
      chrome: { hex: '#e9edf3', to: '#5d6675', rank: 2, art: 'metal' },
      diamond: { hex: '#a8ecff', to: '#5a5cf0', rank: 5, art: 'gem' },
      royal: { hex: '#2b2331', to: '#0d0a11', rank: 7, art: 'royal' },
    },
    stripe: {
      band: {},
      none: {},
      twin: { stars: 12 },
      checks: { cost: 400 },
      flames: { cost: 900 },
      stars: { stars: 55 },
      bolt: { rank: 1 },
    },
    rims: {
      steel: {},
      five: { cost: 900 },
      mesh: { cost: 1500 },
      shadow: { cost: 2400 },
      blade: { cost: 3600 },
      gold: { cost: 6000 },
      star: { rank: 4 },
    },
    driver: {
      road: {},
      rocker: { cost: 1200 },
      cowboy: { cost: 1800 },
      pilot: { cost: 2600 },
      racer: { cost: 3800 },
      boss: { cost: 7500 },
    },
    toy: {
      none: {},
      duck: { stars: 6 },
      cactus: { cost: 350 },
      dog: { stars: 20 },
      dino: { cost: 800 },
      cat: { stars: 44 },
      cup: { rank: 3 },
      crown: { rank: 6 },
    },
  },

  /* ---------- Cât plătește fiecare obiect livrat întreg (lei) ---------- */
  prices: {
    box: 20, // cutie
    vase: 95, // vază
    painting: 130, // tablou
    grandPiano: 460, // pian de concert
    bigBox: 30, // cutie mare
    sofa: 60, // canapea
    armchair: 40, // fotoliu
    fridge: 90, // frigider
    washer: 80, // mașină de spălat
    tv: 90, // televizor
    aquarium: 120, // acvariu
    ball: 50, // minge mare
    balloons: 70, // cutie cu baloane
    mattress: 50, // saltea
    lamp: 70, // lampă
    plant: 50, // plantă
    piano: 260, // pian
    pianino: 160, // pian mic
    chair: 35, // scaun
    cake: 180, // tort de nuntă
    tree: 130, // brad de Crăciun
    gift: 40, // cadou
    bauble: 90, // glob de sticlă
    swan: 240, // lebădă de gheață
    bed: 90, // pat cu arcuri
    umbrella: 80, // umbrelă de plajă
    deckchair: 45, // șezlong
    sharkTank: 420, // rezervorul cu rechin
    speaker: 90, // boxă de concert
    arcade: 130, // aparat de jocuri
    neon: 110, // reclamă cu neon
    disco: 100, // glob disco
    log: 70, // buștean lung
    trunk: 40, // butuc rotund
    planks: 65, // cherestea
    stump: 45, // buturugă
    beehive: 130, // stup cu albine
    canoe: 120, // canoe
    totem: 320, // totem de lemn
    sled: 70, // sanie
    snowman: 110, // om de zăpadă
    fishBox: 55, // ladă cu pește
    surfboard: 70, // placă de surf
    chest: 150, // cufăr cu comori
    cooler: 50, // ladă frigorifică
  },

  /* ---------- Recompense și stele ----------
     1 stea = măcar jumătate din marfă. 2 stele = toată marfa, întreagă și nu prea târziu. 3 stele = la fel, dar în timpul țintă și fără amenzi */
  rewards: {
    late: [1.35, 1.1], // de câte ori timpul țintă ai voie să faci pentru 2 stele (1.35 = cu 35% mai mult): la primul și la ultimul nivel. La nivelul 1 nu se aplică
    passStars: 2, // câte stele trebuie ca să se deschidă nivelul următor
    payShare: [0, 0.3, 0.85, 1.3], // cât din prețul mărfii primești la 0, 1, 2 și 3 stele
    repeatPay: 0.4, // cât primești dacă ai deja 3 stele la nivelul acela și îl mai faci o dată
    starBonus: [10, 25, 60], // bani pentru prima, a doua și a treia stea nouă la un nivel
    brokenPay: 0.4, // un obiect spart plătește 0.4 = 40% din preț
    streak: { step: 0.1, most: 0.5 }, // seria perfectă: la fiecare cursă de 3 stele la rând, plata crește cu 10%, cel mult 50%
    minDelivered: 0.5, // ce parte din marfă trebuie să ajungă ca să fii plătit (0.5 = jumătate)
    targetSpeed: 265, // viteza medie din care iese timpul țintă, dacă nivelul nu îl spune
  },

  /* ---------- Pornirea ----------
     firstRun = unde ajunge un jucător nou: 'map' = numele, apoi harta; 'drive' = direct în nivelul 1, iar numele se cere la prima întoarcere pe hartă.
     În Full Launch e mereu direct în nivelul 1, pentru că așa cere CrazyGames */
  firstRun: 'drive',
  platform: {
    wait: 8, // câte secunde așteaptă SDK-ul CrazyGames la pornire
    adWait: 20, // câte secunde așteaptă o reclamă care nu mai vine
  },

  /* ---------- Reclamele cu recompensă (platform.js; tot acolo e ADS_MODE) ---------- */
  ads: {
    seconds: 3, // cât durează reclama simulată, în secunde
    multiplier: 2, // de câte ori crește plata după reclamă
    giftEvery: 600, // la câte secunde se umple din nou cufărul din garaj (600 = 10 minute)
    gift: [40, 9], // câți bani dă cufărul: atâția, plus atâția pentru fiecare cursă trecută
    /* doar în Full Launch */
    fixEvery: 180, // la câte secunde se poate oferi din nou salvarea unui obiect: CrazyGames nu vrea o ofertă după fiecare greșeală
    betweenFrom: 3, // reclama dintre curse apare abia după atâtea niveluri trecute
    betweenAfter: 1.2, // la câte secunde după ce s-a văzut rezultatul
  },

  /* ---------- Semne, semafoare, opriri și checkpointuri (route.js) ---------- */
  route: {
    signDistance: 600, // cu cât înainte de pericol stă semnul (600 = cam 1,8 secunde la viteză normală)
    parts: [0.35, 0.7], // unde se termină primele două din cele 3 părți ale unui nivel
    checkpoint: 0.5, // la ce parte din drum e checkpointul; se mută puțin, ca să fie pe drum drept și departe de pericole
    checkpointStars: 2, // câte stele poți lua cel mult dacă ai continuat de la un checkpoint
    fine: 30, // amenda pentru trecut pe roșu, în lei
    yellow: 1.1, // cât ține galbenul, în secunde
    red: 2.6, // cât ține roșul, dacă nivelul nu spune altfel
    lightNear: 700, // de la ce distanță începe semaforul să se schimbe
    stopHalf: 130, // cât poți greși în față sau în spate la o oprire, dacă nivelul nu spune altfel
    arrowNear: 1000, // de la ce distanță apare săgeata „Oprește aici”
    greenShare: 0.6, // ce parte din semafoarele „la noroc” rămân verzi
    hintTime: 3.6, // cât stă pe ecran o instrucțiune, în secunde
    gateRoom: 330, // cu cât înainte de barieră începe camionul să frâneze singur
    unloadTime: 0.9, // cât durează o mișcare a macaralei la o oprire
    lastUnloadTime: 0.45, // la ultima oprire, când ceasul e deja oprit
  },

  /* ---------- Trecerea la nivel: bariera care urcă și coboară singură, trenul și șina (route.js, crossing.js) ---------- */
  boom: {
    up: 2.7, // câte secunde stă sus
    down: 3, // câte secunde stă jos
    swing: 0.5, // în câte secunde se mișcă
    trainWait: 0.45, // la câte secunde după ce coboară bariera apare trenul
    trainTime: 2.3, // în câte secunde trece
    bump: 5.5, // cât de înaltă e șina pe drum: roțile o simt puțin (0 = deloc)
  },

  /* ---------- Poduri, rupturi, mistreți, baloane, totem (hills.js) ---------- */
  hills: {
    steep: [0.2, 0.42], // cât de abrupte sunt dealurile la primul și la ultimul nivel (0.2 = vreo 11 grade)
    depth: 170, // cât de jos e apa sub poduri și în rupturi
    bridge: {
      keep: 150, // sub viteza asta podul începe să cedeze (mai mare = mai greu)
      life: 2.6, // după câte secunde de stat pe loc se rupe
      race: 410, // peste viteza asta podul se zguduie și cedează la fel
      raceLife: 1.5, // cât de repede (mai mic = mai repede)
      hole: 200, // cât de lată e o scândură lipsă
      holeDeep: 27, // cât de tare cade roata în ea
    },
    gap: {
      ramp: 300, // cât de lungă e rampa dinaintea rupturii
      landing: 320, // cât de lungă e coborârea de după
      landShare: 0.15, // cât de sus e malul celălalt, ca parte din rampă
      wheelDrop: 40, // cât poate coborî o roată sub mal și tot să scape
      glide: 9, // cât de drept rămâne camionul în săritură (mai mic = cade mai repede cu botul în jos)
    },
    sheep: {
      hear: 900, // de la ce distanță aud claxonul
      think: 0.3, // după câte secunde o iau din loc
      leave: 1.3, // în câte secunde eliberează drumul
      patience: 3.4, // dacă nu claxonezi: cât mai stau după ce ai oprit
      ramPatience: 6, // la fel, dacă e și berbecul
      slam: 1500, // cât de tare frânează șoferul singur ca să nu le atingă
    },
    airPush: 2000, // cât de tare suflă aerul în baloane la 560 viteză (0 = deloc)
    cake: {
      spring: 55, // cât de tare trag etajele înapoi la loc
      calm: 2.4, // cât de repede se oprește clătinatul
      steady: 0.1, // cu cât se clatină mai puțin la fiecare treaptă de suspensie (0.1 = 10%)
      push: 0.055, // cât de tare îl clatină gazul, frâna și pantele (mai mare = mai greu)
    },
  },

  /* ---------- Iarna: gheață, pisica, bulgărele, lebăda (winter.js) ---------- */
  winter: {
    ice: {
      brake: 90, // cât de tare mai ține frâna pe gheață (pe drum normal: 600)
      power: 0.45, // ce parte din puterea motorului ajunge la roți
      drag: 0.03, // cât de repede încetinește singur camionul
    },
    /* podul mobil: e ridicat când te apropii și coboară după câteva secunde */
    lift: {
      near: 1500, // de la ce distanță începe numărătoarea
      down: 1.1, // cât durează coborârea, în secunde
    },
    /* pisica stă pe cabină. În zona verde de pe drum apeși claxonul și ea sare după pasăre */
    cat: {
      zone: 300, // cât de lungă e zona verde (mai mic = mai greu)
      before: 40, // cu cât înainte de căsuța cu păsări se termină zona
      see: 700, // de la ce distanță vede păsările și se pregătește
      leap: 0.62, // cât durează săritura până la pasăre, în secunde
      back: 0.55, // și cât durează întoarcerea pe cabină
      feeder: 214, // la ce înălțime stau păsările
    },
    ball: {
      r0: 46, // raza bulgărelui când apare
      r1: 105, // raza cea mai mare
      lead: 620, // cât de departe în spate apare
      far: 190, // nu rămâne niciodată mult mai în spate de atât (mai mic = mai greu)
    },
    swan: {
      life: 112, // în câte secunde se topește de tot, fără focuri (mai mic = mai greu)
      fire: 4.3, // de câte ori mai repede se topește lângă focuri
      shrink: 0.36, // cât se micșorează până la sfârșit
    },
  },

  /* ---------- Noaptea: faruri, arici, radar, plăci, cilindru (night.js) ---------- */
  night: {
    lamps: {
      warn: 330, // cu cât drum înainte încep farurile să pâlpâie
      spark: 1.15, // cât luminează o scânteie după ce lovești bordul, în secunde
      rest: 1.7, // după câte secunde poți lovi din nou
      strikes: [2, 3.6], // cât de des fulgeră cât ești pe întuneric, în secunde
    },
    /* somnul de la drumul lung */
    nap: {
      fall: 2.3, // în câte secunde adoarme dacă nu claxonezi
      hits: 3, // de câte ori claxonezi ca să se trezească după ce a adormit
    },
    hogs: {
      see: 330, // de la ce distanță pornesc aricii la drum
      cross: 2.7, // în câte secunde trec
      ball: 1.8, // cât stau ghem dacă îi claxonezi
    },
    cams: {
      spare: 2, // cu cât poți depăși limita (km/h) fără poză
      lost: 5, // câte secunde pierzi la o poză
    },
    plates: {
      long: 150, // cât de lungă e o placă
      gap: 210, // din cât în cât stau
      safe: 235, // până la ce viteză trec fără să arunce marfa
      kick: 0.9, // cât de tare aruncă peste viteza asta
    },
  },
  /* ---------- Litoralul: pat, vânt, pontoane, nisip, tuneluri, rezervor (coast.js) ---------- */
  coast: {
    bed: {
      least: 0.8, // cea mai slabă aruncare
      from: 0.45, // de la ce lovitură încep arcurile să arunce
      back: 1.5, // cât din lovitură dau înapoi (mai mare = sare mai sus)
      most: 7.5, // cel mai tare aruncat
    },
    wind: {
      warn: 1.8, // cu câte secunde înainte se anunță rafala
      blow: 2.8, // cât ține
      truck: 110, // cât împinge camionul înapoi
    },
    ferry: { fast: 1.25 }, // cât de repede se leagănă puntea la încărcare
    pontoon: {
      long: 88, // cât de lungi sunt valurile
      fast: 2.3, // cât de repede vin
    },
    sand: {
      keep: 190, // sub viteza asta începi să te afunzi
      life: 3.4, // în câte secunde rămâi împotmolit de tot
      out: 1.6, // în câte secunde ieși la loc, dacă ai viteză
      power: 0.62, // ce parte din puterea motorului mai trage
      drag: 0.34, // cât de tare te ține nisipul
    },
    tank: {
      push: 0.028, // cât de tare mișcă apa gazul și frâna
      spring: 13, // cât de repede vine apa înapoi
      calm: 1.95, // cât de repede se liniștește
      edge: 0.68, // de cât de înclinată începe să curgă
      spill: 0.25, // cât de repede se pierde
      jolt: 1.62, // de la ce zdruncinătură sare apa afară (1 = stă pe loc)
      splash: 0.85, // cât sare atunci
      calmer: 0.1, // cu cât se varsă mai puțin la fiecare treaptă de suspensie (0.1 = 10%)
      least: 0.55, // sub cât rămâne prea puțină pentru rechin
      pull: 130, // cât de tare trage camionul
    },
  },

  /* ---------- Endless Race: cursa infinită (endless.js) ---------- */
  endless: {
    stars: 80, // se deschide după toate cele 30 de niveluri și cel puțin atâtea stele din 90: 3 la cele mai multe, 2 pe ici, pe colo
    /* rangurile: de la câte puncte adunate din toate cursele. Fiecare deschide un premiu, la style: cel cu rank 1, 2, ... 7 */
    ranks: [
      { id: 'bronze', at: 5000 },
      { id: 'silver', at: 15000 },
      { id: 'gold', at: 35000 },
      { id: 'platinum', at: 70000 },
      { id: 'diamond', at: 120000 },
      { id: 'master', at: 200000 },
      { id: 'legend', at: 300000 },
    ],
    whole: 40, // puncte la fiecare stație pentru un obiect neatins (unul stricat pe jumătate aduce jumătate). Un metru = un punct
    roads: 200, // câte drumuri diferite există; toate sunt verificate de testul automat. Dacă schimbi ceva aici, rulează-l din nou
    easiest: 1.6, // cât de greu e primul drum (1 = ca partea grea a nivelurilor)
    hardAt: 8, // la a câta stație drumul ajunge cel mai greu (mai mic = mai repede greu)
    hardest: 3.8, // cât de greu e atunci
    tighter: 0.96, // de acolo, la fiecare stație primești cu 4% mai puțin timp, până nu se mai poate
    start: 8, // secunde în plus la pornire
    bank: 10, // câte secunde rămase poți duce cel mult mai departe, după stație
    slack: [1.12, 0.94], // cât timp primești față de un condus cuminte: la început și când e cel mai greu (mai mic = mai grăbit)
    /* viteza cuminte pe fiecare fel de drum; din ea iese timpul primit la stații */
    pace: { h: 270, d: 270, w: 265, plates: 225, sand: 330, ice: 265, pontoon: 265, bridge: 265, gap: 350, other: 320 },
    least: 2, // cu mai puține obiecte bune decât atât, cursa se termină
    scrap: 0.3, // sub starea asta un obiect nu mai e bun: rămâne la stație
    fineTime: 5, // câte secunde pierzi la o amendă
    pay: 0.12, // cât plătește o stație, ca parte din prețul obiectelor întregi
    payGrows: 0.08, // și cu cât mai mult la fiecare stație
    fade: 0.9, // cât ține întunecarea la o stație, în secunde
    /* cu ce poți porni */
    cargo: [['sofa', 'washer', 'tv', 'box', 'box'], ['fridge', 'armchair', 'plant', 'box', 'box'], ['washer', 'armchair', 'bigBox', 'lamp', 'box']],
  },

  /* ---------- Numele șoferului și clasamentul (board.js) ----------
     url = adresa bazei de date Firebase, gratuită. Goală = clasament doar pe acest calculator. Pașii sunt în CLASAMENT.md */
  board: {
    url: '',
    top: 50, // câți șoferi se arată
    keep: 10, // câte curse de-ale tale se țin minte
    nameMost: 16, // câte litere poate avea numele
    wait: 8, // după câte secunde renunță, dacă nu merge internetul
  },

  /* ---------- Cât de rău e drumul la nivelurile vechi (nu mai sunt în joc; rămâne pentru teste) ----------
     Înălțimea gropilor și movilelor se înmulțește cu: start + nivel x perLevel. */
  road: {
    bumpStart: 1.1,
    bumpPerLevel: 0.06,
    bumpMaxLevel: 6, // după atâtea niveluri nu mai crește
  },

  /* ---------- Sunet ---------- */
  sound: {
    engineLevel: 0.5, // cât de tare e motorul (mai mic = mai încet)
    /* turația la începutul și la sfârșitul fiecărei trepte, de la 0 (ralanti) la 1 (maximum) */
    gearRpm: [[0, 0.74], [0.3, 0.8], [0.36, 0.84], [0.42, 0.88], [0.46, 0.9]],
    impactLevel: 0.9, // loviturile marfei
    thunder: 0.8, // tunetul
    beepLevel: 0.12, // bipul de marșarier
    beepHz: 1000, // cât de ascuțit e bipul
    beepOn: 0.5, // cât ține bipul, în secunde
    beepOff: 0.5, // cât ține pauza dintre bipuri
    musicLevel: 0.9, // muzica la cursorul pus pe 100%
    effectsLevel: 1.6, // sunetele la cursorul pus pe 100%
    master: 0.9, // volumul general
    /* cum pornește prima dată; după aceea contează ce alege jucătorul */
    start: { music: true, musicVolume: 0.5, effects: true, effectsVolume: 0.7 },
  },

  /* ---------- Aspectul și efectele (fx.js) ---------- */
  look: {
    slowTime: 0.1, // cât ține cadrul încetinit când se sparge ceva, în secunde
    slowRate: 0.12, // cât de încet merge atunci timpul (1 = normal, 0.1 = de 10 ori mai încet)
    squash: 0.14, // cât se turtește cel mult un obiect la lovitură (0 = deloc)
    wearHit: 7, // cât de tare trebuie lovit un obiect care nu se sparge ca să rămână șifonat
    lightBelow: 48, // sub atâtea cadre pe secundă jocul trece singur pe desen simplificat (0 = niciodată)
    lowPixels: 0.66, // dacă tot merge greu: câți pixeli desenează din cei ai ecranului (1 = toți)
    pigeonEvery: 4700, // câte un porumbel la atâta drum, dar cel puțin 2 (nivelul 1 are 2)
    mudEvery: 2, // noroi doar în a câta groapă (1 = în toate, 2 = în una din două)
    maxParticles: 160, // câte bucățele de praf, fum și scântei pot fi odată (mai puține = mai rapid)
  },

  /* ---------- Furtuna: fulgere și tunete, unde plouă ---------- */
  storm: {
    first: 3, // primul fulger vine după atâtea secunde
    every: [5, 11], // apoi câte unul la 5-11 secunde
    flash: 0.75, // cât de tare luminează ecranul (0 = deloc, 1 = foarte tare)
    thunderDelay: [0.25, 2.4], // după câte secunde se aude tunetul: fulger aproape, fulger departe
    thunderLevel: 1, // cât de tare e tunetul (0 = deloc)
  },

  /* ---------- Fizica de bază. Nu schimba fără motiv: afectează totul. ---------- */
  physics: {
    gravity: 1000,
    step: 1 / 120, // un pas de simulare, în secunde
  },
};
