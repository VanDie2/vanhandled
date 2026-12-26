/*
  levels.js: lumile (culori), nivelurile și drumul.
  Numele și sfaturile nivelurilor sunt în i18n.js (level_1, level_1_tip și așa mai departe).
*/

/* culorile și muzica (song, din music.js) fiecărei lumi.
   sky = cerul sus și jos, far și mid = planurile din zare, b = culorile blocurilor (null = la țară),
   grass = iarba: parcul, lângă drum, mai jos. tint = lumina zilei peste tot fundalul: [culoarea, cât de tare].
   lit = câte ferestre sunt aprinse (0-1). lamps = stâlpii luminează. snow, rain, night = vremea și noaptea */
const GRASS=['#93c47d','#5b9c69','#4d8c60'];
const TH={
 day:{song:'city',sky:['#7dc9e6','#fdeecb'],far:'#a8d3cf',mid:'#6fb0a4',road:'#4a4556',b:['#f0a58f','#f6cf9b','#d98fa0'],grass:GRASS,sun:'#fff3c4'},
 dusk:{song:'city',sky:['#6d86c9','#ffc79a'],far:'#b495b3',mid:'#87709c',road:'#443d52',b:['#d98d92','#e0a98c','#b07fa6'],grass:GRASS,sun:'#ffd9a0',tint:['#5a4390',0.3],lit:0.3,lamps:1},
 /* la țară, pentru harta din meniu */
 hills:{song:'hills',sky:['#9ad8f0','#f2f7d6'],far:'#a9d6a4',mid:'#7bbd78',road:'#5a4f55',b:null,grass:['#a3cd74','#64a557','#53934f'],sun:'#fff3c4'},
 /* lumea 2: aceeași țară, la alte ore și în alte culori. field = câmpurile, leaf = copacii */
 /* pădurile. wood = trunchiuri și ferigi în locul fermelor. field = pământul, leaf = coroanele, fog = ceața dintre copaci, shroom = ciuperci */
 woods:{song:'hills',wood:1,sky:['#8fd3e8','#e6f6d2'],far:'#8dbb9b',mid:'#5f9a73',road:'#6b5a4c',b:null,grass:['#7fae5a','#4f8a4c','#437a45'],sun:'#fff3c4',field:'#5d8f4d',leaf:['#3f8a52','#5aa355','#357a4c'],shroom:1},
 mist:{song:'hills',wood:1,sky:['#a9c3cf','#f0ecdc'],far:'#a3bdb6',mid:'#7d9f92',road:'#5f544d',b:null,grass:['#7f9f78','#5a8262','#4c7257'],sun:'#ffeccc',field:'#5f8468',leaf:['#4a7f68','#5f9479','#417060'],fog:'#e4ebe4',tint:['#7f9aa8',0.14]},
 /* furtună în pădure */
 gale:{song:'hills',wood:1,sky:['#4a5f6b','#a3b2ac'],far:'#6f8a83',mid:'#557469',road:'#4d443f',b:null,grass:['#648464','#486b4f','#3c5c43'],field:'#4c6e54',leaf:['#365f4a','#467359','#2f5442'],fog:'#aebdb8',tint:['#2f4651',0.3],rain:1},
 glade:{song:'hills',wood:1,sky:['#5fbcec','#f2f9d4'],far:'#8fcf9a',mid:'#62ab62',road:'#6b5a4c',b:null,grass:['#a4cf5c','#6bab48','#5c993f'],sun:'#fff6c8',field:'#77b04a',leaf:['#57a548','#79bd52','#48964c'],shroom:1},
 redleaf:{song:'hills',wood:1,sky:['#79b9de','#ffeccb'],far:'#d9b98f',mid:'#c08a55',road:'#5f5150',b:null,grass:['#cfa257','#a87a3e','#956a35'],sun:'#fff0bd',field:'#b98640',leaf:['#d9772f','#e8a13a','#b9503a'],shroom:1},
 canyon:{song:'hills',wood:1,sky:['#6db7dc','#fbe3c0'],far:'#c4a285',mid:'#9a8a5e',road:'#6a5648',b:null,grass:['#9fae58','#7d8f46','#6b7d3e'],sun:'#fff0bd',field:'#87944a',leaf:['#6f9444','#a3a548','#5a8244']},
 amber:{song:'hills',wood:1,sky:['#7f84cf','#ffc682'],far:'#b98f8f',mid:'#7f7a5c',road:'#57494f',b:null,grass:['#a3a254','#6f7f43','#5f6f3d'],sun:'#ffd98a',field:'#7f843f',lit:0.4,leaf:['#c98336','#8f9440','#6f7f3f'],fog:'#ffd9a0',tint:['#c96f3c',0.18],shroom:1},
 evening:{song:'coast',sky:['#5566b0','#ffab85'],far:'#9d83ad',mid:'#74608f',road:'#3d374a',b:['#cf8a94','#dba08a','#a37aa6'],grass:GRASS,sun:'#ffc58a',tint:['#3f3480',0.42],lit:0.45,lamps:1},
 winter:{song:'winter',sky:['#a9d3ea','#f4fafc'],far:'#cfe3ec',mid:'#aecbd9',road:'#7f93a6',b:['#cf9f98','#dfc39c','#a9a7c4'],grass:['#e9f3f8','#f7fbfd','#dbe9f1'],sun:'#fffdf0',snow:1},
 /* lumea 3 */
 frost:{song:'winter',sky:['#6f86c4','#f3c9c4'],far:'#a9b4d3',mid:'#8b98bd',road:'#6f7d95',b:['#b98a98','#c9a596','#8f8db3'],grass:['#e9f3f8','#f7fbfd','#dbe9f1'],sun:'#ffe0bd',snow:1,tint:['#5563a8',0.26],lit:0.5,lamps:1},
 lake:{song:'winter',sky:['#8fc6ea','#f7fbff'],far:'#c5dfec',mid:'#b5d3e2',road:'#8497a9',b:null,grass:['#e6f1f8','#f4fafd','#d6e7f1'],sun:'#fffbe6',snow:1,field:'#dcebf4'},
 peaks:{song:'winter',sky:['#5fa9d8','#d9eef8'],far:'#a7c8dd',mid:'#8db3cb',road:'#74889c',b:null,grass:['#d9e9f3','#eaf5fb','#c5dcea'],sun:'#fffdf0',snow:1,field:'#c3dbe9',peaks:1},
 xmas:{song:'winter',sky:['#2b3170','#8c6aa6'],far:'#58599a',mid:'#454681',road:'#54597c',b:['#a5707f','#b48a7d','#7a75a6'],grass:['#e9f3f8','#f7fbfd','#dbe9f1'],sun:'#ffe9c4',snow:1,tint:['#30387f',0.46],lit:0.75,lamps:1,stars:1,garland:1},
 aurora:{song:'winter',sky:['#1f3a63','#8fc4cf'],far:'#5c87a3',mid:'#517a98',road:'#5d7189',b:null,grass:['#dfeef5','#eef7fb','#cfe2ed'],sun:'#e6fff2',snow:1,field:'#c9dfea',tint:['#2f5f8c',0.34],stars:1,aurora:1},
 /* lumea 4. sea = marea și plaja în locul blocurilor (culoarea apei, departe și aproape), palms = palmieri la marginea drumului */
 beach:{song:'coast',sky:['#4fb7ec','#e6f8ff'],far:'#9fd0d8',mid:'#7fbfc0',road:'#5b5560',b:null,grass:['#f6e3b0','#efd595','#e2c27c'],sun:'#fffbe0',field:'#f3dda4',sea:['#5cc7de','#2f9fc4'],palms:1},
 storm:{song:'coast',sky:['#3d4c5e','#8d9ca0'],far:'#6b8089',mid:'#526a72',road:'#3b3d4b',b:null,grass:['#d9c79c','#c9b484','#b5a072'],field:'#cdb98a',sea:['#5f8c98','#3a6a7c'],tint:['#2f4157',0.42],lit:0.3,rain:1},
 harbor:{song:'coast',sky:['#86bfe4','#ffe6cf'],far:'#a9c7cf',mid:'#8fb3ba',road:'#57525f',b:null,grass:['#dccfb6','#c8b797','#b5a382'],sun:'#fff0c8',field:'#d5c6a8',sea:['#6fb9c9','#3a8ea9'],harbor:1},
 dunes:{song:'coast',sky:['#6cc0e6','#fff0c4'],far:'#e3cf9c',mid:'#d9be82',road:'#8a7560',b:null,grass:['#fbe2a0','#f2cd7d','#e4b862'],sun:'#fff6c0',field:'#f6d68a',sea:['#63cbd9','#35a3c0'],palms:1},
 cliffs:{song:'coast',sky:['#7ab4e8','#ffe3d0'],far:'#c9b2a8',mid:'#b39a90',road:'#57505c',b:null,grass:['#d8bf94','#c39d74','#ae8862'],sun:'#fff0cf',field:'#cba97c',sea:['#58b3cf','#2f86ad'],palms:1},
 sunset:{song:'coast',sky:['#5a62b8','#ffb07c'],far:'#a883a8',mid:'#8a6b97',road:'#463f52',b:null,grass:['#f0c890','#dba870','#c48f5c'],sun:'#ffcf8a',field:'#e5b67c',sea:['#d08a94','#6a6cab'],tint:['#7a3f80',0.2],lit:0.5,palms:1},
 /* lumea 5. night = lună, stele și faruri aprinse */
 late:{song:'night',sky:['#10132f','#38335f'],far:'#272953',mid:'#1f2244',road:'#2f2b3e',b:['#7d6590','#877290','#655f90'],grass:GRASS,tint:['#141740',0.66],lit:0.4,night:1},
 boulevard:{song:'night',sky:['#241b52','#b0577f'],far:'#5a3f78',mid:'#4a3568',road:'#373048',b:['#a5679a','#c07a8c','#7c66ad'],grass:GRASS,tint:['#3a2270',0.46],lit:0.8,lamps:1,night:1},
 works:{song:'night',sky:['#1b2140','#5a4a63'],far:'#38395c',mid:'#2e3050',road:'#3d3a45',b:null,grass:['#6f7f6a','#556650','#465643'],field:'#5a6a55',tint:['#1d2348',0.5],lit:0.6,night:1},
 nowhere:{song:'night',sky:['#0b1230','#2c4766'],far:'#22365a',mid:'#1b2c4a',road:'#2c2d3e',b:null,grass:['#5f8a78','#44705f','#375d50'],field:'#456f60',leaf:['#3f7060','#4d8069','#356354'],tint:['#0f1c42',0.6],lit:0.25,night:1},
 /* noapte cu furtună: ca nowhere, dar cu ploaie și fulgere */
 thunder:{song:'night',sky:['#070b1f','#1d3047'],far:'#1a2a48',mid:'#15233d',road:'#262737',b:null,grass:['#4f7567','#385f51','#2e5145'],field:'#3a6053',leaf:['#356355','#417060','#2c564a'],tint:['#0a1330',0.66],lit:0.2,night:1,rain:1},
 longhaul:{song:'hills',sky:['#4b5fae','#ffc08a'],far:'#a58fb0',mid:'#8a86a0',road:'#4d4654',b:null,grass:['#a3b56e','#6f9158','#5f804d'],sun:'#ffdf9e',field:'#93a765',lit:0.3,tint:['#6a4a86',0.18]},
 gala:{song:'night',sky:['#1a1648','#7a4f94'],far:'#4b3c7a',mid:'#3b3068',road:'#37304a',b:['#a06a94','#b98790','#7a69a8'],grass:GRASS,tint:['#2d2068',0.44],lit:0.9,lamps:1,night:1,garland:1},
 night:{song:'night',sky:['#141739','#3f3a6b'],far:'#2d2f5c',mid:'#23264b',road:'#322e42',b:['#8a6f9c','#94809c','#6f6a9c'],grass:GRASS,tint:['#171a45',0.62],lit:0.55,lamps:1,night:1}
};
for (const id in TH) TH[id].id = id;

