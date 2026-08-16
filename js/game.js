'use strict';
// ============================================================
// NOVA STRIKE — game.js
// Main loop, state machine, input, HUD, screens.
// ============================================================

const Game = {
  canvas: null, ctx: null,
  view: { dpr: 1, scale: 1, offX: 0, offY: 0 },
  state: 'title',          // title | play | paused | over | victory
  score: 0,
  hiscore: 0,
  newRecord: false,
  combo: 0, comboT: 0, mult: 1, maxMult: 1,
  sector: 1, endless: false,
  time: 0, playTime: 0,
  stats: { shots: 0, hits: 0, enemies: 0, bosses: 0, waves: 0 },
  overT: 0, victT: 0, victShown: false,
  hintT: 10,
  muted: false,
};

// ---------- high score ----------
function loadHi() {
  try { return parseInt(localStorage.getItem('novastrike_hs') || '0', 10) || 0; } catch (e) { return 0; }
}
function saveHi() {
  try { localStorage.setItem('novastrike_hs', String(Game.hiscore)); } catch (e) {}
}

// ============================================================
// CROSS-FILE HOOKS (called by entities.js / waves.js)
// ============================================================
function addScore(v, x, y) {
  const val = Math.round(v * Game.mult);
  Game.score += val;
  if (Game.score > Game.hiscore) {
    Game.hiscore = Game.score;
    Game.newRecord = true;
  }
}
function addFlat(v, x, y) {
  Game.score += v;
  if (Game.score > Game.hiscore) { Game.hiscore = Game.score; Game.newRecord = true; }
}

function onEnemyKilled(e) {
  Game.stats.enemies++;
  Game.combo++;
  Game.comboT = 3;
  const m = Math.min(8, 1 + Math.floor(Game.combo / 4));
  if (m > Game.mult) {
    FX.popup('COMBO x' + m, e.x, e.y - 30, '#ffd166', 15);
  }
  Game.mult = m;
  Game.maxMult = Math.max(Game.maxMult, m);
  addScore(e.score, e.x, e.y);
  if (chance(e.drop)) Pickups.spawn(pickDropType(), e.x, e.y);
}

function onPlayerHit() {
  Game.combo = 0;
  Game.mult = 1;
}

function onPlayerDeath() {
  Game.overT = 2.0;
}

function onBossDefeated(B) {
  Game.stats.bosses++;
  Waves.onBossDefeated();
}

// ============================================================
// STATE TRANSITIONS
// ============================================================
function resetWorld() {
  Player.reset();
  Player.lives = 3;
  Bullets.p.length = 0;
  Bullets.e.length = 0;
  Msls.list.length = 0;
  Enemies.list.length = 0;
  Pickups.list.length = 0;
  Bosses.current = null;
  BEAM.set(false, 0);
  FX.reset();
}

function startGame() {
  resetWorld();
  Game.score = 0;
  Game.newRecord = false;
  Game.combo = 0; Game.mult = 1; Game.maxMult = 1;
  Game.playTime = 0;
  Game.stats = { shots: 0, hits: 0, enemies: 0, bosses: 0, waves: 0 };
  Game.overT = 0; Game.victShown = false;
  Game.hintT = 12;
  Game.endless = false;
  Game.sector = 1;
  Waves.startRun();
  Game.state = 'play';
  Audio.init();
  Audio.setMusic('calm', 1);
  Audio.sfx.click();
}

function startEndless() {
  if (Game.state !== 'victory' && Game.state !== 'play') return;
  Game.endless = true;
  Game.victShown = false;
  Game.state = 'play';
  Waves.sector = 3;
  Waves.wave = 0;
  Waves.endlessWave = 0;
  Waves.enterEndless();
  Audio.setMusic('battle', 3);
  Audio.sfx.click();
}

function toTitle() {
  Game.state = 'title';
  Game.endless = false;
  resetWorld();
  Audio.setMusic('calm', 1);
  Audio.sfx.click();
}

