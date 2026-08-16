'use strict';
// ============================================================
// NOVA STRIKE — headless smoke test
// Loads the game scripts in a VM with DOM stubs and drives
// the simulation: waves, boss, death, victory, endless.
// ============================================================
const fs = require('fs');
const path = require('path');
const vm = require('vm');

let failures = 0;
function assert(cond, msg) {
  if (cond) { console.log('  ok  ' + msg); }
  else { console.log('  FAIL ' + msg); failures++; }
}

// ---------------- canvas / ctx stubs ----------------
function makeGradient() { return { addColorStop() {} }; }

function makeCtx2d() {
  const cache = {};
  return new Proxy({}, {
    get(t, prop) {
      if (prop === 'measureText') return () => ({ width: 50 });
      if (prop === 'createLinearGradient' || prop === 'createRadialGradient' || prop === 'createPattern') return makeGradient;
      if (prop === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      if (prop in t) return t[prop];
      if (!cache[prop]) cache[prop] = () => {};
      return cache[prop];
    },
    set(t, prop, v) { t[prop] = v; return true; },
  });
}

function makeCanvasEl() {
  const c = {
    width: 0, height: 0, style: {},
    getContext: () => makeCtx2d(),
    addEventListener() {},
  };
  return c;
}

// ---------------- environment ----------------
const gameCanvas = makeCanvasEl();
let rafCb = null;

const documentStub = {
  hidden: false,
  getElementById: (id) => (id === 'game' ? gameCanvas : null),
  createElement: (tag) => (tag === 'canvas' ? makeCanvasEl() : {}),
  addEventListener() {},
};

const windowStub = {
  innerWidth: 1280,
  innerHeight: 720,
  devicePixelRatio: 1,
  addEventListener() {},
  requestAnimationFrame: (cb) => { rafCb = cb; return 1; },
};

const sandbox = {
  window: windowStub,
  document: documentStub,
  requestAnimationFrame: (cb) => { rafCb = cb; return 1; },
  performance: { now: () => Date.now() },
  localStorage: { getItem: () => null, setItem() {} },
  console,
  Math, JSON, Date, Object, Array, Number, String, Boolean, Promise,
  setTimeout, clearTimeout,
  isNaN, parseFloat, parseInt,
};
sandbox.globalThis = sandbox;
windowStub.localStorage = sandbox.localStorage;

const ctx = vm.createContext(sandbox);

// ---------------- load scripts ----------------
const dir = path.join(__dirname, '..', 'js');
for (const f of ['utils.js', 'audio.js', 'background.js', 'fx.js', 'entities.js', 'waves.js', 'game.js']) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  try {
    vm.runInContext(src, ctx, { filename: f });
    console.log('  loaded ' + f);
  } catch (e) {
    console.log('  LOAD ERROR in ' + f + ': ' + e.stack);
    process.exit(1);
  }
}

const api = sandbox.window.__api;
assert(api, 'window.__api exposed');
assert(api.Game.state === 'title', 'starts in title state');

const DT = 1 / 60;
const ticks = (n) => { for (let i = 0; i < n; i++) api.tick(DT); };

// ============================================================
// 1. start game
// ============================================================
console.log('\n[1] start run');
api.start();
assert(api.Game.state === 'play', 'state is play');
assert(api.Player.alive, 'player alive');
assert(api.Player.lives === 3, 'player has 3 lives');
ticks(60 * 2);
assert(api.Waves.phase === 'wave' || api.Waves.phase === 'wave-intro', 'wave phase running (' + api.Waves.phase + ')');
ticks(60 * 4);
assert(api.Enemies.list.length > 0, 'enemies spawned: ' + api.Enemies.list.length);