/*
  Nivelurile.
  th = lumea, it = marfa, slip = alunecă, wind = vânt. cp: 1 = are checkpoint, pe la mijloc (doar cele mai grele).
  Cât de rău e drumul și timpul pentru 3 stele sunt în TUNE, sub lista nivelurilor.
  parts = cele 3 părți ale drumului: arată pericolul, îl combină, partea grea.
  Primele două se termină la 35% și 70% (drumul drept se lungește singur cât trebuie).

  O bucată de drum e [tip, lungime, înălțime, repetări]. Tipuri:
  f = plat, h = movilă, d = groapă, r = urcare sau coborâre, w = denivelări, k = rampă de sărit.
  bridge = pod vechi: [tip, lungime, cât se lasă, scânduri lipsă].
  gap = ruptură în drum: [tip, cât de lată e, cât de înaltă e rampa].
  Pe drum se mai pun, fără lungime:
  ['light']            semafor care se face roșu când te apropii
  ['light', 'luck']    semafor la noroc: unele rămân verzi, altele nu, altfel la fiecare cursă
  ['boom']             trecere la nivel: bariera urcă și coboară singură, trece trenul, iar pe șină se simte puțin
  ['sheep', { n: 3 }]  mistreți pe drum: pleacă dacă claxonezi. ram: true = cu o scroafă, care vrea două claxoane
  ['stop', { ... }]    loc unde oprești și lași ceva. half = cât poți greși (mai mic = mai greu)
  ['birds']            păsări lângă drum: pisica sare după ele dacă claxonezi în zona verde
  ['ball', { len, speed }]  de aici te urmărește un bulgăre, pe distanța len, cu viteza speed
  ['pontoon', lungime, cât de înalte sunt valurile], ['tunnel', lungime, înălțimea tavanului, denivelări, câte]
  Gheața, focurile și nisipul ('sand') se scriu ['ice', lungime, înălțime, formă, repetări] și ['warm', ...]; forma e h, d, r sau w.
  La o oprire: take + n = ce și câte obiecte lași acolo. Fără take, rămân obiectele cu to = numărul opririi (de la 0).
  Bariera de după oprire stă la „gate” distanță de ea.
*/
const LV = [
  /* ---------- Zona 1: Orașul ---------- */
  /* 1. Prima mutare: prezintă jocul. guide = îți arată din mers ce tastă apeși (guide.js) */
  {th: 'day', guide: 1, it: ['sofa', 'box', 'box'],
   parts: [
    [['f', 1000], ['h', 280, 17], ['f', 700], ['d', 200, 20], ['f', 160], ['d', 200, 20], ['f', 600]],
    [['f', 700], ['light'], ['f', 600], ['w', 640, 14, 3], ['f', 700], ['boom'], ['f', 500]],
    [['f', 900], ['gap', 96, 40], ['f', 420], ['r', 520, 90], ['h', 240, 22], ['r', 520, -90], ['f', 500]],
   ]},
  /* 2. Gropile orașului: gropi, plăci și prima barieră. La final, craterul */
  {th: 'day', cones: 1, it: ['fridge', 'armchair', 'lamp', 'box'],
   parts: [
    [['f', 900], ['d', 200, 20], ['f', 500], ['d', 180, 24], ['d', 180, 24], ['f', 800], ['boom'], ['f', 500]],
    [['f', 500], ['plates', 3, 13], ['f', 450], ['h', 240, 24], ['f', 160], ['d', 170, 28], ['f', 900], ['light', 'luck'], ['f', 400], ['w', 640, 16, 4], ['f', 500]],
    [['f', 700], ['boom'], ['f', 350], ['d', 160, 28], ['f', 140], ['d', 160, 30], ['f', 140], ['d', 160, 32], ['f', 450], ['h', 230, 30], ['d', 340, 66], ['h', 230, 30], ['f', 500]],
   ]},
  /* 3. Peștele: piatră cubică și podul de peste canal, care se ridică. La final, coborârea în trepte */
  {th: 'day', it: ['aquarium', 'sofa', 'box', 'box'],
   parts: [
    [['f', 1200], ['lift', 4.6], ['f', 600], ['h', 260, 20], ['f', 450], ['w', 800, 9, 4], ['f', 500]],
    [['f', 400], ['w', 1000, 13, 5], ['f', 350], ['d', 200, 28], ['f', 800], ['light'], ['f', 500], ['r', 550, 90], ['w', 540, 11, 3], ['r', 500, -90], ['f', 450]],
    [['f', 700], ['boom'], ['f', 350], ['r', 600, 165], ['d', 200, 29], ['f', 220], ['r', 240, -55], ['f', 170], ['r', 230, -55], ['f', 170], ['r', 220, -55], ['f', 200], ['h', 220, 30], ['f', 120], ['w', 800, 16, 4], ['f', 800], ['light', 'luck'], ['f', 400]],
   ]},
  /* 4. Colete pe drum: trei opriri la linia galbenă, tot mai scurtă, cu bariere între ele */
  {th: 'day', cones: 1, it: ['washer', 'lamp', 'box', 'box'],
   parts: [
    [['f', 900], ['h', 260, 22], ['f', 900], ['stop', { take: 'box', depot: true, half: 110 }], ['f', 1100], ['d', 200, 26], ['f', 450]],
    [['f', 700], ['boom'], ['f', 400], ['w', 800, 20, 4], ['f', 400], ['plates', 3, 15], ['f', 800], ['stop', { take: 'box', depot: true, half: 85 }], ['f', 950], ['h', 200, 30], ['f', 450]],
    [['f', 350], ['r', 500, 110], ['d', 200, 30], ['f', 150], ['r', 500, -110], ['w', 840, 22, 4], ['f', 800], ['light'], ['f', 900], ['stop', { depot: true, half: 65 }], ['f', 1000]],
   ]},
  /* 5. Lumina roșie: semafoare, o barieră și primul radar. La final, coborâre cu semafor */
  {th: 'dusk', speed: 1, it: ['tv', 'armchair', 'box', 'box', 'bigBox'],
   parts: [
    [['f', 1000], ['h', 260, 22], ['f', 1000], ['light'], ['f', 600], ['d', 200, 26], ['f', 700], ['boom'], ['f', 500]],
    [['f', 400], ['w', 800, 19, 4], ['f', 700], ['light', 'luck'], ['f', 600], ['cam', 760, 60], ['f', 500], ['d', 200, 28], ['f', 400], ['h', 240, 24], ['f', 600]],
    [['f', 700], ['light', 'luck'], ['f', 400], ['r', 450, 130], ['f', 200], ['r', 550, -130], ['w', 880, 21, 4], ['d', 200, 30], ['d', 200, 30], ['f', 700], ['boom'], ['f', 900], ['light', 'luck'], ['f', 350]],
   ]},
  /* 6. Două adrese: tot ce ai învățat, plus cilindrul și un șanț de sărit. A = albastru, livrat primul */
  {th: 'dusk', cones: 1,
   it: [['sofa', 1], ['bigBox', 1], ['tv', 1], ['armchair', 0], ['box', 0], ['box', 0]],
   parts: [
    [['f', 950], ['d', 180, 26], ['f', 600], ['roller', { len: 800, speed: 180 }], ['f', 1500], ['w', 420, 15, 3], ['f', 450]],
    [['f', 700], ['stop', { half: 95 }], ['f', 900], ['w', 480, 15, 3], ['f', 800], ['light', 'luck'], ['f', 500], ['gap', 80, 34], ['f', 350], ['d', 200, 28], ['f', 700]],
    [['f', 350], ['r', 500, 130], ['w', 800, 21, 4], ['r', 500, -130], ['d', 200, 30], ['f', 160], ['d', 200, 32], ['f', 700], ['boom'], ['f', 800], ['light', 'luck'], ['f', 900], ['stop', { half: 70 }], ['f', 1000]],
   ]},

  /* ---------- Zona 2: Noaptea. dark = cât bat farurile ---------- */
  /* 7. Tura de noapte: tirul și aricii, care apar abia în lumina farurilor */
  {th: 'late', dark: 392, it: ['speaker', 'speaker', 'arcade', 'box', 'box'],
   parts: [
    [['f', 1700], ['d', 200, 26], ['f', 800], ['hogs', { n: 2 }], ['f', 800], ['d', 200, 28], ['f', 170], ['h', 260, 26], ['f', 600]],
    [['f', 600], ['r', 600, 130], ['f', 300], ['d', 200, 29], ['f', 160], ['d', 200, 30], ['f', 500], ['w', 640, 18, 3], ['f', 700], ['r', 600, -130], ['f', 500], ['gap', 90, 34], ['f', 600]],
    [['f', 600], ['d', 200, 30], ['f', 500], ['hogs', { n: 3 }], ['f', 600], ['w', 840, 20, 4], ['f', 800], ['light'], ['f', 400], ['r', 620, -140], ['d', 200, 31], ['f', 160], ['d', 200, 32], ['d', 200, 32], ['f', 700]],
   ]},
  /* 8. Radarul: în zonele marcate nu depășești limita, iar în rest te grăbești. La final, coborârea cu trei radare */
  {th: 'boulevard', speed: 1, finish: 'gallery', it: ['vase', 'vase', 'painting', 'neon', 'disco'],
   parts: [
    [['f', 1300], ['cam', 800, 70], ['f', 700], ['h', 260, 24], ['f', 160], ['d', 200, 26], ['f', 900], ['boom'], ['f', 600]],
    [['f', 600], ['r', 640, 150], ['f', 300], ['d', 200, 28], ['f', 500], ['cam', 760, 60, -130, 'r'], ['f', 600], ['w', 840, 19, 4], ['f', 900], ['light', 'luck'], ['f', 500]],
    [['f', 500], ['r', 700, 210], ['f', 300], ['plates', 4, 16], ['f', 400], ['cam', 860, 60, -190, 'r'], ['f', 500], ['d', 200, 29], ['d', 200, 30], ['f', 800], ['light', 'luck'], ['f', 500], ['w', 840, 20, 4], ['f', 600]],
   ]},
  /* 9. Șantierul: plăci care se leagănă și cilindrul din față. La final, șase plăci una după alta */
  {th: 'works', cones: 1, it: ['speaker', 'arcade', 'tv', 'plant', 'box', 'box'],
   parts: [
    [['f', 1300], ['plates', 3, 14], ['f', 700], ['w', 960, 8, 8], ['f', 800], ['boom'], ['f', 500]],
    [['f', 600], ['roller', { len: 1000, speed: 170 }], ['f', 1600], ['plates', 5, 16], ['f', 900], ['light', 'luck'], ['f', 500], ['w', 1080, 9, 9], ['f', 600]],
    [['f', 700], ['d', 200, 30], ['f', 400], ['plates', 4, 18], ['f', 400], ['w', 960, 10, 8], ['f', 700], ['roller', { len: 900, speed: 150 }], ['f', 1500], ['plates', 6, 20], ['f', 400], ['d', 200, 32], ['f', 700]],
   ]},
  /* 10. Pana de lumină, pe furtună: între out și on farurile sunt moarte. Drumul se vede doar la fulgere și cât ține scânteia, dacă lovești bordul.
     mix = bucăți amestecate altfel la fiecare cursă, ca să nu poată fi învățate: la gropi încetinești, la rupturi îți iei avânt */
  {th: 'thunder', dark: 372, it: ['lamp', 'disco', 'speaker', 'box', 'bigBox'],
   parts: [
    [['f', 1500], ['out'], ['mix', [['f', 620], ['d', 200, 28]], [['f', 620], ['h', 260, 28]], [['f', 620], ['d', 200, 30]]], ['f', 400], ['on'], ['f', 600]],
    [['f', 600], ['out'], ['mix', [['f', 700], ['gap', 100, 37]], [['f', 620], ['d', 200, 30]], [['f', 620], ['d', 190, 27], ['d', 190, 29]]], ['f', 400], ['on'], ['f', 500], ['w', 640, 19, 3], ['f', 500]],
    [['f', 500], ['out'], ['mix', [['f', 700], ['gap', 116, 40]], [['f', 620], ['d', 200, 32]], [['f', 700], ['gap', 92, 36]], [['f', 620], ['h', 250, 31]], [['f', 620], ['d', 190, 30], ['d', 190, 31]]], ['f', 400], ['on'], ['f', 900], ['light'], ['f', 600]],
   ]},
  /* 11. Drumul cel lung: câte puțin din toate, de noaptea până răsare soarele. sleepy = șoferul adoarme: când îi cad pleoapele claxonezi, altfel piciorul rămâne pe gaz.
     first = când îi e somn prima dată, calm și last = pauza dintre ele la început și la sfârșit, în secunde */
  {th: 'longhaul', dark: 400, sleepy: { first: 7, calm: 9, last: 5.5 }, sunrise: 1, speed: 1, cones: 1, it: ['sofa', 'washer', 'tv', 'arcade', 'box', 'box', 'box'],
   parts: [
    [['f', 1500], ['d', 200, 28], ['f', 900], ['plates', 4, 16], ['f', 900], ['h', 260, 26], ['f', 900], ['boom'], ['f', 500]],
    [['f', 600], ['bridge', 760, 28, 1], ['f', 700], ['roller', { len: 900, speed: 165 }], ['f', 1450], ['w', 840, 19, 4], ['f', 600], ['d', 200, 31], ['f', 700]],
    [['f', 800], ['gap', 120, 40], ['f', 700], ['cam', 760, 60, 15, 'w', 4], ['f', 1200], ['lift', 5], ['f', 900], ['r', 620, 150], ['d', 200, 32], ['f', 160], ['d', 200, 32], ['f', 800], ['light', 'luck'], ['f', 500]],
   ]},
  /* 12. Pianul de concert: pe roți, alunecă la gaz și la frână și cântă la fiecare groapă. La final, treptele sălii de concert */
  {th: 'gala', finish: 'concert', it: ['grandPiano', 'speaker', 'disco', 'vase'],
   parts: [
    [['f', 1600], ['d', 220, 22], ['f', 900], ['r', 640, 100], ['f', 900], ['h', 280, 22], ['f', 800], ['light'], ['f', 500]],
    [['f', 700], ['boom'], ['f', 600], ['bridge', 760, 28, 1], ['f', 700], ['w', 840, 17, 4], ['f', 600], ['r', 640, -140], ['f', 400], ['light', 'luck'], ['f', 700]],
    [['f', 600], ['plates', 4, 14], ['f', 600], ['r', 640, -130], ['f', 600], ['light', 'luck'], ['f', 600], ['d', 200, 28], ['f', 300], ['d', 200, 30], ['f', 600], ['w', 840, 19, 4], ['f', 400], ['r', 260, 50], ['f', 160], ['r', 260, 50], ['f', 160], ['r', 260, 50], ['f', 800]],
   ]},

  /* ---------- Zona 3: Pădurile ----------
     finish = ce te așteaptă la sosire: 'grandma' (casa bunicii) sau 'lodge' (cabana pădurarilor) */
  /* 13. Dealul cu brazi: camionul lung de lemne și urcări tot mai abrupte. Casa bunicii e chiar în vârf */
  {th: 'woods', finish: 'grandma', it: ['log', 'log', 'trunk', 'trunk', 'stump'],
   parts: [
    [['f', 800], ['r', 600, 130], ['f', 500], ['r', 600, -130], ['f', 500], ['r', 560, 160], ['f', 500]],
    [['f', 400], ['r', 560, 180], ['h', 260, 26], ['f', 300], ['r', 620, -200], ['w', 800, 22, 4], ['f', 700], ['boom'], ['f', 300], ['r', 540, 185], ['f', 500]],
    [['f', 400], ['r', 480, 160], ['w', 880, 24, 4], ['r', 520, 170], ['f', 200], ['d', 220, 34], ['d', 220, 34], ['r', 560, 200], ['f', 300]],
   ]},
  /* 14. Podul vechi, pe furtună: se lasă sub tine; dacă stai pe el sau gonești, cedează, iar rafalele îți smulg marfa. La final, podul cu scânduri lipsă */
  {th: 'gale', wind: 1, gusts: { first: 6, calm: 6.5, last: 4 }, it: ['planks', 'beehive', 'beehive', 'stump', 'trunk', 'trunk'],
   parts: [
    [['f', 1000], ['bridge', 660, 26, 0], ['f', 700], ['d', 220, 28], ['f', 600]],
    [['f', 700], ['bridge', 860, 36, 1], ['f', 500], ['r', 500, 100], ['h', 240, 30], ['r', 500, -100], ['w', 640, 21, 3], ['f', 500]],
    [['f', 700], ['bridge', 900, 36, 2], ['f', 200], ['w', 640, 22, 3], ['f', 200], ['bridge', 1350, 50, 3], ['f', 600]],
   ]},
  /* 15. Trec mistreții: claxonezi din timp sau aștepți. La final, scroafa încăpățânată, după coborâre */
  {th: 'glade', it: ['beehive', 'beehive', 'log', 'trunk', 'trunk', 'stump'],
   parts: [
    [['f', 1200], ['sheep', { n: 3 }], ['f', 900], ['h', 280, 24], ['f', 600], ['d', 220, 28], ['f', 600]],
    [['f', 600], ['d', 220, 26], ['d', 220, 28], ['f', 500], ['boom'], ['f', 300], ['w', 640, 17, 3], ['f', 700], ['sheep', { n: 5 }], ['f', 600], ['bridge', 700, 30, 1], ['f', 600], ['d', 220, 30], ['f', 500]],
    [['f', 800], ['sheep', { n: 3, ram: true }], ['f', 700], ['r', 520, 130], ['f', 200], ['r', 620, -130], ['w', 640, 20, 3], ['f', 700], ['sheep', { n: 5, ram: true }], ['f', 700]],
   ]},
  /* 16. Butucii: valuri mari de deal, iar marfa e rotundă */
  {th: 'redleaf', it: ['trunk', 'trunk', 'trunk', 'trunk', 'trunk', 'trunk', 'trunk', 'trunk', 'trunk', 'trunk', 'trunk', 'trunk'],
   parts: [
    [['f', 1000], ['h', 640, 72], ['f', 600], ['h', 580, 78], ['h', 580, 78], ['f', 700]],
    [['f', 400], ['h', 540, 84], ['h', 540, 84], ['f', 450], ['w', 840, 23, 4], ['f', 800], ['boom'], ['f', 350], ['h', 520, 84], ['f', 500]],
    [['f', 400], ['h', 540, 86], ['h', 520, 88], ['h', 500, 90], ['f', 300], ['r', 700, -160], ['h', 500, 92], ['h', 500, 92], ['f', 700], ['sheep', { n: 4 }], ['f', 500]],
   ]},
  /* 17. Ruptura: rampe peste râpe tot mai late. Prea încet cazi; după aterizare trebuie să frânezi */
  {th: 'canyon', it: ['canoe', 'log', 'stump', 'trunk', 'trunk'],
   parts: [
    [['f', 1100], ['gap', 70, 30], ['f', 700], ['h', 260, 26], ['f', 700]],
    [['f', 800], ['gap', 115, 38], ['f', 240], ['w', 660, 25, 3], ['f', 600], ['d', 220, 31], ['f', 500]],
    [['f', 800], ['gap', 132, 42], ['f', 420], ['d', 220, 34], ['d', 220, 36], ['f', 700], ['gap', 138, 44], ['f', 240], ['w', 660, 25, 3], ['f', 300]],
   ]},
  /* 18. Totemul: înalt, se clatină la gaz și la frână. Toată pădurea, apoi cabana */
  {th: 'amber', finish: 'lodge', it: ['totem', 'planks', 'stump', 'stump'],
   parts: [
    [['f', 1000], ['h', 280, 18], ['f', 800], ['r', 700, 110], ['f', 300], ['r', 700, -110], ['f', 700], ['boom'], ['f', 400]],
    [['f', 700], ['sheep', { n: 4 }], ['f', 800], ['bridge', 860, 30, 1], ['f', 500], ['w', 600, 13, 3], ['f', 450]],
    [['f', 500], ['r', 620, 160], ['f', 250], ['h', 280, 22], ['r', 700, -160], ['f', 500], ['bridge', 800, 34, 1], ['f', 800], ['sheep', { n: 4, ram: true }], ['f', 700]],
   ]},

  /* ---------- Zona 4: Iarna ----------
     finish: 'fisher' (cabana de pescar), 'square' (piața cu brad), 'palace' (palatul de gheață) */
  /* 19. Prima zăpadă: șenilata; marfa alunecă la fiecare gaz și frână. La final, pârtia */
  {th: 'winter', slip: 1, it: ['sled', 'snowman', 'bauble', 'gift', 'gift'],
   parts: [
    [['f', 1100], ['h', 280, 20], ['f', 700], ['r', 700, 80], ['f', 500], ['r', 700, -80], ['f', 700], ['boom'], ['f', 500]],
    [['f', 700], ['light', 'luck'], ['f', 600], ['d', 220, 25], ['f', 500], ['w', 640, 16, 3], ['f', 400], ['r', 620, 130], ['f', 500]],
    [['f', 800], ['light'], ['f', 500], ['r', 560, 60], ['f', 200], ['r', 760, -170], ['h', 260, 24], ['r', 700, -120], ['w', 840, 23, 4], ['d', 200, 29], ['f', 500]],
   ]},
  /* 20. Pisica: stă pe cabină; claxonezi în zona verde și ea sare după pasăre. cat = câte trebuie prinse din 5 */
  {th: 'frost', cat: 4, it: ['sled', 'fishBox', 'bauble', 'gift'],
   parts: [
    [['f', 1500], ['birds'], ['f', 900], ['h', 260, 24], ['f', 500], ['w', 640, 18, 3], ['f', 600]],
    [['f', 600], ['r', 560, 120], ['f', 200], ['h', 240, 26], ['r', 560, -120], ['f', 500], ['d', 200, 30], ['f', 900], ['birds'], ['f', 700], ['boom'], ['f', 900], ['birds'], ['f', 500]],
    [['f', 700], ['w', 840, 22, 4], ['f', 750], ['birds'], ['f', 350], ['r', 480, -110], ['d', 200, 32], ['d', 200, 32], ['f', 850], ['birds'], ['f', 300], ['h', 240, 30], ['f', 400]],
   ]},
  /* 21. Lacul înghețat: după gheață e apă, iar podul coboară abia peste câteva secunde. Cine nu a încetinit din timp cade */
  {th: 'lake', cp: 1, finish: 'fisher', it: ['fishBox', 'fishBox', 'sled', 'snowman'],
   parts: [
    [['f', 1200], ['ice', 760], ['s', 120], ['lift', 5.6], ['f', 600], ['h', 260, 25], ['f', 600]],
    [['f', 800], ['ice', 860], ['s', 40], ['lift', 6], ['f', 700], ['ice', 840, 22, 'w', 4], ['d', 200, 32], ['d', 200, 32], ['f', 500]],
    [['f', 500], ['r', 500, 130], ['f', 400], ['ice', 800, -130], ['ice', 460, 22, 'w', 2], ['s', 40], ['lift', 6.6], ['f', 600], ['ice', 860], ['s', 40], ['lift', 6.2], ['f', 150], ['d', 200, 32], ['f', 400]],
   ]},
  /* 22. Bulgărele: trei urmăriri, tot mai rapide. Nu te poți opri, dar marfa ușoară sare din camion */
  {th: 'peaks', it: ['sled', 'gift', 'gift', 'gift', 'fishBox'],
   parts: [
    [['f', 1300], ['ball', { len: 1900, speed: 330 }], ['f', 700], ['h', 260, 20], ['f', 1000]],
    [['f', 600], ['ball', { len: 2700, speed: 355 }], ['f', 400], ['w', 640, 19, 3], ['f', 400], ['d', 200, 28], ['f', 500], ['h', 240, 24], ['f', 700]],
    [['f', 500], ['r', 520, 120], ['f', 600], ['ball', { len: 3500, speed: 380 }], ['f', 350], ['r', 700, -170], ['w', 840, 20, 4], ['f', 300], ['d', 200, 28], ['d', 200, 28], ['h', 240, 24], ['r', 500, 70], ['f', 700]],
   ]},
  /* 23. Bradul, pe viscol: lung, iese din camion și se leagănă pe trepte și la fiecare rafală */
  {th: 'xmas', cp: 1, wind: 1, gusts: { first: 6.5, calm: 6, last: 3.6, force: 1.15 }, finish: 'square', it: ['tree', 'gift', 'bauble'],
   parts: [
    [['f', 1100], ['r', 260, 48], ['f', 500], ['r', 260, -48], ['f', 700], ['d', 220, 26], ['f', 800], ['boom'], ['f', 400]],
    [['f', 500], ['r', 240, 52], ['f', 170], ['r', 240, 52], ['f', 170], ['r', 240, 52], ['f', 800], ['light', 'luck'], ['f', 500], ['ice', 620], ['f', 400], ['r', 560, -156], ['f', 500]],
    [['f', 500], ['h', 340, 46], ['h', 340, 46], ['f', 700], ['light', 'luck'], ['f', 500], ['r', 500, 160], ['f', 250], ['r', 250, -52], ['f', 170], ['r', 250, -52], ['f', 170], ['r', 250, -56], ['f', 200], ['w', 660, 18, 3], ['f', 400]],
   ]},
  /* 24. Lebăda de gheață: se topește, mai ales lângă focuri. Gheață, focuri și bulgărele, apoi palatul */
  {th: 'aurora', cp: 1, slip: 1, finish: 'palace', it: ['swan', 'gift', 'gift', 'fishBox'],
   parts: [
    [['f', 1100], ['warm', 700], ['f', 700], ['h', 280, 19], ['f', 500], ['d', 220, 23], ['f', 600]],
    [['f', 600], ['warm', 880, 15, 'w', 4], ['f', 700], ['ice', 700], ['d', 220, 25], ['f', 700]],
    [['f', 600], ['r', 560, 110], ['f', 300], ['ball', { len: 2300, speed: 310 }], ['f', 500], ['r', 620, -110], ['h', 260, 23], ['f', 700], ['warm', 1100, 16, 'w', 5], ['f', 600]],
   ]},

  /* ---------- Zona 5: Litoralul ----------
     gusts = rafale: first = când vine prima, calm și last = pauza dintre ele la început și la sfârșit, în secunde. force = cât de tari sunt (1 = obișnuit)
     ferry = cât se leagănă puntea la încărcare. finish: 'hotel', 'lighthouse', 'bar', 'aquarium' */
  /* 25. Patul cu arcuri: amfibia; patul e deja încărcat și aruncă tot ce stă pe el. La final, trambulinele de pe dig */
  {th: 'beach', finish: 'hotel', it: ['bed', 'chest', 'ball', 'cooler', 'cooler'],
   parts: [
    [['f', 1200], ['h', 280, 20], ['f', 700], ['d', 220, 24], ['f', 600], ['w', 640, 13, 3], ['f', 700]],
    [['f', 700], ['boom'], ['f', 350], ['r', 560, 110], ['f', 200], ['h', 260, 26], ['f', 300], ['r', 560, -110], ['f', 500], ['d', 200, 28], ['f', 300], ['d', 200, 28], ['f', 700]],
    [['f', 600], ['w', 1050, 18, 5], ['f', 600], ['gap', 95, 36], ['f', 600], ['h', 260, 29], ['f', 160], ['h', 260, 29], ['f', 500], ['d', 200, 31], ['d', 200, 31], ['f', 600]],
   ]},
  /* 26. Furtuna: rafale anunțate; încetinești cât bate. La final, digul descoperit, cu rafale dese */
  {th: 'storm', wind: 1, gusts: { first: 5, calm: 4.2, last: 1.9, force: 1.55 }, finish: 'lighthouse', it: ['chest', 'umbrella', 'surfboard', 'cooler'],
   parts: [
    [['f', 1900], ['h', 280, 22], ['f', 1200], ['d', 200, 26], ['f', 700]],
    [['f', 700], ['r', 600, 130], ['f', 500], ['w', 640, 19, 3], ['f', 300], ['r', 600, -130], ['f', 700], ['bridge', 860, 30, 1], ['f', 700]],
    [['f', 700], ['h', 260, 28], ['f', 500], ['w', 840, 21, 4], ['f', 400], ['r', 560, 150], ['d', 200, 31], ['f', 300], ['r', 560, -150], ['d', 200, 32], ['f', 700], ['pontoon', 900, 20], ['f', 700]],
   ]},
  /* 27. Feribotul: încarci pe puntea care se leagănă, apoi treci pontoane care plutesc */
  {th: 'harbor', ferry: 0.11, it: ['chest', 'aquarium', 'cooler', 'cooler', 'deckchair', 'surfboard'],
   parts: [
    [['f', 1300], ['pontoon', 1000, 20], ['f', 900], ['boom'], ['f', 500], ['h', 260, 22], ['f', 700]],
    [['f', 700], ['light', 'luck'], ['f', 700], ['pontoon', 1300, 27], ['f', 600], ['d', 200, 30], ['f', 1100], ['lift', 5], ['f', 500]],
    [['f', 600], ['pontoon', 1600, 31], ['f', 260], ['r', 520, 120], ['d', 200, 31], ['r', 520, -120], ['f', 500], ['pontoon', 1000, 34], ['f', 600]],
   ]},
  /* 28. Nisipul: dacă mergi încet te afunzi, dacă mergi tare zboară șezlongurile. La final, dunele mari */
  {th: 'dunes', finish: 'bar', it: ['chest', 'deckchair', 'deckchair', 'surfboard', 'ball'],
   parts: [
    [['f', 1500], ['sand', 1300, 14, 'w', 4], ['f', 900], ['h', 260, 24], ['f', 800]],
    [['f', 600], ['sand', 1150, 33, 'w', 4], ['f', 700], ['d', 200, 34], ['f', 600], ['sand', 700, 50, 'h'], ['f', 600]],
    [['f', 600], ['sand', 1300, 35, 'w', 5], ['sand', 620, 90, 'h'], ['f', 700], ['d', 200, 38], ['f', 500], ['sand', 560, 80, 'h'], ['sand', 520, 86, 'h'], ['f', 600]],
   ]},
  /* 29. Tunelul jos: linia de la încărcare arată cât de sus ai voie. La final, tunelul cu denivelări */
  {th: 'cliffs', cp: 1, it: ['chest', 'cooler', 'cooler', 'aquarium', 'surfboard', 'deckchair'],
   parts: [
    [['f', 1400], ['tunnel', 700, 184], ['f', 700], ['h', 260, 23], ['f', 800], ['boom'], ['f', 400]],
    [['f', 600], ['r', 600, 130], ['f', 400], ['tunnel', 900, 180, 13, 3], ['f', 500], ['r', 600, -130], ['f', 400], ['d', 200, 30], ['f', 600]],
    [['f', 600], ['w', 840, 21, 4], ['f', 400], ['tunnel', 1250, 177, 16, 5], ['f', 300], ['d', 200, 32], ['d', 200, 32], ['f', 600], ['sand', 700, 20, 'w', 3], ['f', 500], ['tunnel', 700, 177, 17, 3], ['f', 500]],
   ]},
  /* 30. Rezervorul cu rechin: apa se mișcă și trage mașina. Tot litoralul, apoi acvariul */
  {th: 'sunset', cp: 1, tank: 1, finish: 'aquarium', it: ['sharkTank', 'cooler', 'ball'],
   parts: [
    [['f', 1500], ['h', 300, 18], ['f', 900], ['light'], ['f', 800], ['r', 640, 80], ['f', 800], ['boom'], ['f', 400]],
    [['f', 700], ['pontoon', 1100, 17], ['f', 700], ['light', 'luck'], ['f', 600], ['r', 640, -130], ['f', 600], ['w', 640, 20, 3], ['f', 300], ['d', 200, 26], ['f', 600]],
    [['f', 600], ['r', 620, 150], ['f', 600], ['light'], ['f', 500], ['d', 220, 29], ['r', 620, -150], ['f', 500], ['sand', 900, 21, 'w', 3], ['f', 500], ['pontoon', 1200, 21], ['f', 700]],
   ]},
];
/* Cât de rău e drumul (1 = cum e scris mai sus, 1.2 = gropile și movilele cu 20% mai mari) și timpul pentru 3 stele, în secunde.
   Vrei un nivel mai ușor? Scade prima cifră sau crește-o pe a doua. Ordinea: nivelurile 1-30 */