// ============================================================
// INPUT
// ============================================================
function bindInput() {
  const down = (e) => {
    const c = e.code;
    if (c === 'Space' || c.startsWith('Arrow')) e.preventDefault();
    switch (c) {
      case 'KeyW': case 'ArrowUp': Input.up = true; break;
      case 'KeyS': case 'ArrowDown': Input.down = true; break;
      case 'KeyA': case 'ArrowLeft': Input.left = true; break;
      case 'KeyD': case 'ArrowRight': Input.right = true; break;
      case 'Space': case 'KeyJ': Input.fire = true; break;
      case 'Enter':
        if (Game.state === 'title' || Game.state === 'over') startGame();
        else if (Game.state === 'victory') startEndless();
        else if (Game.state === 'paused') Game.state = 'play';
        break;
      case 'KeyP': case 'Escape':
        if (Game.state === 'play') Game.state = 'paused';
        else if (Game.state === 'paused') Game.state = 'play';
        break;
      case 'KeyM':
        Game.muted = Audio.toggleMute();
        break;
      case 'KeyT':
        if (Game.state === 'over' || Game.state === 'victory') toTitle();
        break;
      case 'KeyE':
        if (Game.state === 'victory') startEndless();
        break;
    }
  };
  const up = (e) => {
    switch (e.code) {
      case 'KeyW': case 'ArrowUp': Input.up = false; break;
      case 'KeyS': case 'ArrowDown': Input.down = false; break;
      case 'KeyA': case 'ArrowLeft': Input.left = false; break;
      case 'KeyD': case 'ArrowRight': Input.right = false; break;
      case 'Space': case 'KeyJ': Input.fire = false; break;
    }
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', () => {
    Input.up = Input.down = Input.left = Input.right = Input.fire = false;
    if (Game.state === 'play') Game.state = 'paused';
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && Game.state === 'play') Game.state = 'paused';
  });

  const canvas = Game.canvas;
  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    if (Game.state === 'title' || Game.state === 'over') startGame();
    else if (Game.state === 'victory') startEndless();
    else if (Game.state === 'play') Input.fire = true;
  });
  window.addEventListener('mouseup', () => { Input.fire = false; });
}

// ============================================================
// RESIZE / LETTERBOX
// ============================================================
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  const c = Game.canvas;
  c.width = Math.round(w * dpr);
  c.height = Math.round(h * dpr);
  c.style.width = w + 'px';
  c.style.height = h + 'px';
  const scale = Math.min(w / VW, h / VH);
  Game.view = { dpr, scale, offX: (w - VW * scale) / 2, offY: (h - VH * scale) / 2 };
}

// ============================================================
// VIGNETTE (pre-rendered)
// ============================================================
let vignette = null;
function buildVignette() {
  vignette = makeCanvas(VW, VH);
  const c = vignette.getContext('2d');
  const g = c.createRadialGradient(VW / 2, VH / 2, VH * 0.42, VW / 2, VH / 2, VH * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.55)');
  c.fillStyle = g;
  c.fillRect(0, 0, VW, VH);
}