// ============================================================
// 2. combat: fire, beam, missiles
// ============================================================
console.log('\n[2] combat systems');
api.Player.ranks.cannon = 4;
api.Player.ranks.beam = 2;
api.Player.ranks.missile = 2;
api.Player.inv = 999; // keep the test player alive
api.setInput({ fire: true, up: false, down: false, left: false, right: false });
api.Player.x = 640; api.Player.y = 360;
ticks(60 * 2);
assert(api.Bullets.p.length > 0, 'cannon bullets fired: ' + api.Bullets.p.length);
assert(api.BEAM.active, 'beam active');
assert(api.Msls.list.length > 0, 'missiles launched: ' + api.Msls.list.length);
api.Player.inv = 0;
api.setInput({ fire: false });

// ============================================================
// 3. wave progression
// ============================================================
console.log('\n[3] wave progression');
// kill everything and clear waves quickly
for (let w = 0; w < 6; w++) {
  api.clearEnemies();
  api.Bullets.e.length = 0;
  ticks(60 * 4);
}
console.log('  waves reached: ' + api.Waves.wave + ' (sector ' + api.Waves.sector + ', phase ' + api.Waves.phase + ')');
assert(api.Waves.wave >= 4 || api.Waves.phase === 'boss-warn' || api.Waves.phase === 'boss', 'advanced through waves (wave ' + api.Waves.wave + ')');

// ============================================================
// 4. boss fight (razor)
// ============================================================
console.log('\n[4] boss: razor');
if (api.Waves.phase === 'boss' || api.Waves.phase === 'boss-warn') {
  ticks(60 * 3);
} else {
  api.spawnBoss('razor');
}
assert(api.Bosses.current !== null, 'boss spawned');
const razor = api.Bosses.current;
ticks(60 * 3); // entry
assert(razor.entry >= 1, 'boss entered');
api.damageBoss(100000);
assert(razor.dying, 'boss dying');
ticks(60 * 3);
assert(api.Bosses.current === null, 'boss removed after death sequence');
assert(api.Game.stats.bosses === 1, 'boss count = ' + api.Game.stats.bosses);
assert(api.Waves.phase === 'sector-clear' || api.Waves.phase === 'victory' || api.Waves.sector === 2, 'sector clear (' + api.Waves.phase + ')');
ticks(60 * 4);
assert(api.Waves.sector === 2, 'advanced to sector 2 (got ' + api.Waves.sector + ')');

// ============================================================
// 5. player death & respawn
// ============================================================
console.log('\n[5] death & respawn');
api.Player.inv = 0;
api.Player.shield = 0;
if (api.Player.alive) { api.Player.lives = 3; } else { ticks(60 * 3); api.Player.lives = 3; }
const livesBefore = api.Player.lives;
api.killPlayer();
assert(!api.Player.alive, 'player dead');
assert(api.Player.lives === livesBefore - 1, 'life lost');
ticks(60 * 3);
assert(api.Player.alive, 'player respawned');

// ============================================================
// 6. leviathan boss
// ============================================================
console.log('\n[6] boss: leviathan');
api.Player.inv = 999; // test focuses on the boss, not survival
api.spawnBoss('levi');
const levi = api.Bosses.current;
ticks(60 * 4);
assert(levi.parts.length === 4, 'levi has 4 parts');
// kill body parts first
api.damageBoss(1); // small damage to main
api.Bosses.damagePart(levi.parts[1], 9999, levi.parts[1].x, levi.parts[1].y);
api.Bosses.damagePart(levi.parts[2], 9999, levi.parts[2].x, levi.parts[2].y);
assert(!levi.parts[1].alive, 'levi segment destroyed');
api.damageBoss(100000);
ticks(60 * 3);
assert(api.Bosses.current === null, 'levi dead');
ticks(60 * 4);
api.Player.inv = 0;

