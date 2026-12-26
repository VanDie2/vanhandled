/*
  tailgate.js: peretele din spate. Ține marfa doar până la o anumită înclinare. Dacă mașina se ridică mai tare de atât
  și marfa împinge în el, se rabate și ce e pe podea alunecă afară. După ce mașina se îndreaptă, arcul îl ridică la loc.
  Fiecare treaptă de pereți din garaj îl face mai rezistent. Cifrele sunt în config.js, la gate.
*/
const GATE = CONFIG.gate;
/* a = cât e rabatut, de la 0 (închis) la 1 (jos). press = de cât timp e împins prea tare. calm = de cât timp stă marfa liniștită
   body = peretele din lumea fizică, told = a fost anunțat în cursa asta */
const flap = { open: false, a: 0, press: 0, calm: 0, body: null, told: false };
function flapReset(body) {
  Object.assign(flap, { open: false, a: 0, press: 0, calm: 0, body, told: false });
}
/* cât ține: 0.26 înseamnă o înclinare de vreo 15 grade */
const flapHold = () => GATE.hold + tier('wall') * CONFIG.upgrades.wall.hold;
/* back, gy = cât e trasă marfa spre spate și cât apasă în jos */
function flapStep(back, gy) {
  if (mode !== 'drive') return;
  const push = back / Math.max(gy, G * 0.35);
  flap.a = Math.max(0, Math.min(1, flap.a + (flap.open ? DT / GATE.fall : -DT / GATE.rise)));
  if (!flap.open) {
    const leans = push > flapHold() && gy > 0 && items.some((o) => o.b.bounds.min.x < BED0 + 7);
    flap.press = leans ? flap.press + DT : 0;
    if (flap.press < GATE.after || fin) return;
    flap.open = true;
    flap.calm = 0;
    Composite.remove(eng.world, flap.body);
    Sound.play('clank');
    if (!flap.told) (flap.told = true), toast(tr('gateOpen'), 2.2);
    return;
  }
  /* se închide când drumul e din nou drept și nu mai stă nimic peste el */
  flap.calm = push < GATE.close ? flap.calm + DT : 0;
  if (flap.calm > GATE.stay && !items.some((o) => o.b.bounds.min.x < BED0 + 3)) {
    flap.open = false;
    flap.press = 0;
    Composite.add(eng.world, flap.body);
  }
}
/* cât e deschis nu mai face parte din desenul caroseriei: se rotește în jurul balamalei */
function drawFlap(w) {
  g.save();
  g.translate(BED0 - 4, 5);
  g.rotate(-flap.a * flap.a * 2.1);
  g.translate(4 - BED0, -5);
  backWall(g, w);
  g.restore();
}