// ============================================================
// UPDATE
// ============================================================
function updateWorld(dt) {
  Game.playTime += dt;
  Game.sector = Waves.sector;
  Game.endless = Waves.endless;

  Audio.update();
  BG.update(dt);
  Waves.update(dt);

  Player.update(dt);
  Bosses.update(dt);
  Enemies.update(dt);
  Bullets.update(dt);
  Msls.update(dt);
  BEAM.tick(dt);
  Pickups.update(dt);
  FX.update(Game.rdt);

  // combo decay
  if (Game.comboT > 0) {
    Game.comboT -= dt;
    if (Game.comboT <= 0) { Game.combo = 0; Game.mult = 1; }
  }
  // weapon flash decay
  WeaponFlash.cannon = Math.max(0, WeaponFlash.cannon - dt * 1.6);
  WeaponFlash.beam = Math.max(0, WeaponFlash.beam - dt * 1.6);
  WeaponFlash.missile = Math.max(0, WeaponFlash.missile - dt * 1.6);
  WeaponFlash.shield = Math.max(0, WeaponFlash.shield - dt * 1.6);
  if (Game.hintT > 0) Game.hintT -= dt;

  // music mode
  const B = Bosses.current;
  if (B && !B.dying) Audio.setMusic('boss', Game.sector);
  else Audio.setMusic('battle', Game.sector);

  // wave counter stat
  if (Waves.phase === 'wave-intro') {
    // count a wave each time intro begins
    if (!Waves._counted) {
      Waves._counted = true;
      Game.stats.waves++;
    }
  } else {
    Waves._counted = false;
  }

  // victory pending
  if (Waves.phase === 'victory') {
    if (!Game.victShown) { Game.victShown = true; Game.victT = 1.4; }
    Game.victT -= dt;
    if (Game.victT <= 0) {
      Game.state = 'victory';
      saveHi();
      Audio.setMusic('calm', 3);
      FX.flash([120, 255, 200], 0.3);
    }
  }

  // death → game over
  if (Player.lives <= 0 && !Player.alive && Player.respawnT <= 0) {
    Game.overT -= dt;
    if (Game.overT <= 0 && Game.state === 'play') {
      Game.state = 'over';
      saveHi();
      Audio.setMusic('calm', 1);
    }
  }
}

function update(dt) {
  switch (Game.state) {
    case 'title':
      BG.update(dt);
      FX.update(Game.rdt);
      break;
    case 'play':
      updateWorld(dt);
      break;
    case 'paused':
      break;
    case 'over':
    case 'victory':
      // let the world coast
      BG.update(dt);
      FX.update(Game.rdt);
      if (Game.state === 'over') {
        Enemies.update(dt);
        Bosses.update(dt);
        Bullets.update(dt);
        Msls.update(dt);
      }
      break;
  }
}

// ============================================================
// RENDER
// ============================================================
function drawShipIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.drawImage(SPR.player, -40, -26, 80, 52);
  ctx.restore();
}