const TUNE = [
  [1.1, 51], [0.58, 52], [0.72, 83], [1.55, 80], [0.73, 67], [0.8, 66],
  [1.33, 83], [1.58, 86], [1.31, 97], [1.9, 85], [0.98, 87], [0.64, 96],
  [2, 61], [2.6, 65], [2.5, 61], [1.1, 58], [2.7, 54], [4.2, 58],
  [2, 64], [2.4, 62], [1.94, 71], [1.15, 49], [1.36, 75], [2, 58],
  [2.6, 67], [3.2, 96], [3, 70], [1.16, 51], [1, 82], [3.6, 93],
];
TUNE.forEach(([rough, target], i) => Object.assign(LV[i], { rough, target }));
/* Unde lucrezi cu macaraua (yard.js): pick = primești marfă în plus, block = un obstacol de aruncat. Cifra = la ce parte din drum;
   se mută singură în cel mai apropiat loc drept și liniștit */
const CRANES = {
  2: { pick: 0.3 }, 3: { block: 0.45 }, 4: { block: 0.4 }, 5: { pick: 0.25, block: 0.6 }, 6: { block: 0.5 },
  7: { pick: 0.5 }, 8: { block: 0.55 }, 9: { pick: 0.3, block: 0.7 }, 10: { pick: 0.5 }, 11: { block: 0.35, pick: 0.65 }, 12: { pick: 0.4 },
  13: { block: 0.4 }, 14: { pick: 0.35 }, 15: { block: 0.45, pick: 0.7 }, 16: { block: 0.5 }, 17: { pick: 0.5 }, 18: { block: 0.45 },
  19: { pick: 0.4 }, 20: { block: 0.35 }, 21: { pick: 0.35 }, 22: { block: 0.12 }, 23: { block: 0.35 },
  25: { pick: 0.4 }, 26: { block: 0.35 }, 27: { pick: 0.4, block: 0.7 }, 28: { block: 0.4 }, 29: { pick: 0.35 }, 30: { block: 0.3, pick: 0.6 },
};
for (const n in CRANES) LV[n - 1].cranes = Object.entries(CRANES[n]);
/* Ce îmbunătățiri ajută cel mai mult la fiecare nivel, măsurat cu 10 curse simulate pentru fiecare. Apar ca sfat la încărcare (kit.js) */
const HELPS = [
  'mat wall', 'mat susp', 'mat wall', 'mat wall', 'mat wall', 'mat susp',
  'mat eng', 'brk susp', 'susp wall', 'susp wall', 'mat susp', 'mat brk',
  'wall mat', 'wall mat', 'susp mat', 'wall susp', 'wall susp', 'mat susp',
  'susp eng', 'susp wall', 'susp eng', 'susp wall', 'wall susp', 'susp wall',
  'mat susp', 'susp mat', 'susp wall', 'wall mat', 'brk wall', 'susp brk',
];
HELPS.forEach((q, i) => (LV[i].helps = q.split(' ')));
/* la nivelurile acestea dealurile sunt mai line sau mai abrupte decât ar cere locul lor în joc (1 = normal) */
const GENTLE = { 11: 0.85, 12: 0.6, 13: 0.45, 18: 1.4, 19: 0.85, 21: 0.75, 23: 0.62, 26: 0.8, 30: 1.15 };
for (const n in GENTLE) LV[n - 1].gentle = GENTLE[n];