// ============================================================
// 7. aegis boss → victory
// ============================================================
console.log('\n[7] boss: aegis → victory');
api.Player.inv = 999;
api.Player.lives = 3;
api.Waves.sector = 3;
api.Waves.wave = 5;
api.spawnBoss('aegis');
const aegis = api.Bosses.current;
ticks(60 * 3);
// destroy the three modules
for (const mi of [1, 2, 3]) {
  api.Bosses.damagePart(aegis.parts[mi], 99999, aegis.parts[mi].x, aegis.parts[mi].y);
}
assert(aegis.phase === 3, 'aegis reached phase 3 (got ' + aegis.phase + ')');
ticks(60 * 2);
api.damageBoss(100000);
ticks(60 * 3);
assert(api.Bosses.current === null, 'aegis dead');
ticks(60 * 5); // sector-clear banner
assert(api.Waves.phase === 'victory', 'director in victory phase (' + api.Waves.phase + ')');
ticks(60 * 2);
assert(api.Game.state === 'victory', 'game state victory');
api.Player.inv = 0;

// ============================================================
// 8. endless mode
// ============================================================
console.log('\n[8] endless mode');
api.startEndless();
assert(api.Game.state === 'play', 'back in play');
assert(api.Waves.endless, 'endless flag set');
ticks(60 * 5);
assert(api.Waves.phase === 'wave' || api.Waves.phase === 'wave-intro' || api.Waves.phase === 'wave-clear', 'endless wave running (' + api.Waves.phase + ')');
// fast-forward to an endless boss: boss fires when wave 3 completes
api.Waves.wave = 3;
api.Waves.events.length = 0;
api.Waves.t = 0;
api.Waves.ei = 0;
api.clearEnemies();
api.Bullets.e.length = 0;
ticks(60 * 4); // wave end → boss-warn (2.4s) → spawn
if (api.Bosses.current) {
  assert(true, 'endless boss spawned: ' + api.Bosses.current.id);
  api.damageBoss(100000);
  ticks(60 * 7); // death sequence + sector-clear banner
  assert(api.Waves.sector > 3, 'endless sector incremented (got ' + api.Waves.sector + ')');
} else {
  assert(false, 'endless boss did not spawn');
}

// ============================================================
// 9. game over
// ============================================================
console.log('\n[9] game over');
api.start();
api.Player.lives = 1;
api.Player.inv = 0;
api.Player.shield = 0;
api.killPlayer();
ticks(60 * 5); // respawn 1.9s + over-delay 2.0s
assert(api.Game.state === 'over', 'game over state (' + api.Game.state + ')');
ticks(60 * 2);

// ============================================================
// 10. soak: long run with everything firing
// ============================================================
console.log('\n[10] soak test (120s sim)');
api.start();
api.Player.ranks.cannon = 4;
api.Player.ranks.beam = 3;
api.Player.ranks.missile = 3;
api.Player.shield = 4;
api.addLife(); api.addLife();
let err = null;
try {
  for (let i = 0; i < 60 * 120; i++) {
    // jitter the player around, keep firing
    api.Player.y = 360 + Math.sin(i * 0.02) * 200;
    api.Player.x = 400 + Math.sin(i * 0.007) * 200;
    api.setInput({ fire: i % 120 < 80, up: false, down: false, left: false, right: false });
    api.tick(DT);
    // keep player from dying out during soak
    if (api.Player.lives <= 0) api.Player.lives = 3;
  }
} catch (e) {
  err = e;
}
assert(!err, 'no exceptions in 7200 ticks' + (err ? ' — ' + err.stack : ''));
console.log('  final: score=' + api.Game.score + ' sector=' + api.Waves.sector + ' wave=' + api.Waves.wave
  + ' enemies=[' + api.Enemies.list.length + '] eBullets=[' + api.Bullets.e.length + '] pBullets=[' + api.Bullets.p.length
  + '] particles=[' + api.FX.P.length + '] missiles=[' + api.Msls.list.length + ']');
assert(api.Bullets.e.length <= 420, 'enemy bullet cap respected');
assert(api.Bullets.p.length <= 240, 'player bullet cap respected');
assert(api.FX.P.length <= 900, 'particle cap respected');
assert(api.Enemies.list.length < 80, 'enemy count sane');
assert(api.Game.score > 0, 'score accumulated: ' + api.Game.score);

// ============================================================
console.log(failures === 0 ? '\nALL TESTS PASSED' : '\n' + failures + ' FAILURES');
process.exit(failures === 0 ? 0 : 1);