function drawPips(ctx, x, y, label, rank, max, col, flash) {
  ctx.font = `700 11px ${FONT_U}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(150,180,220,0.6)';
  ctx.fillText(label, x, y + 1);
  for (let i = 0; i < max; i++) {
    const px = x + 66 + i * 24;
    if (i < rank) {
      ctx.fillStyle = col;
      if (flash > 0) {
        ctx.shadowColor = col;
        ctx.shadowBlur = 12 * flash + 6;
      }
      rr(ctx, px, y - 4, 18, 8, 3);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = 'rgba(90,110,150,0.28)';
      rr(ctx, px, y - 4, 18, 8, 3);
      ctx.fill();
    }
  }
}

function drawHUD(ctx) {
  ctx.save();
  // score
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 12px ${FONT_U}`;
  ctx.fillStyle = 'rgba(150,180,220,0.6)';
  ctx.fillText('SCORE', 24, 34);
  ctx.font = `900 26px ${FONT_D}`;
  ctx.fillStyle = '#eef6ff';
  ctx.fillText(fmt(Game.score), 24, 60);
  ctx.font = `600 13px ${FONT_U}`;
  ctx.fillStyle = 'rgba(150,180,220,0.55)';
  ctx.fillText('HI ' + fmt(Game.hiscore), 24, 80);

  // sector / wave (top center)
  const sec = Game.endless ? 3 : Math.min(Game.sector, 3);
  ctx.textAlign = 'center';
  ctx.font = `700 13px ${FONT_U}`;
  const secName = Game.endless
    ? `ENDLESS — SECTOR ${Game.sector}`
    : `${SECTORS[sec - 1].sub} · ${SECTORS[sec - 1].name}`;
  ctx.fillStyle = 'rgba(170,200,240,0.75)';
  ctx.fillText(secName, VW / 2, 30);
  if (Waves.phase === 'wave' || Waves.phase === 'wave-intro') {
    ctx.font = `600 12px ${FONT_U}`;
    ctx.fillStyle = 'rgba(150,180,220,0.5)';
    ctx.fillText(`WAVE ${Waves.wave}${Game.endless ? ' ∞' : ''}`, VW / 2, 48);
  }

  // boss bar
  const B = Bosses.current;
  if (B) {
    let cur = 0, max = 0;
    for (const p of B.parts) { cur += Math.max(0, p.hp); max += p.maxHp; }
    const f = max ? cur / max : 0;
    const bw = 460, bx = VW / 2 - bw / 2, by = 56;
    ctx.font = `700 13px ${FONT_U}`;
    ctx.fillStyle = '#ff8a9a';
    ctx.fillText(Bosses.NAMES[B.id] + (B.phase > 1 ? '  ·  PHASE ' + B.phase : ''), VW / 2, 52);
    ctx.fillStyle = 'rgba(10,16,30,0.8)';
    rr(ctx, bx - 2, by - 2, bw + 4, 12, 5); ctx.fill();
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, '#ff5ad0'); g.addColorStop(1, '#7ff3ff');
    ctx.fillStyle = g;
    if (f > 0.003) { rr(ctx, bx, by, bw * f, 8, 4); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,120,160,0.5)';
    ctx.lineWidth = 1;
    rr(ctx, bx - 2, by - 2, bw + 4, 12, 5); ctx.stroke();
  }

  // right column: combo + lives
  ctx.textAlign = 'right';
  if (Game.mult > 1) {
    const pulse = 1 + Math.sin(Game.time * 9) * 0.06;
    ctx.font = `900 ${Math.round(22 * pulse)}px ${FONT_D}`;
    ctx.fillStyle = '#ffd166';
    ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 10;
    ctx.fillText('x' + Game.mult, VW - 24, 52);
    ctx.shadowBlur = 0;
    ctx.font = `600 11px ${FONT_U}`;
    ctx.fillStyle = 'rgba(255,209,102,0.7)';
    ctx.fillText('COMBO', VW - 24, 66);
  }
  for (let i = 0; i < Math.max(0, Player.lives); i++) {
    drawShipIcon(ctx, VW - 34 - i * 30, 92, 0.32);
  }

  // weapons (bottom left)
  drawPips(ctx, 24, VH - 76, 'CANNON', Player.ranks.cannon, 4, '#7ff3ff', WeaponFlash.cannon);
  drawPips(ctx, 24, VH - 56, 'BEAM', Player.ranks.beam, 3, '#6dffbe', WeaponFlash.beam);
  drawPips(ctx, 24, VH - 36, 'MISSILE', Player.ranks.missile, 3, '#ffb14a', WeaponFlash.missile);
  drawPips(ctx, 24, VH - 16, 'SHIELD', Player.shield, 4, '#6fa8ff', WeaponFlash.shield);

  // control hint (fades)
  if (Game.hintT > 0 && Game.playTime < 20) {
    ctx.globalAlpha = clamp(Game.hintT, 0, 1) * 0.65;
    ctx.textAlign = 'right';
    ctx.font = `600 12px ${FONT_U}`;
    ctx.fillStyle = '#a0b8d8';
    ctx.fillText('WASD MOVE   SPACE FIRE   P PAUSE   M MUTE', VW - 24, VH - 22);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawBossWarnOverlay(ctx) {
  if (Waves.phase !== 'boss-warn') return;
  const pulse = 0.5 + 0.5 * Math.sin(Game.time * 9);
  const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VH * 0.8);
  g.addColorStop(0, 'rgba(255,0,40,0)');
  g.addColorStop(1, `rgba(255,20,50,${0.10 + pulse * 0.12})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VW, VH);
}

function drawCenterText(ctx, y, text, size, col, glow) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${size}px ${FONT_D}`;
  if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 26; }
  ctx.fillStyle = col || '#eef6ff';
  ctx.fillText(text, VW / 2, y);
  ctx.restore();
}