/* ---------- zonele ----------
   Câte 6 niveluri. Fiecare zonă are mașina ei, din config.js */
const PER_ZONE = 6;
const RIGS = ['city', 'night', 'forest', 'winter', 'coast'];
const zoneOf = (i) => Math.floor(i / PER_ZONE);
const rigOf = (level) => RIGS[Math.max(0, zoneOf(LV.indexOf(level)))] || 'city';

/* ---------- drumul: înălțimi din 4 în 4 pixeli ---------- */
const PRE = 700;
const HILLS = CONFIG.hills,
  WINTER = CONFIG.winter,
  COAST = CONFIG.coast,
  NIGHT = CONFIG.night;
/* bridges, gaps și flocks = poduri, rupturi și turme (hills.js)
   ['s', lungime] = drum drept care nu se lungește singur și nu are semn
   ice, warm, birds, balls, lifts = gheață, focuri, păsări, bulgări și poduri mobile (winter.js)
   pontoons, sand, tunnels = pontoane, nisip și tuneluri joase (coast.js)
   hogs, cams, plates, rollers, outs = arici, radare, plăci de metal, cilindri și locuri unde se sting farurile (night.js) */
const newRoute = () => ({ goal: 1, stops: [], lights: [], cps: [], signs: [], mud: [], pits: 0, bridges: [], gaps: [], flocks: [], ice: [], warm: [], birds: [], balls: [], lifts: [], pontoons: [], sand: [], tunnels: [], hogs: [], cams: [], plates: [], rollers: [], outs: [], booms: [], picks: [], blocks: [] });
let hs = [],
  roadLen = 0,
  route = newRoute();
const cosBump = (u) => (1 - Math.cos(2 * Math.PI * u)) / 2;
/* rough = cât de rău e drumul la nivelul acesta: movilele, gropile și denivelările se înmulțesc cu el (vezi ROUGH) */
let rough = 1,
  steep = 9; // cât de abrupte pot fi dealurile: crește de la primul nivel la ultimul (config.js, hills.steep)
/* înălțimea unei bucăți de drum la partea t (de la 0 la 1) din ea */
function pieceY(k, t, a, n) {
  if (rough !== 1 && (k === 'h' || k === 'd' || k === 'w')) a *= rough;
  if (k === 'h') return a * cosBump(t);
  if (k === 'd') return -a * cosBump(t);
  if (k === 'r') return a * t * t * (3 - 2 * t);
  if (k === 'w') return a * cosBump(t * n);
  if (k === 'k') return t < 0.86 ? a * Math.pow(t / 0.86, 1.8) : a * (1 - (t - 0.86) / 0.14);
  return 0;
}
/* pune o bucată la capătul drumului; dă înapoi înălțimea la care s-a ajuns */
function addPiece(base, k, len, a = 0, n = 1) {
  /* dealurile nu sunt mai abrupte decât poate ține marfa la nivelul acesta */
  if (k === 'r') a = Math.max(-steep * len / 1.5, Math.min(steep * len / 1.5, a));
  const m = Math.round(len / 4);
  if (k === 'd' && route.pits++ % CONFIG.look.mudEvery === 0) {
    /* pe fundul unora dintre gropi stă noroi; adâncimea lui e cel mult 11. Doar pentru desen */
    const x = hs.length * 4 - PRE,
      down = a * rough,
      deep = Math.min(11, down * 0.4),
      u = Math.acos(1 - 2 * (1 - deep / down)) / (2 * Math.PI);
    route.mud.push({ a: x + len * u, b: x + len * (1 - u), top: base - down + deep });
  }
  for (let i = 0; i < m; i++) hs.push(base + pieceY(k, i / m, a, n));
  return k === 'r' ? base + a : base;
}
/* cât loc ocupă o ruptură: rampa, golul și coborârea de după */
const GAP = CONFIG.hills.gap;
const CROSS_WIDE = 260; // drumul drept de la trecerea cu tren
const pieceLen = ([k, v]) => (k === 'boom' ? CROSS_WIDE : MARKS.includes(k) ? 0 : k === 'lift' ? LIFT_WIDE : k === 'plates' ? v * NIGHT.plates.gap : k === 'gap' ? GAP.ramp + v + GAP.landing : v);
/* podul mobil: un gol cu apă, care se umple când coboară podul */
const LIFT_WIDE = 240;
function addLift(base, wait) {
  const a = hs.length * 4 - PRE;
  for (let i = 0; i < LIFT_WIDE / 4; i++) hs.push(i ? base - HILLS.depth * 2 : base);
  const q = { a, b: a + LIFT_WIDE, top: base, land: base, lift: true, wait, t: 0, up: 1, done: false };
  route.gaps.push(q);
  route.lifts.push(q);
}
function addGap(base, wide, rise) {
  const land = base + rise * GAP.landShare,
    put = (len, y) => {
      const m = Math.round(len / 4);
      for (let i = 0; i < m; i++) hs.push(y((i + 1) / m));
    };
  put(GAP.ramp, (t) => base + rise * Math.pow(t, 1.7));
  const a = hs.length * 4 - PRE - 4;
  put(wide, () => base - HILLS.depth * 2);
  const b = hs.length * 4 - PRE;
  put(GAP.landing, (t) => land + (base - land) * t * t * (3 - 2 * t));
  route.gaps.push({ a, b, top: base + rise, land });
}
function addBridge(base, len, sag, holes) {
  const a = hs.length * 4 - PRE,
    q = { a, b: a + Math.round(len / 4) * 4, top: base, land: base, sag, holes: [], s: 0, v: 0, stress: 0, broken: 0 };
  addPiece(base, 'f', len);
  /* unde lipsesc scânduri, roata cade puțin */
  for (let i = 0; i < holes; i++) {
    const mid = a + (len * (i + 1)) / (holes + 1),
      w = HILLS.bridge.hole;
    for (let x = Math.round((mid - w / 2) / 4) * 4; x < mid + w / 2; x += 4) hs[(x + PRE) / 4] -= HILLS.bridge.holeDeep * cosBump((x - mid) / w + 0.5);
    q.holes.push(mid);
  }
  route.bridges.push(q);
}
function buildRoad(level) {
  hs = Array(PRE / 4).fill(0);
  route = newRoute();
  rough = 1;
  if (level.endless) return endlessRoad(); // crește singur, vezi endless.js
  rough = level.rough || 1;
  const [from, to] = HILLS.steep;
  steep = level.parts ? (from + ((to - from) * Math.max(0, LV.indexOf(level))) / (LV.length - 1)) * (level.gentle || 1) : 9;
  const base = level.parts ? newRoad(level) : oldRoad(level);
  rough = 1;
  steep = 9;
  for (let i = 0; i < 500; i++) hs.push(base);
}