function drawTitle(ctx) {
  const t = Game.time;
  // dim veil
  ctx.fillStyle = 'rgba(4,8,20,0.42)';
  ctx.fillRect(0, 0, VW, VH);

  const inA = clamp((t - 0.2) / 0.6, 0, 1);
  ctx.save();
  ctx.translate(VW / 2, VH * 0.30);
  const sc = 1.18 - 0.18 * easeOutCubic(inA);
  ctx.scale(sc, sc);
  ctx.globalAlpha = inA;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 96px ${FONT_D}`;
  ctx.fillStyle = '#f2f8ff';
  ctx.shadowColor = 'rgba(90,220,255,0.9)';
  ctx.shadowBlur = 34;
  ctx.fillText('NOVA', 0, -34);
  ctx.shadowColor = 'rgba(60,160,255,0.8)';
  const g = ctx.createLinearGradient(0, 20, 0, 100);
  g.addColorStop(0, '#8be9fd');
  g.addColorStop(1, '#3b7bff');
  ctx.fillStyle = g;
  ctx.fillText('STRIKE', 0, 58);
  ctx.shadowBlur = 0;
  // underline
  const uw = 420 * inA;
  ctx.fillStyle = 'rgba(139,233,253,0.8)';
  ctx.fillRect(-uw / 2, 112, uw, 3);
  ctx.fillStyle = 'rgba(139,233,253,0.25)';
  ctx.fillRect(-uw / 2, 118, uw, 1);
  ctx.restore();

  ctx.globalAlpha = inA;
  ctx.textAlign = 'center';
  ctx.font = `600 17px ${FONT_U}`;
  ctx.fillStyle = 'rgba(180,205,240,0.8)';
  ctx.fillText('A  W A V E - B A S E D   A R C A D E   S H O O T E R', VW / 2, VH * 0.30 + 158);
  if (Game.hiscore > 0) {
    ctx.font = `700 16px ${FONT_U}`;
    ctx.fillStyle = 'rgba(255,209,102,0.9)';
    ctx.fillText('HI-SCORE   ' + fmt(Game.hiscore), VW / 2, VH * 0.30 + 190);
  }
  // launch prompt
  if (t > 1.2) {
    const blink = 0.55 + 0.45 * Math.sin(t * 3.4);
    ctx.font = `700 24px ${FONT_D}`;
    ctx.fillStyle = `rgba(139,233,253,${blink})`;
    ctx.fillText('PRESS  ENTER  TO  LAUNCH', VW / 2, VH * 0.62);
  }
  // controls
  ctx.font = `600 13px ${FONT_U}`;
  ctx.fillStyle = 'rgba(150,180,220,0.6)';
  ctx.fillText('WASD / ARROWS  —  MOVE      SPACE / MOUSE  —  FIRE      P  —  PAUSE      M  —  MUTE', VW / 2, VH - 60);
  // decorative ship
  drawShipIcon(ctx, VW * 0.16, VH * 0.62 + Math.sin(t * 1.6) * 8, 0.8);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.font = `600 11px ${FONT_U}`;
  ctx.fillStyle = 'rgba(120,150,190,0.4)';
  ctx.fillText('NOVA STRIKE v1.0', 16, VH - 16);
}

function drawStats(ctx, y) {
  const s = Game.stats;
  const acc = s.shots > 0 ? Math.round(100 * s.hits / s.shots) : 0;
  const rows = [
    ['WAVES CLEARED', String(s.waves)],
    ['ENEMIES DESTROYED', String(s.enemies)],
    ['BOSSES DOWN', String(s.bosses)],
    ['ACCURACY', acc + '%'],
    ['BEST COMBO', 'x' + Game.maxMult],
    ['TIME', fmtTime(Game.playTime)],
  ];
  ctx.font = `600 14px ${FONT_U}`;
  ctx.textAlign = 'center';
  const w = 420;
  rows.forEach((r, i) => {
    const ry = y + i * 26;
    ctx.fillStyle = 'rgba(150,180,220,0.6)';
    ctx.textAlign = 'right';
    ctx.fillText(r[0], VW / 2 - 24, ry);
    ctx.fillStyle = '#eef6ff';
    ctx.textAlign = 'left';
    ctx.fillText(r[1], VW / 2 + 24, ry);
    if (i < rows.length - 1) {
      ctx.strokeStyle = 'rgba(120,150,200,0.12)';
      ctx.beginPath();
      ctx.moveTo(VW / 2 - w / 2, ry + 11);
      ctx.lineTo(VW / 2 + w / 2, ry + 11);
      ctx.stroke();
    }
  });
  ctx.textAlign = 'center';
}

function fmtTime(t) {
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  return m + ':' + String(s).padStart(2, '0');
}

function drawOver(ctx) {
  ctx.fillStyle = 'rgba(10,2,8,0.66)';
  ctx.fillRect(0, 0, VW, VH);
  const t = Game.time;
  drawCenterText(ctx, VH * 0.24, 'GAME OVER', 74, '#ff5a6a', 'rgba(255,60,90,0.8)');
  if (Game.newRecord) {
    const pulse = 0.6 + 0.4 * Math.sin(t * 5);
    ctx.save();
    ctx.globalAlpha = pulse;
    drawCenterText(ctx, VH * 0.24 + 52, 'NEW RECORD', 24, '#ffd166', 'rgba(255,209,102,0.9)');
    ctx.restore();
  }
  ctx.textAlign = 'center';
  ctx.font = `700 15px ${FONT_U}`;
  ctx.fillStyle = 'rgba(200,220,250,0.8)';
  ctx.fillText('FINAL SCORE   ' + fmt(Game.score), VW / 2, VH * 0.24 + (Game.newRecord ? 96 : 60));
  drawStats(ctx, VH * 0.50);
  const blink = 0.5 + 0.5 * Math.sin(t * 3.2);
  ctx.font = `700 20px ${FONT_D}`;
  ctx.fillStyle = `rgba(139,233,253,${0.5 + blink * 0.5})`;
  ctx.fillText('ENTER  —  RETRY          T  —  TITLE', VW / 2, VH - 70);
}

function drawVictory(ctx) {
  ctx.fillStyle = 'rgba(2,10,8,0.6)';
  ctx.fillRect(0, 0, VW, VH);
  const t = Game.time;
  drawCenterText(ctx, VH * 0.22, 'CORE NEUTRALIZED', 64, '#6dffbe', 'rgba(109,255,190,0.8)');
  ctx.textAlign = 'center';
  ctx.font = `600 18px ${FONT_U}`;
  ctx.fillStyle = 'rgba(180,230,210,0.85)';
  ctx.fillText('ALL THREE SECTORS CLEARED — THE BASTION IS SILENT', VW / 2, VH * 0.22 + 48);
  ctx.font = `700 15px ${FONT_U}`;
  ctx.fillStyle = 'rgba(200,220,250,0.8)';
  ctx.fillText('SCORE   ' + fmt(Game.score) + (Game.newRecord ? '   ★ NEW RECORD' : ''), VW / 2, VH * 0.22 + 84);
  drawStats(ctx, VH * 0.46);
  const blink = 0.5 + 0.5 * Math.sin(t * 3.2);
  ctx.font = `700 21px ${FONT_D}`;
  ctx.fillStyle = `rgba(255,209,102,${0.5 + blink * 0.5})`;
  ctx.fillText('ENTER / E  —  CONTINUE INTO ENDLESS MODE', VW / 2, VH - 84);
  ctx.font = `700 14px ${FONT_D}`;
  ctx.fillStyle = `rgba(139,233,253,${0.4 + blink * 0.4})`;
  ctx.fillText('T  —  TITLE', VW / 2, VH - 52);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(4,8,20,0.72)';
  ctx.fillRect(0, 0, VW, VH);
  drawCenterText(ctx, VH * 0.42, 'PAUSED', 58, '#eef6ff', 'rgba(139,233,253,0.7)');
  ctx.textAlign = 'center';
  ctx.font = `600 16px ${FONT_U}`;
  ctx.fillStyle = 'rgba(170,200,240,0.75)';
  ctx.fillText('P / ESC — RESUME          M — MUTE          T — TITLE', VW / 2, VH * 0.42 + 64);
}

function render(rawDt) {
  const ctx = Game.ctx;
  const v = Game.view;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, Game.canvas.width, Game.canvas.height);

  const so = { x: FX.sx, y: FX.sy };
  ctx.setTransform(
    v.scale * v.dpr, 0, 0, v.scale * v.dpr,
    (v.offX + so.x) * v.dpr, (v.offY + so.y) * v.dpr
  );
  ctx.save();
  ctx.beginPath();
  ctx.rect(-so.x, -so.y, VW, VH);
  ctx.clip();

  BG.draw(ctx);

  if (Game.state === 'title') {
    FX.draw(ctx);
    ctx.drawImage(vignette, 0, 0);
    drawTitle(ctx);
    ctx.restore();
    return;
  }

  // world
  Pickups.draw(ctx);
  Enemies.draw(ctx);
  Bosses.draw(ctx);
  Player.draw(ctx);
  Msls.draw(ctx);
  Bullets.draw(ctx);
  BEAM.draw(ctx);
  FX.draw(ctx);
  drawBossWarnOverlay(ctx);
  FX.drawOverlays(ctx);
  ctx.drawImage(vignette, 0, 0);

  // UI
  drawHUD(ctx);
  Waves.drawBanner(ctx);

  if (Game.state === 'paused') drawPaused(ctx);
  else if (Game.state === 'over') drawOver(ctx);
  else if (Game.state === 'victory') drawVictory(ctx);

  ctx.restore();
}

// ============================================================
// MAIN LOOP
// ============================================================
let lastT = 0;
function tick(rawDt) {
  if (Game.state === 'paused') { render(0); return; }
  let dt = rawDt;
  // hit-stop
  if (FX.hitstopT > 0) {
    FX.hitstopT -= dt;
    dt *= 0.06;
  }
  dt *= FX.ts;
  Game.rdt = rawDt; // FX always updates in real time
  Game.time += dt;
  update(dt);
  render(dt);
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = lastT ? clamp((now - lastT) / 1000, 0, 0.05) : 1 / 60;
  lastT = now;
  tick(dt);
}

// ============================================================
// BOOT
// ============================================================
function init() {
  Game.canvas = document.getElementById('game');
  Game.ctx = Game.canvas.getContext('2d');
  Game.hiscore = loadHi();
  BG.init(1);
  buildVignette();
  bindInput();
  resize();
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
}

// test / dev API
window.__api = {
  Game, Player, Waves, Bosses, Enemies, Bullets, Pickups, Msls, BEAM, FX, BG, Audio, Input,
  start: startGame,
  startEndless,
  toTitle,
  tick,
  spawnBoss: (id) => { Waves.phase = 'boss'; Bosses.spawn(id || 'razor'); },
  damageBoss: (amt) => {
    const B = Bosses.current;
    if (B && B.parts[0]) Bosses.damagePart(B.parts[0], amt, B.parts[0].x, B.parts[0].y);
  },
  addLife: () => { Player.lives++; },
  killPlayer: () => Player.takeHit(),
  clearEnemies: () => { Enemies.list.length = 0; },
  setInput: (o) => Object.assign(Input, o),
};

init();