/* drumurile din prototip: scurtate, lungite și înălțate după formula veche */
function oldRoad(level) {
  const { bumpStart, bumpPerLevel, bumpMaxLevel } = CONFIG.road;
  const hard = level.old ? bumpStart + Math.min(level.old, bumpMaxLevel) * bumpPerLevel : 1;
  const pieces = level.old ? [...level.r.slice(0, -1), ...level.r.slice(1, -1).reverse(), ['f', 500]] : level.r;
  let base = 0;
  for (let [k, len, a = 0, n = 1] of pieces) {
    if (k === 'h' || k === 'd') {
      len *= 0.72;
      a *= hard;
    }
    if (k === 'w') a *= 1.35 * hard;
    if (k === 'f') len *= 1.25;
    base = addPiece(base, k, len, a, n);
  }
  roadLen = hs.length * 4 - PRE;
  route.goal = roadLen - FINISH;
  return base;
}

/* drumurile noi: 3 părți, care se termină la 35%, 70% și 100%. Nivelurile cu cp au și un checkpoint pe la mijloc */
const MARKS = ['light', 'stop', 'sheep', 'birds', 'ball', 'hogs', 'roller', 'out', 'on', 'boom', 'pick', 'block'];
const roadEnd = () => hs.length * 4 - PRE;
/* pune pe drum o bucată din levels.js; dă înapoi înălțimea la care s-a ajuns */
function layPiece([k, v, a, n, times, reps], base, hazards, stretch = 1) {
  const at = roadEnd;
  const x = at();
  if (k === 'light') {
    route.lights.push({ x, luck: v === 'luck', stays: v === 'stays', color: 'green', red: ROUTE.red, near: ROUTE.lightNear });
    hazards.push({ type: 'light', x0: x, x1: x });
  } else if (k === 'stop') {
    const s = { n: 1, gate: 750, half: ROUTE.stopHalf, ...v, x, count: 0, used: 0, pile: 0, high: 0 };
    s.gate += x;
    route.stops.push(s);
    hazards.push({ type: k, x0: x, x1: x, stop: s });
  } else if (k === 'sheep') {
    route.flocks.push(newFlock(x, v));
    hazards.push({ type: k, x0: x, x1: x });
  } else if (k === 'birds') {
    route.birds.push({ x, done: false, fly: 0 });
    hazards.push({ type: k, x0: x, x1: x });
  } else if (k === 'boom') {
    route.booms.push(newBoom(x, v));
    hazards.push({ type: k, x0: x, x1: x });
    /* cele două șine ies puțin din drum */
    base = addPiece(base, 'f', CROSS_WIDE);
    for (const s of [-RAIL.gauge, RAIL.gauge]) for (let q = -3; q <= 3; q++) hs[Math.round((x + RAIL.at + s + PRE) / 4) + q] += BOOM.bump * cosBump(0.5 + q / 7);
  } else if (k === 'pick' || k === 'block') {
    addCrane(k, x, tour.look, hazards); // doar în Endless Shift; la niveluri le așază placeCranes
  } else if (k === 'ball') {
    route.balls.push(newBall(x, v));
    hazards.push({ type: k, x0: x, x1: x });
  } else if (k === 'hogs') {
    route.hogs.push(newHogs(x, v));
    hazards.push({ type: k, x0: x, x1: x });
  } else if (k === 'roller') {
    route.rollers.push(newRoller(x, v));
    hazards.push({ type: k, x0: x, x1: x + v.len });
  } else if (k === 'out') {
    route.outs.push({ x, end: Infinity, on: false }); // fără semn: farurile pâlpâie înainte
  } else if (k === 'on') {
    route.outs[route.outs.length - 1].end = x;
  } else if (k === 'cam') {
    /* [tip, lungime, limita în km/h, înălțime, forma, repetări] */
    base = addPiece(base, times || 'f', v, n || 0, reps);
    route.cams.push({ a: x, b: at(), limit: a, hit: 0 });
    hazards.push({ type: k, x0: x, x1: at(), limit: a });
  } else if (k === 'plates') {
    base = addPiece(base, 'f', v * NIGHT.plates.gap);
    route.plates.push({ a: x, b: at(), lift: a, tilt: Array(v).fill(0), side: Array(v).fill(0) });
    hazards.push({ type: k, x0: x, x1: at() });
  } else if (k === 'pontoon') {
    base = addPiece(base, 'f', v);
    route.pontoons.push({ a: x, b: at(), base, amp: a });
    hazards.push({ type: k, x0: x, x1: at() });
  } else if (k === 'tunnel') {
    /* [tip, lungime, cât de sus e tavanul, denivelări, câte] */
    base = addPiece(base, n ? 'w' : 'f', v, n || 0, times);
    route.tunnels.push({ a: x, b: at(), base, clear: a });
    hazards.push({ type: k, x0: x, x1: at() });
  } else if (k === 'ice' || k === 'warm' || k === 'sand') {
    /* o bucată de drum obișnuită (shape), dar pe gheață sau printre focuri */
    base = addPiece(base, n || 'r', v, a || 0, times);
    route[k].push({ a: x, b: at() });
    hazards.push({ type: k, x0: x, x1: at() });
  } else if (k === 'lift') {
    addLift(base, v);
    /* semnul stă înainte de gheața dinaintea podului, cât încă mai poți frâna */
    const ice = route.ice[route.ice.length - 1],
      near = ice && x - ice.b < 200;
    hazards.push({ type: k, x0: near ? ice.a : x, x1: at() });
  } else if (k === 'bridge' || k === 'gap') {
    k === 'gap' ? addGap(base, v, a) : addBridge(base, v, a, n);
    hazards.push({ type: k, x0: x, x1: at() });
  } else {
    base = addPiece(base, k, k === 'f' ? v * stretch : v, a, n);
    if (k !== 'f' && k !== 's') hazards.push({ type: k === 'r' ? (a > 0 ? 'up' : 'down') : k, x0: x, x1: at() });
  }
  return base;
}
/* ['mix', a, b, c]: bucățile a, b și c se pun în altă ordine la fiecare cursă */
const shuffled = (part) =>
  part.flatMap((p) =>
    p[0] !== 'mix'
      ? [p]
      : p
          .slice(1)
          .map((q) => [Math.random(), q])
          .sort((a, b) => a[0] - b[0])
          .flatMap(([, q]) => q),
  );
function newRoad(level) {
  const [c1, c2] = ROUTE.parts,
    shares = [c1, c2 - c1, 1 - c2];
  /* cât ține fiecare parte; ultima se măsoară până la livrarea finală */
  const parts = level.parts.map(shuffled);
  const sizes = parts.map((part) => {
    let len = 0,
      flat = 0;
    for (const p of part) {
      const [k, v] = p;
      if (part === parts[2] && k === 'stop') break;
      len += pieceLen(p);
      if (k === 'f') flat += v;
    }
    return { len, flat };
  });
  const total = Math.max(...sizes.map((s, i) => s.len / shares[i]));
  let base = 0;
  const at = roadEnd;
  const hazards = [];
  parts.forEach((part, i) => {
    /* drumul drept se lungește, ca partea să iasă la procentul ei */
    const stretch = 1 + (total * shares[i] - sizes[i].len) / sizes[i].flat;
    let stretched = stretch;
    for (const p of part) {
      base = layPiece(p, base, hazards, stretched);
      if (p[0] === 'stop' && i === 2) stretched = 1; // după livrarea finală drumul nu se mai lungește
    }
  });
  const end = route.stops[route.stops.length - 1];
  route.goal = end ? end.x : at();
  addPiece(base, 'f', FINISH);
  roadLen = at();
  /* semafoarele la noroc: câteva rămân verzi, amestecate altfel la fiecare cursă */
  const lucky = route.lights.filter((l) => l.luck),
    green = Math.round(lucky.length * ROUTE.greenShare);
  lucky
    .map((l) => [Math.random(), l])
    .sort((a, b) => a[0] - b[0])
    .slice(0, green)
    .forEach(([, l]) => (l.stays = true));
  route.hazards = hazards;
  route.cps = level.cp ? [{ x: calmSpot(hazards) }] : [];
  placeCranes(level, hazards);
  route.signs = placeSigns(hazards);
  return base;
}

/* checkpointul: cel mai apropiat loc de mijloc care e drept și departe de pericole */
function calmSpot(hazards) {
  const mid = route.goal * ROUTE.checkpoint;
  const good = (x) => {
    for (let q = x - 150; q <= x + 160; q += 10) if (Math.abs(H(q) - H(x)) > 0.5) return false;
    return (
      hazards.every((h) => {
        const before = h.type === 'sheep' || h.type === 'hogs' ? 700 : (h.type === 'birds' && x < h.x0) || h.type === 'light' || h.type === 'boom' || h.type === 'ice' ? 450 : 200,
          after = h.type === 'stop' ? h.stop.gate - h.x1 + 60 : 180;
        return x < h.x0 - before || x > h.x1 + after;
      }) && route.balls.every((q) => x < q.x - 450 || x > q.end + 400) && route.outs.every((q) => x < q.x - 500 || x > q.end + 300)
    );
  };
  for (let d = 0; d < route.goal * 0.25; d += 20) for (const x of [mid + d, mid - d]) if (good(x)) return x;
  return mid;
}

/* câte un semn înainte de fiecare pericol; pericolele la fel, unul după altul, au un singur semn */
function placeSigns(hazards) {
  const signs = [],
    last = {};
  for (const h of hazards) {
    const p = last[h.type];
    const near = p && h.x0 - p.x1 < 420 && !MARKS.includes(h.type);
    last[h.type] = h;
    if (near) {
      h.sign = p.sign;
      continue;
    }
    let x = h.x0 - ROUTE.signDistance;
    /* niciun semn nu stă într-o ruptură: se mută imediat după ea */
    const hole = route.gaps.find((q) => x > q.a - 30 && x < q.b + 30);
    if (hole) x = hole.b + 30;
    /* nici pe calea ferată */
    const rail = route.booms.find((q) => x > q.x - 80 && x < q.x + CROSS_WIDE);
    if (rail) x = rail.x + (x > rail.x + 90 ? CROSS_WIDE + 20 : -100);
    /* două semne foarte apropiate stau pe același stâlp */
    const pole = signs.find((s) => Math.abs(s.x - x) < 90 && s.list.length < 3);
    h.sign = pole || { x, list: [] };
    if (!pole) signs.push(h.sign);
    h.sign.list.push(h);
  }
  /* nici după un obstacol sau după turnul macaralei */
  for (const s of signs) {
    const q = route.blocks.find((o) => Math.abs(s.x - o.x) < 100),
      p = route.picks.find((o) => s.x > o.x - 60 && s.x < o.x + 190);
    if (q) s.x = q.x + (s.x < q.x ? -110 : 110);
    if (p) s.x = p.x + (s.x < p.x + 65 ? -70 : 200);
  }
  /* un semn nu stă ascuns după un semafor */
  for (const s of signs)
    for (const l of route.lights) if (Math.abs(s.x - l.x) < 65) s.x = l.x + (s.x < l.x + 15 ? -65 : 65);
  return signs;
}
function H(x) {
  const p = (x + PRE) / 4,
    i = Math.floor(p);
  if (i < 0) return hs[0] || 0;
  if (i >= hs.length - 1) return hs[hs.length - 1] || 0;
  const y = hs[i] + (hs[i + 1] - hs[i]) * (p - i);
  return y + (route.bridges.length ? bridgeY(x) : 0) + (route.pontoons.length ? pontoonY(x) : 0) + (route.plates.length ? plateY(x) : 0);
}

/* timpul țintă pentru 3 stele, în secunde */
const par = () => (L.target || roadLen / CONFIG.rewards.targetSpeed);

/* marfa nivelului ca listă de { k, to }; to = la ce oprire se livrează (doar la „Două adrese”) */
const cargoOf = (level) => level.it.map((e) => (Array.isArray(e) ? { k: e[0], to: e[1] } : { k: e }));
