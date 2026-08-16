'use strict';
// ============================================================
// NOVA STRIKE — entities.js
// Player ship, weapon systems (cannon / beam / missiles),
// bullets, 7 enemy types, 3 multi-phase bosses, pickups.
// ============================================================

const WeaponFlash = { cannon: 0, beam: 0, missile: 0, shield: 0 };

// ============================================================
// SPRITES (pre-rendered at 2x)
// ============================================================
const SPR = {};

function _buildSprites() {
  const S = 2;
  // ---------- player hull (virtual 80x52) ----------
  {
    const c = makeCanvas(160, 104);
    const x = c.getContext('2d');
    const cx = 80, cy = 52;
    const v = (px, py) => [cx + px * S, cy + py * S];
    const hull = () => {
      x.beginPath();
      let p = v(36, 0); x.moveTo(p[0], p[1]);
      p = v(16, -7); x.lineTo(p[0], p[1]);
      p = v(-6, -9); x.lineTo(p[0], p[1]);
      p = v(-22, -13); x.lineTo(p[0], p[1]);
      p = v(-34, -24); x.lineTo(p[0], p[1]);
      p = v(-30, -11); x.lineTo(p[0], p[1]);
      p = v(-40, -9); x.lineTo(p[0], p[1]);
      p = v(-40, -4); x.lineTo(p[0], p[1]);
      p = v(-40, 4); x.lineTo(p[0], p[1]);
      p = v(-40, 9); x.lineTo(p[0], p[1]);
      p = v(-30, 11); x.lineTo(p[0], p[1]);
      p = v(-34, 24); x.lineTo(p[0], p[1]);
      p = v(-22, 13); x.lineTo(p[0], p[1]);
      p = v(-6, 9); x.lineTo(p[0], p[1]);
      p = v(16, 7); x.lineTo(p[0], p[1]);
      x.closePath();
    };
    hull();
    const g = x.createLinearGradient(0, cy - 24 * S, 0, cy + 24 * S);
    g.addColorStop(0, '#eef5fd');
    g.addColorStop(0.5, '#b9c9e2');
    g.addColorStop(1, '#7f95bb');
    x.fillStyle = g; x.fill();
    x.strokeStyle = 'rgba(150,215,255,0.55)'; x.lineWidth = 1.6; x.stroke();
    // canopy
    x.beginPath();
    let q = v(26, 0.5); x.moveTo(q[0], q[1]);
    q = v(12, -4.5); x.lineTo(q[0], q[1]);
    q = v(3, -3.8); x.lineTo(q[0], q[1]);
    q = v(3, 3.8); x.lineTo(q[0], q[1]);
    q = v(12, 4.5); x.lineTo(q[0], q[1]);
    x.closePath();
    const cg = x.createLinearGradient(0, cy - 5 * S, 0, cy + 5 * S);
    cg.addColorStop(0, '#7fe9ff'); cg.addColorStop(1, '#1d7fd6');
    x.fillStyle = cg; x.fill();
    // wing accent chevrons
    x.fillStyle = 'rgba(79,216,255,0.9)';
    for (const d of [-1, 1]) {
      x.beginPath();
      q = v(-33, -22 * d); x.moveTo(q[0], q[1]);
      q = v(-25, -13 * d); x.lineTo(q[0], q[1]);
      q = v(-28, -11.5 * d); x.lineTo(q[0], q[1]);
      q = v(-35, -20 * d); x.lineTo(q[0], q[1]);
      x.closePath(); x.fill();
    }
    // nozzles
    x.fillStyle = '#2a3a55';
    x.fillRect(cx - 46 * S, cy - 7 * S, 12, 8);
    x.fillRect(cx - 46 * S, cy + 3 * S, 12, 8);
    x.fillStyle = '#0d1420';
    x.fillRect(cx - 46 * S, cy - 6 * S, 5, 6);
    x.fillRect(cx - 46 * S, cy + 4 * S, 5, 6);
    SPR.player = c;
  }

  // ---------- drone (44x30) ----------
  {
    const c = makeCanvas(88, 60);
    const x = c.getContext('2d');
    const cx = 44, cy = 30;
    const g = x.createLinearGradient(0, cy - 14 * S, 0, cy + 14 * S);
    g.addColorStop(0, '#5a2a44'); g.addColorStop(1, '#26102a');
    x.fillStyle = g;
    x.beginPath(); x.ellipse(cx, cy + 6, 40, 20, 0, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(255,95,122,0.5)'; x.lineWidth = 1.6; x.stroke();
    x.fillStyle = '#8a3a55';
    x.beginPath(); x.arc(cx, cy - 2, 18, Math.PI, 0); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(255,180,196,0.35)'; x.lineWidth = 1.4;
    x.beginPath(); x.arc(cx, cy - 2, 14, Math.PI * 1.15, Math.PI * 1.7); x.stroke();
    x.fillStyle = 'rgba(255,143,163,0.85)';
    for (const dx of [-20, 0, 20]) { x.beginPath(); x.arc(cx + dx, cy + 16, 3, 0, TAU); x.fill(); }
    SPR.drone = c;
  }

  // ---------- fighter (52x30) ----------
  {
    const c = makeCanvas(104, 60);
    const x = c.getContext('2d');
    const cx = 52, cy = 30;
    const v = (px, py) => [cx + px * S, cy + py * S];
    x.beginPath();
    let p = v(-26, 0); x.moveTo(p[0], p[1]);
    p = v(-14, -6); x.lineTo(p[0], p[1]);
    p = v(8, -7); x.lineTo(p[0], p[1]);
    p = v(26, -14); x.lineTo(p[0], p[1]);
    p = v(20, -2); x.lineTo(p[0], p[1]);
    p = v(26, 0); x.lineTo(p[0], p[1]);
    p = v(20, 2); x.lineTo(p[0], p[1]);
    p = v(26, 14); x.lineTo(p[0], p[1]);
    p = v(8, 7); x.lineTo(p[0], p[1]);
    p = v(-14, 6); x.lineTo(p[0], p[1]);
    x.closePath();
    const g = x.createLinearGradient(0, cy - 14 * S, 0, cy + 14 * S);
    g.addColorStop(0, '#b07a34'); g.addColorStop(1, '#5a3418');
    x.fillStyle = g; x.fill();
    x.strokeStyle = 'rgba(255,184,79,0.5)'; x.lineWidth = 1.6; x.stroke();
    x.fillStyle = 'rgba(255,217,160,0.9)';
    x.beginPath(); x.ellipse(cx - 16, cy - 2, 14, 7, 0, 0, TAU); x.fill();
    SPR.fighter = c;
  }

  // ---------- tank (68x56) ----------
  {
    const c = makeCanvas(136, 112);
    const x = c.getContext('2d');
    const cx = 68, cy = 56;
    const v = (px, py) => [cx + px * S, cy + py * S];
    x.beginPath();
    let p = v(-30, -12); x.moveTo(p[0], p[1]);
    p = v(-18, -26); x.lineTo(p[0], p[1]);
    p = v(16, -24); x.lineTo(p[0], p[1]);
    p = v(30, -10); x.lineTo(p[0], p[1]);
    p = v(30, 10); x.lineTo(p[0], p[1]);
    p = v(16, 24); x.lineTo(p[0], p[1]);
    p = v(-18, 26); x.lineTo(p[0], p[1]);
    p = v(-30, 12); x.lineTo(p[0], p[1]);
    x.closePath();
    const g = x.createLinearGradient(0, cy - 26 * S, 0, cy + 26 * S);
    g.addColorStop(0, '#4a5474'); g.addColorStop(1, '#222940');
    x.fillStyle = g; x.fill();
    x.strokeStyle = 'rgba(176,107,255,0.45)'; x.lineWidth = 2; x.stroke();
    x.strokeStyle = 'rgba(10,14,24,0.5)'; x.lineWidth = 1.4;
    x.beginPath();
    p = v(-16, -8); x.moveTo(p[0], p[1]);
    p = v(24, -8); x.lineTo(p[0], p[1]);
    p = v(-16, 8); x.moveTo(p[0], p[1]);
    p = v(24, 8); x.lineTo(p[0], p[1]);
    x.stroke();
    // barrel
    x.fillStyle = '#333c56';
    x.fillRect(cx - 46 * S, cy - 6 * S, 22 * S, 12 * S);
    x.fillStyle = '#5a6480';
    x.fillRect(cx - 46 * S, cy - 7 * S, 5 * S, 14 * S);
    x.fillStyle = '#8a94b0';
    x.fillRect(cx - 46 * S, cy - 2 * S, 3 * S, 4 * S);
    // rivets
    x.fillStyle = 'rgba(176,107,255,0.4)';
    for (const [dx, dy] of [[-12, -20], [10, -20], [22, 0], [-12, 20], [10, 20]]) {
      x.beginPath(); x.arc(cx + dx * S, cy + dy * S, 2.4, 0, TAU); x.fill();
    }
    SPR.tank = c;
  }

  // ---------- turret (58x50) ----------
  {
    const c = makeCanvas(116, 100);
    const x = c.getContext('2d');
    const cx = 58, cy = 50;
    x.beginPath();
    x.moveTo(cx - 40, cy + 40); x.lineTo(cx + 40, cy + 40);
    x.lineTo(cx + 28, cy + 12); x.lineTo(cx - 28, cy + 12);
    x.closePath();
    x.fillStyle = '#2a3248'; x.fill();
    x.strokeStyle = 'rgba(176,107,255,0.3)'; x.lineWidth = 1.6; x.stroke();
    const g = x.createLinearGradient(0, cy - 34, 0, cy + 14);
    g.addColorStop(0, '#4a567e'); g.addColorStop(1, '#28304a');
    x.fillStyle = g;
    x.beginPath(); x.arc(cx, cy + 12, 34, Math.PI, 0); x.closePath(); x.fill();
    x.strokeStyle = 'rgba(176,107,255,0.4)'; x.stroke();
    x.fillStyle = 'rgba(255,177,74,0.9)';
    x.beginPath(); x.arc(cx - 12, cy - 2, 4, 0, TAU); x.fill();
    x.beginPath(); x.arc(cx + 12, cy - 2, 4, 0, TAU); x.fill();
    SPR.turret = c;
  }

  // ---------- carrier (100x64) ----------
  {
    const c = makeCanvas(200, 128);
    const x = c.getContext('2d');
    const cx = 100, cy = 64;
    for (const d of [-1, 1]) {
      x.beginPath();
      x.moveTo(cx - 76 * 1, cy - 16 * d);
      x.lineTo(cx + 20 * S, cy - 60 * d);
      x.lineTo(cx + 80, cy - 48 * d);
      x.lineTo(cx + 68, cy - 12 * d);
      x.closePath();
      x.fillStyle = '#3a3552'; x.fill();
      x.strokeStyle = 'rgba(255,90,60,0.35)'; x.lineWidth = 1.6; x.stroke();
    }
    const g = x.createLinearGradient(0, cy - 26, 0, cy + 26);
    g.addColorStop(0, '#4a4568'); g.addColorStop(1, '#2a2742');
    x.fillStyle = g;
    x.beginPath(); x.ellipse(cx, cy, 60, 26, 0, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(255,120,90,0.4)'; x.lineWidth = 1.6; x.stroke();
    x.fillStyle = '#141126';
    x.fillRect(cx - 28, cy + 14, 48, 14);
    x.strokeStyle = 'rgba(255,90,60,0.5)';
    x.strokeRect(cx - 28, cy + 14, 48, 14);
    x.fillStyle = 'rgba(255,90,60,0.8)';
    for (const [dx, dy] of [[-60, -20], [20, -40], [52, -32], [60, 20]]) {
      x.beginPath(); x.arc(cx + dx, cy + dy, 3, 0, TAU); x.fill();
    }
    SPR.carrier = c;
  }

  // ---------- miner (32x32) ----------
  {
    const c = makeCanvas(64, 64);
    const x = c.getContext('2d');
    const cx = 32, cy = 32;
    const g = x.createRadialGradient(cx - 6, cy - 6, 2, cx, cy, 24);
    g.addColorStop(0, '#8a5426'); g.addColorStop(1, '#3a2010');
    x.fillStyle = g;
    x.beginPath(); x.arc(cx, cy, 24, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(255,177,74,0.6)'; x.lineWidth = 1.8; x.stroke();
    x.fillStyle = '#1a0e06';
    x.beginPath(); x.arc(cx, cy, 10, 0, TAU); x.fill();
    SPR.miner = c;
  }

  // ---------- spinner body (52x52) ----------
  {
    const c = makeCanvas(104, 104);
    const x = c.getContext('2d');
    const cx = 52, cy = 52;
    const g = x.createRadialGradient(cx - 8, cy - 8, 2, cx, cy, 38);
    g.addColorStop(0, '#54387a'); g.addColorStop(1, '#241638');
    x.fillStyle = g;
    x.beginPath(); x.arc(cx, cy, 38, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(208,139,255,0.6)'; x.lineWidth = 2; x.stroke();
    x.strokeStyle = 'rgba(208,139,255,0.35)'; x.lineWidth = 1.4;
    x.beginPath(); x.arc(cx, cy, 22, 0, TAU); x.stroke();
    x.fillStyle = '#1a1030';
    x.beginPath(); x.arc(cx, cy, 12, 0, TAU); x.fill();
    SPR.spinner = c;
  }
}

// enemy sprite sizes (virtual w,h) and core glow specs
const ESPR = {
  drone:   { w: 44, h: 30,  core: [0, 4, 15, 'rgba(255,143,163,0.85)'] },
  fighter: { w: 52, h: 30,  core: [-8, -1, 11, 'rgba(255,217,160,0.75)'] },
  tank:    { w: 68, h: 56,  core: [4, 0, 21, 'rgba(201,139,255,0.9)'] },
  turret:  { w: 58, h: 50,  core: null },
  carrier: { w: 100, h: 64, core: [0, 0, 28, 'rgba(255,90,60,0.5)'] },
  miner:   { w: 32, h: 32,  core: [0, 0, 15, 'rgba(255,177,74,0.95)'], blink: true },
  spinner: { w: 52, h: 52,  core: [0, 0, 19, 'rgba(208,139,255,0.95)'] },
};

// ============================================================
// BULLETS
// ============================================================
const Bullets = {
  p: [], e: [],
  spawnP(x, y, vx, vy, dmg, r, pierce) {
    if (this.p.length > 240) return;
    this.p.push({ x, y, vx, vy, dmg, r: r || 4, pierce: pierce || 0, dead: false });
  },
  spawnE(x, y, vx, vy, r, kind, col) {
    if (this.e.length > 420) return;
    this.e.push({ x, y, vx, vy, r: r || 5, kind: kind || 'orb', col: col || '#ff6b6b', t: rand(0, 9), dead: false });
  },

  update(dt) {
    // ---- player bullets ----
    const els = Enemies.list.slice();
    const B = Bosses.current;
    for (const b of this.p) {
      if (b.dead) continue;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x > VW + 50 || b.x < -30 || b.y < -40 || b.y > VH + 40) { b.dead = true; continue; }
      // vs enemies
      for (const e of els) {
        if (e.hp <= 0) continue;
        const dx = e.x - b.x, dy = e.y - b.y, rr = e.r + b.r;
        if (dx * dx + dy * dy < rr * rr) {
          Enemies.damage(e, b.dmg, b.x, b.y);
          Game.stats.hits++;
          if (b.pierce > 0) { b.pierce--; } else { b.dead = true; }
          break;
        }
      }
      if (b.dead) continue;
      // vs boss
      if (B && !B.dying) {
        for (const p of B.parts) {
          if (!p.alive) continue;
          if (circleRect(b.x, b.y, b.r, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h)) {
            Bosses.damagePart(p, b.dmg, b.x, b.y);
            Game.stats.hits++;
            if (b.pierce > 0) { b.pierce--; } else { b.dead = true; }
            break;
          }
        }
      }
      if (b.dead) continue;
      // vs mines
      for (const m of this.e) {
        if (m.dead || m.kind !== 'mine') continue;
        const dx = m.x - b.x, dy = m.y - b.y, rr = m.r + b.r + 2;
        if (dx * dx + dy * dy < rr * rr) {
          m.dead = true; b.dead = true;
          FX.explosion(m.x, m.y, 0.55, ['#ffd166', '#ffb14a', '#fff3d6']);
          Audio.sfx.minePop();
          break;
        }
      }
    }
    // ---- enemy bullets ----
    for (const b of this.e) {
      if (b.dead) continue;
      b.t += dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < -40 || b.x > VW + 40 || b.y < -40 || b.y > VH + 40) { b.dead = true; continue; }
      if (Player.alive && Player.inv <= 0) {
        const dx = Player.x - b.x, dy = Player.y - b.y, rr = b.r + 7;
        if (dx * dx + dy * dy < rr * rr) {
          b.dead = true;
          Player.takeHit();
        }
      }
    }
    // compact
    let w = 0;
    for (let i = 0; i < this.p.length; i++) if (!this.p[i].dead) this.p[w++] = this.p[i];
    this.p.length = w;
    w = 0;
    for (let i = 0; i < this.e.length; i++) if (!this.e[i].dead) this.e[w++] = this.e[i];
    this.e.length = w;
  },

  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of this.p) {
      const tx = b.x - b.vx * 0.016, ty = b.y - b.vy * 0.016;
      ctx.strokeStyle = b.pierce > 0 ? 'rgba(255,240,180,0.95)' : 'rgba(150,240,255,0.95)';
      ctx.lineWidth = b.pierce > 0 ? 3.4 : 2.4;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(b.x, b.y); ctx.stroke();
      const g = FX.glowSprite(b.pierce > 0 ? 'rgba(255,220,150,0.9)' : 'rgba(140,235,255,0.85)');
      const s = 13;
      ctx.drawImage(g, b.x - s / 2, b.y - s / 2, s, s);
    }
    for (const b of this.e) {
      if (b.kind === 'mine') {
        const pr = b.r + Math.sin(b.t * 9) * 2;
        const g = FX.glowSprite('rgba(255,150,60,0.8)');
        ctx.drawImage(g, b.x - pr * 1.6, b.y - pr * 1.6, pr * 3.2, pr * 3.2);
        ctx.strokeStyle = 'rgba(255,177,74,0.9)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, pr, 0, TAU); ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const a = b.t * 1.5 + k * TAU / 8;
          ctx.beginPath();
          ctx.moveTo(b.x + Math.cos(a) * pr, b.y + Math.sin(a) * pr);
          ctx.lineTo(b.x + Math.cos(a) * (pr + 6), b.y + Math.sin(a) * (pr + 6));
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,220,170,0.9)';
        ctx.beginPath(); ctx.arc(b.x, b.y, pr * 0.4, 0, TAU); ctx.fill();
      } else if (b.kind === 'dart') {
        const a = Math.atan2(b.vy, b.vx);
        ctx.save();
        ctx.translate(b.x, b.y); ctx.rotate(a);
        ctx.strokeStyle = 'rgba(255,90,208,0.95)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(8, 0); ctx.stroke();
        const g = FX.glowSprite('rgba(255,90,208,0.8)');
        ctx.drawImage(g, -12, -12, 24, 24);
        ctx.restore();
      } else {
        const g = FX.glowSprite(b.col);
        const s = b.r * 4.6;
        ctx.drawImage(g, b.x - s / 2, b.y - s / 2, s, s);
        ctx.fillStyle = 'rgba(255,245,240,0.95)';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.55, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  },
};

// ============================================================
// BEAM WEAPON
// ============================================================
const BEAM = {
  active: false, rank: 0, t: 0, sparkT: 0,
  set(on, rank) {
    if (on !== this.active) {
      this.active = on;
      if (on) Audio.sfx.beamStart(); else Audio.sfx.beamStop();
    }
    this.rank = rank;
  },
  tick(dt) {
    if (!this.active || !Player.alive) { return; }
    this.t += dt;
    const w = [0, 16, 30, 46][this.rank] || 16;
    const dmg = [0, 3.4, 6, 9][this.rank] || 3.4;
    const x0 = Player.x + 30;
    const rect = { x: x0, y: Player.y - w / 2, w: VW - x0, h: w };
    this.sparkT -= dt;
    for (const e of Enemies.list.slice()) {
      if (e.hp <= 0) continue;
      if (circleRect(e.x, e.y, e.r, rect.x, rect.y, rect.w, rect.h)) {
        Enemies.damage(e, dmg * dt, x0, e.y);
        if (this.sparkT <= 0) {
          this.sparkT = 0.07;
          FX.hitSpark(x0 + rand(0, 30), e.y + rand(-w / 2, w / 2), 0, '#a0ffcf');
        }
      }
    }
    const B = Bosses.current;
    if (B && !B.dying) {
      for (const p of B.parts) {
        if (!p.alive) continue;
        if (circleRect(p.x, p.y, Math.min(p.w, p.h) / 2 - 8, rect.x, rect.y, rect.w, rect.h)) {
          Bosses.damagePart(p, dmg * dt, x0, p.y);
        }
      }
    }
  },
  draw(ctx) {
    if (!this.active || !Player.alive) return;
    const w = [0, 16, 30, 46][this.rank] || 16;
    const x0 = Player.x + 30;
    const L = VW - x0;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const layers = [
      [w * 1.9, 'rgba(80,255,180,0.10)'],
      [w, 'rgba(110,255,190,0.32)'],
      [w * 0.45, 'rgba(240,255,250,0.8)'],
    ];
    for (const [ww, col] of layers) {
      ctx.fillStyle = col;
      ctx.beginPath();
      const N = 12;
      for (let i = 0; i <= N; i++) {
        const x = x0 + L * i / N;
        const y = Player.y - ww / 2 + Math.sin(this.t * 30 + i * 0.9) * 2.4;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      for (let i = N; i >= 0; i--) {
        const x = x0 + L * i / N;
        const y = Player.y + ww / 2 + Math.sin(this.t * 30 + i * 0.9 + 2.1) * 2.4;
        ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill();
    }
    const g = FX.glowSprite('rgba(110,255,190,0.9)');
    ctx.drawImage(g, x0 - 20, Player.y - 20, 40, 40);
    ctx.restore();
  },
};

// ============================================================
// MISSILES
// ============================================================
const Msls = {
  list: [],
  spawn(x, y) {
    if (this.list.length > 12) return;
    this.list.push({ x, y, vx: 260, vy: rand(-80, 80), t: 0, spd: 430, dead: false, tgt: null, tr: 0 });
    FX.muzzle(x, y, 0);
  },
  _acquire(m) {
    let best = null, bd = 1e12;
    for (const e of Enemies.list) {
      if (e.hp <= 0 || e.x < m.x - 100) continue;
      const d = (e.x - m.x) * (e.x - m.x) + (e.y - m.y) * (e.y - m.y);
      if (d < bd) { bd = d; best = { kind: 'e', o: e }; }
    }
    const B = Bosses.current;
    if (B && !B.dying) {
      for (const p of B.parts) {
        if (!p.alive) continue;
        const d = (p.x - m.x) * (p.x - m.x) + (p.y - m.y) * (p.y - m.y);
        if (d < bd) { bd = d; best = { kind: 'p', o: p }; }
      }
    }
    m.tgt = best;
  },
  update(dt) {
    for (const m of this.list) {
      if (m.dead) continue;
      m.t += dt;
      if (m.t > 3.4 || m.x < -30) {
        m.dead = true;
        FX.explosion(m.x, m.y, 0.4, ['#ffd166', '#ffb14a']);
        continue;
      }
      if (!m.tgt) this._acquire(m);
      const tgt = m.tgt;
      if (tgt && (!tgt.o.alive || (tgt.kind === 'e' && tgt.o.hp <= 0))) m.tgt = null;
      const ang = tgt
        ? Math.atan2(tgt.o.y - m.y, tgt.o.x - m.x)
        : 0;
      const cur = Math.atan2(m.vy, m.vx);
      const na = angLerp(cur, ang, clamp(6.5 * dt, 0, 1));
      m.spd = Math.min(760, m.spd + 950 * dt);
      m.vx = Math.cos(na) * m.spd;
      m.vy = Math.sin(na) * m.spd;
      m.x += m.vx * dt; m.y += m.vy * dt;
      m.tr -= dt;
      if (m.tr <= 0) { m.tr = 0.03; FX.trail(m.x, m.y, 'rgba(255,177,74,0.85)', 11); }
      // hits
      if (tgt && tgt.kind === 'e') {
        const e = tgt.o;
        const dx = e.x - m.x, dy = e.y - m.y, rr = e.r + 8;
        if (dx * dx + dy * dy < rr * rr) {
          Enemies.damage(e, 5, m.x, m.y);
          FX.explosion(m.x, m.y, 0.7, ['#ffd166', '#ff8a3d']);
          m.dead = true; continue;
        }
      } else if (tgt && tgt.kind === 'p') {
        const p = tgt.o;
        if (p.alive && circleRect(m.x, m.y, 8, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h)) {
          Bosses.damagePart(p, 5, m.x, m.y);
          FX.explosion(m.x, m.y, 0.7, ['#ffd166', '#ff8a3d']);
          m.dead = true; continue;
        }
      }
      // mine pop
      for (const mine of Bullets.e) {
        if (mine.dead || mine.kind !== 'mine') continue;
        const dx = mine.x - m.x, dy = mine.y - m.y, rr = mine.r + 8;
        if (dx * dx + dy * dy < rr * rr) {
          mine.dead = true; m.dead = true;
          FX.explosion(mine.x, mine.y, 0.6);
          Audio.sfx.minePop();
          break;
        }
      }
    }
    let w = 0;
    for (let i = 0; i < this.list.length; i++) if (!this.list[i].dead) this.list[w++] = this.list[i];
    this.list.length = w;
  },
  draw(ctx) {
    for (const m of this.list) {
      const a = Math.atan2(m.vy, m.vx);
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(a);
      ctx.fillStyle = '#e8ecf5';
      ctx.beginPath();
      ctx.moveTo(7, 0); ctx.lineTo(-5, -3.4); ctx.lineTo(-3, 0); ctx.lineTo(-5, 3.4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffb14a';
      ctx.fillRect(-6, -2.2, 3, 4.4);
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = FX.glowSprite('rgba(255,177,74,0.7)');
      ctx.drawImage(g, m.x - 9, m.y - 9, 18, 18);
      ctx.restore();
    }
  },
};

// ============================================================
// PLAYER
// ============================================================
const Player = {
  x: 280, y: VH / 2, vx: 0, vy: 0, tilt: 0,
  alive: true, inv: 0, respawnT: 0,
  shield: 0, lives: 3,
  ranks: { cannon: 1, beam: 0, missile: 0 },
  RMAX: { cannon: 4, beam: 3, missile: 3 },
  fireCd: 0, msCd: 1, thrust: 0, t: 0,

  reset() {
    this.x = 260; this.y = VH / 2;
    this.vx = 0; this.vy = 0; this.tilt = 0;
    this.alive = true; this.inv = 2.5; this.respawnT = 0;
    this.shield = 0;
    this.ranks = { cannon: 1, beam: 0, missile: 0 };
    this.fireCd = 0; this.msCd = 1.4; this.thrust = 0;
  },

  update(dt) {
    this.t += dt;
    if (!this.alive) {
      if (this.respawnT > 0) {
        this.respawnT -= dt;
        if (this.respawnT <= 0 && this.lives > 0) {
          this.alive = true;
          this.inv = 2.2;
          this.x = 220; this.y = VH / 2;
          this.vx = 0; this.vy = 0;
          FX.ring(this.x, this.y, 12, 280, 'rgba(120,220,255,0.9)');
          Audio.sfx.shieldHit();
        }
      }
      return;
    }
    let ax = (Input.right ? 1 : 0) - (Input.left ? 1 : 0);
    let ay = (Input.down ? 1 : 0) - (Input.up ? 1 : 0);
    if (ax && ay) { ax *= 0.7071; ay *= 0.7071; }
    const ACC = 3800, DRAG = 9.5;
    this.vx += ax * ACC * dt;
    this.vy += ay * ACC * dt;
    const d = Math.exp(-DRAG * dt);
    this.vx *= d; this.vy *= d;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.x < 60) { this.x = 60; this.vx = Math.max(0, this.vx); }
    if (this.x > VW * 0.78) { this.x = VW * 0.78; this.vx = Math.min(0, this.vx); }
    if (this.y < 46) { this.y = 46; this.vy = Math.max(0, this.vy); }
    if (this.y > VH - 46) { this.y = VH - 46; this.vy = Math.min(0, this.vy); }
    this.thrust = (ax !== 0 || ay !== 0) ? 1 : 0.35;
    const tiltT = clamp(this.vy / 1000, -1, 1) * 0.3 + ax * 0.05;
    this.tilt += (tiltT - this.tilt) * clamp(dt * 10, 0, 1);
    if (this.inv > 0) this.inv -= dt;

    // cannon
    this.fireCd -= dt;
    if (Input.fire) {
      let guard = 0;
      while (this.fireCd <= 0 && guard++ < 4) {
        this.fireCd += 0.115;
        this._fireCannon();
      }
    }
    BEAM.set(Input.fire && this.ranks.beam > 0, this.ranks.beam);
    // missiles
    if (this.ranks.missile > 0) {
      this.msCd -= dt;
      if (this.msCd <= 0) {
        this.msCd = this.ranks.missile === 1 ? 2.6 : this.ranks.missile === 2 ? 2.4 : 2.0;
        for (let i = 0; i < this.ranks.missile; i++) {
          Msls.spawn(this.x - 12, this.y + (i % 2 ? -13 : 13));
        }
        Audio.sfx.launch();
      }
    }
  },

  _fireCannon() {
    const r = this.ranks.cannon;
    const S = 920;
    const P = (ox, oy, ang, dmg, pierce) =>
      Bullets.spawnP(this.x + ox, this.y + oy, Math.cos(ang) * S, Math.sin(ang) * S, dmg, 4, pierce);
    FX.muzzle(this.x + 34, this.y, 0);
    Audio.sfx.shoot();
    switch (r) {
      case 1: P(30, -5, 0, 1); P(30, 5, 0, 1); break;
      case 2: P(30, -5, 0, 1); P(30, 5, 0, 1); P(4, -16, -0.12, 1); P(4, 16, 0.12, 1); break;
      case 3: P(30, -5, 0, 1); P(30, 5, 0, 1); P(4, -16, -0.12, 1); P(4, 16, 0.12, 1); P(-2, -18, -0.3, 1); P(-2, 18, 0.3, 1); break;
      case 4:
        P(30, -5, 0, 1); P(30, 5, 0, 1);
        P(4, -16, -0.11, 1); P(4, 16, 0.11, 1);
        P(-2, -18, -0.28, 1); P(-2, 18, 0.28, 1);
        P(32, -2, 0, 2, 1); P(32, 2, 0.045, 2, 1);
        break;
    }
  },

  takeHit() {
    if (!this.alive || this.inv > 0) return;
    if (this.shield > 0) {
      this.shield--;
      this.inv = 0.9;
      FX.ring(this.x, this.y, 22, 320, 'rgba(110,168,255,0.9)');
      FX.flash([110, 168, 255], 0.1);
      FX.shake(5, 0.16);
      Audio.sfx.shieldHit();
      onPlayerHit();
      return;
    }
    this.alive = false;
    this.respawnT = 1.9;
    this.lives--;
    BEAM.set(false, 0);
    FX.playerDeath(this.x, this.y);
    FX.slowmo(0.3, 0.85);
    FX.hitstop(0.045);
    FX.shake(15, 0.5);
    FX.redFlash(0.55);
    Audio.sfx.playerHit();
    this.ranks.cannon = Math.max(1, this.ranks.cannon - 1);
    this.ranks.beam = Math.max(0, this.ranks.beam - 1);
    this.ranks.missile = Math.max(0, this.ranks.missile - 1);
    onPlayerHit();
    if (this.lives <= 0) onPlayerDeath();
  },

  draw(ctx) {
    if (!this.alive) return;
    let alpha = 1;
    if (this.inv > 0 && Math.floor(this.t * 18) % 2 === 0) alpha = 0.35;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.tilt);
    // engine flames
    const fl = 15 + this.thrust * 13 + Math.sin(this.t * 46) * 3.5;
    ctx.globalCompositeOperation = 'lighter';
    for (const sy of [-4.5, 4.5]) {
      ctx.fillStyle = 'rgba(80,200,255,0.5)';
      ctx.beginPath();
      ctx.moveTo(-39, sy - 3.2);
      ctx.quadraticCurveTo(-39 - fl * 0.7, sy - 2.2, -39 - fl, sy);
      ctx.quadraticCurveTo(-39 - fl * 0.7, sy + 2.2, -39, sy + 3.2);
      ctx.fill();
      ctx.fillStyle = 'rgba(235,250,255,0.9)';
      ctx.beginPath();
      ctx.moveTo(-39, sy - 1.7);
      ctx.quadraticCurveTo(-39 - fl * 0.35, sy - 1.1, -39 - fl * 0.55, sy);
      ctx.quadraticCurveTo(-39 - fl * 0.35, sy + 1.1, -39, sy + 1.7);
      ctx.fill();
    }
    const g = FX.glowSprite('rgba(80,190,255,0.4)');
    ctx.drawImage(g, -62, -20, 52, 40);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
    ctx.drawImage(SPR.player, -40, -26, 80, 52);
    ctx.restore();
    // shield bubble
    if (this.shield > 0) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.globalCompositeOperation = 'lighter';
      ctx.rotate(this.t * 1.1);
      const pr = 35 + Math.sin(this.t * 5) * 1.6;
      ctx.strokeStyle = `rgba(110,168,255,${0.45 + 0.18 * Math.sin(this.t * 7)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU;
        const px = Math.cos(a) * pr, py = Math.sin(a) * pr;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
      ctx.fillStyle = 'rgba(80,140,255,0.07)';
      ctx.fill();
      ctx.restore();
    }
  },
};

// ============================================================
// ENEMIES
// ============================================================
const Enemies = {
  list: [],
  defs: {
    drone:   { hp: 2,  score: 100, r: 15, drop: 0.07 },
    fighter: { hp: 3,  score: 150, r: 17, drop: 0.08 },
    tank:    { hp: 14, score: 400, r: 27, drop: 0.3 },
    spinner: { hp: 6,  score: 250, r: 21, drop: 0.2 },
    turret:  { hp: 9,  score: 300, r: 23, drop: 0.25 },
    carrier: { hp: 24, score: 500, r: 38, drop: 0.5 },
    miner:   { hp: 4,  score: 200, r: 13, drop: 0.12 },
  },

  spawn(type, o = {}) {
    const d = this.defs[type];
    const s = sectorScale(Game.sector);
    const e = {
      type,
      x: o.x !== undefined ? o.x : VW + 60,
      y: o.y !== undefined ? o.y : rand(90, VH - 90),
      t: 0,
      hp: d.hp * s.hp,
      r: d.r, flash: 0,
      baseY: o.y !== undefined ? o.y : rand(90, VH - 90),
      amp: rand(40, 90), freq: rand(1.4, 2.4),
      seed: rand(0, 100),
      fireT: rand(1.2, 2.8), state: 0,
      anchorX: VW - 170, holdT: 0,
      burst: 0, burstT: 0,
      ang: rand(0, TAU),
      spawnCount: 0, pathT: 0, vy: 0,
      score: d.score, drop: d.drop,
    };
    e.baseY = clamp(e.baseY, 70, VH - 70);
    if (type === 'miner' && o.x !== undefined) {
      e.pathT = clamp((VW + 50 - e.x) / (VW + 130), 0.02, 0.95);
      e.baseY = e.y;
    }
    this.list.push(e);
    return e;
  },

  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i];
      e.t += dt;
      if (e.flash > 0) e.flash -= dt;
      this._upd(e, dt);
      if (e.hp <= 0) continue; // already removed by _kill
      if (e.x < -140 || e.y < -160 || e.y > VH + 160) {
        this.list.splice(i, 1);
      }
    }
  },

  damage(e, d, hx, hy) {
    if (e.hp <= 0) return;
    e.hp -= d;
    e.flash = 0.07;
    Audio.sfx.hit();
    if (e.hp <= 0) this._kill(e);
    else if (chance(0.35)) FX.hitSpark(hx, hy, Math.atan2(hy - e.y, hx - e.x) + Math.PI, '#ffe0a0');
  },

  _kill(e) {
    const idx = this.list.indexOf(e);
    if (idx >= 0) this.list.splice(idx, 1);
    const sc = clamp(e.r / 20, 0.6, 2.1);
    FX.explosion(e.x, e.y, sc);
    FX.shake(clamp(sc * 1.8, 1, 6), 0.16);
    Audio.sfx.boom(clamp(sc * 0.7, 0.3, 1));
    onEnemyKilled(e);
  },

  _upd(e, dt) {
    const s = sectorScale(Game.sector);
    const aim = () => Math.atan2(Player.y - e.y, Player.x - e.x);
    switch (e.type) {
      case 'drone': {
        e.x -= (150 + 22 * (Game.sector - 1)) * dt;
        e.y = e.baseY + Math.sin(e.t * e.freq + e.seed) * e.amp;
        e.fireT -= dt;
        if (e.fireT <= 0) {
          e.fireT = rand(2.4, 3.8);
          if (chance(0.5 + Game.sector * 0.12)) {
            const a = aim();
            Bullets.spawnE(e.x - 10, e.y, Math.cos(a) * 250 * s.bullet, Math.sin(a) * 250 * s.bullet, 5, 'orb', '#ff6b6b');
          }
        }
        break;
      }
      case 'fighter': {
        if (e.state === 0) {
          e.x -= 170 * dt;
          e.y += Math.sin(e.t * 3) * 26 * dt;
          if (e.x < VW - 340) { e.state = 1; Audio.sfx.swoosh(); }
        } else {
          e.x -= 560 * dt;
          const dy = Player.alive ? Player.y : VH / 2;
          e.vy = clamp(e.vy + clamp(dy - e.y, -1, 1) * 1500 * dt, -300, 300);
          e.y += e.vy * dt;
          e.y = clamp(e.y, 30, VH - 30);
        }
        break;
      }
      case 'tank': {
        e.x -= 55 * dt;
        e.y = e.baseY + Math.sin(e.t * 0.55 + e.seed) * 30;
        e.fireT -= dt;
        if (e.fireT <= 0) {
          e.fireT = 1.7;
          const a = aim();
          for (let k = -1; k <= 1; k++) {
            Bullets.spawnE(e.x - 42, e.y, Math.cos(a + k * 0.16) * 260 * s.bullet, Math.sin(a + k * 0.16) * 260 * s.bullet, 5, 'orb', '#ff8a3d');
          }
          FX.muzzle(e.x - 44, e.y, a);
        }
        break;
      }
      case 'spinner': {
        e.x -= 85 * dt;
        e.ang += 2.0 * dt;
        e.y = e.baseY + Math.sin(e.ang) * 72;
        e.fireT -= dt;
        if (e.fireT <= 0) {
          e.fireT = 2.5;
          for (let k = 0; k < 4; k++) {
            const a = e.ang + k * TAU / 4;
            Bullets.spawnE(e.x, e.y, Math.cos(a) * 190 * s.bullet, Math.sin(a) * 190 * s.bullet, 5, 'orb', '#d08bff');
          }
        }
        break;
      }
      case 'turret': {
        if (e.state === 0) {
          e.x -= 280 * dt;
          if (e.x <= e.anchorX) { e.x = e.anchorX; e.state = 1; e.holdT = 18; e.fireT = 1.0; }
        } else if (e.state === 1) {
          e.holdT -= dt;
          const ta = Player.alive ? Math.atan2(Player.y - e.y, Player.x - e.x) : Math.PI;
          e.ang = angLerp(e.ang, ta, clamp(dt * 4, 0, 1));
          e.fireT -= dt;
          if (e.fireT <= 0) { e.fireT = 1.5; e.burst = 2; e.burstT = 0; }
          if (e.burst > 0) {
            e.burstT -= dt;
            if (e.burstT <= 0) {
              e.burstT = 0.17; e.burst--;
              Bullets.spawnE(e.x + Math.cos(e.ang) * 24, e.y + Math.sin(e.ang) * 24, Math.cos(e.ang) * 300 * s.bullet, Math.sin(e.ang) * 300 * s.bullet, 5, 'dart', '#ff5ad0');
              FX.muzzle(e.x + Math.cos(e.ang) * 26, e.y + Math.sin(e.ang) * 26, e.ang);
            }
          }
          if (e.holdT <= 0) e.state = 2;
        } else {
          e.x += 320 * dt;
        }
        break;
      }
      case 'carrier': {
        if (e.state === 0) {
          e.x -= 95 * dt;
          if (e.x <= VW - 320) { e.x = VW - 320; e.state = 1; e.fireT = 1.2; }
        } else if (e.state === 1) {
          e.x -= 10 * dt;
          e.y = e.baseY + Math.sin(e.t * 0.5 + e.seed) * 55;
          e.fireT -= dt;
          if (e.fireT <= 0 && e.spawnCount < 7) {
            e.fireT = 2.4;
            e.spawnCount++;
            FX.ring(e.x - 14, e.y + 18, 8, 110, 'rgba(255,120,90,0.7)');
            const d = Enemies.spawn('drone', { x: e.x - 24, y: clamp(e.y + 16, 70, VH - 70) });
            d.baseY = d.y;
          }
          if (e.t > 15) e.state = 2;
        } else {
          e.x += 230 * dt;
        }
        break;
      }
      case 'miner': {
        e.pathT += dt / 7.5;
        if (e.pathT >= 1) { e.x = -300; break; }
        e.x = lerp(VW + 50, -80, easeInOut(clamp(e.pathT, 0, 1)));
        e.y = lerp(e.baseY, VH * 0.5, easeInOut(clamp(e.pathT, 0, 1))) + Math.sin(e.pathT * 7 + e.seed) * 46;
        e.ang += 3 * dt;
        e.fireT -= dt;
        if (e.fireT <= 0) {
          e.fireT = 1.25;
          Bullets.spawnE(e.x, e.y + 10, -55, rand(-14, 14), 13, 'mine', '#ffb14a');
        }
        break;
      }
    }
  },

  draw(ctx) {
    for (const e of this.list) {
      const spec = ESPR[e.type];
      ctx.save();
      ctx.translate(e.x, e.y);
      // dynamic under-layer parts
      if (e.type === 'turret' && e.state > 0) {
        ctx.save();
        ctx.rotate(e.ang);
        ctx.fillStyle = '#5a6480';
        ctx.fillRect(4, -4, 26, 8);
        ctx.fillStyle = '#8a94b0';
        ctx.fillRect(26, -5, 5, 10);
        ctx.restore();
      } else if (e.type === 'spinner') {
        ctx.save();
        ctx.rotate(e.ang);
        for (let k = 0; k < 3; k++) {
          ctx.save();
          ctx.rotate(k * TAU / 3);
          ctx.fillStyle = '#6a45a0';
          ctx.beginPath();
          ctx.moveTo(10, -5); ctx.lineTo(30, -3); ctx.lineTo(30, 3); ctx.lineTo(10, 5);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      } else if (e.type === 'miner') {
        ctx.save();
        ctx.rotate(e.ang);
        ctx.strokeStyle = 'rgba(255,177,74,0.8)';
        ctx.lineWidth = 3;
        for (let k = 0; k < 8; k++) {
          const a = k * TAU / 8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
          ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17);
          ctx.stroke();
        }
        ctx.restore();
      }
      // body
      ctx.drawImage(SPR[e.type], -spec.w / 2, -spec.h / 2, spec.w, spec.h);
      // core glow
      if (spec.core) {
        let a = 0.55 + 0.45 * Math.sin(e.t * 5 + e.seed);
        if (spec.blink) a = 0.3 + 0.7 * (Math.sin(e.t * 8) > 0 ? 1 : 0.15);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a;
        const g = FX.glowSprite(spec.core[3]);
        const cs = spec.core[2] * 2.4;
        ctx.drawImage(g, spec.core[0] - cs / 2, spec.core[1] - cs / 2, cs, cs);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
      // hit flash
      if (e.flash > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = clamp(e.flash / 0.07, 0, 1) * 0.85;
        const g = FX.glowSprite('rgba(255,255,255,0.9)');
        const fs = e.r * 3.4;
        ctx.drawImage(g, -fs / 2, -fs / 2, fs, fs);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
  },
};

// ============================================================
// PICKUPS
// ============================================================
function pickDropType() {
  const opts = [];
  if (Player.ranks.cannon < Player.RMAX.cannon) opts.push('power', 'power', 'power');
  if (Player.ranks.beam < Player.RMAX.beam) opts.push('beam', 'beam');
  if (Player.ranks.missile < Player.RMAX.missile) opts.push('missile', 'missile');
  opts.push('shield');
  return pick(opts);
}

const Pickups = {
  list: [],
  TYPES: {
    power:   { col: '#7ff3ff', glyph: 'P', label: 'CANNON LV' },
    beam:    { col: '#6dffbe', glyph: 'B', label: 'BEAM LV' },
    missile: { col: '#ffb14a', glyph: 'M', label: 'MISSILE LV' },
    shield:  { col: '#6fa8ff', glyph: 'S', label: 'SHIELD' },
  },
  spawn(type, x, y) {
    if (this.list.length > 8) return;
    this.list.push({ type, x, y: clamp(y, 60, VH - 60), vx: -46, t: rand(0, 9), bob: rand(0, TAU) });
  },
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      p.t += dt;
      p.x += p.vx * dt;
      const d = dist(p.x, p.y, Player.x, Player.y);
      if (d < 175 && Player.alive) {
        const a = Math.atan2(Player.y - p.y, Player.x - p.x);
        p.x += Math.cos(a) * 300 * dt;
        p.y += Math.sin(a) * 300 * dt;
      } else {
        p.y += Math.sin(p.t * 2.4 + p.bob) * 16 * dt;
      }
      if (d < 38 && Player.alive) {
        this._collect(p);
        this.list.splice(i, 1);
        continue;
      }
      if (p.x < -60 || p.y < -70 || p.y > VH + 70) this.list.splice(i, 1);
    }
  },
  _collect(p) {
    const P = Player;
    const T = this.TYPES[p.type];
    switch (p.type) {
      case 'power':
        if (P.ranks.cannon < P.RMAX.cannon) {
          P.ranks.cannon++;
          WeaponFlash.cannon = 1;
          FX.popup('CANNON LV' + P.ranks.cannon, P.x, P.y - 44, T.col, 17);
          Audio.sfx.levelUp();
        } else { addScore(2500, p.x, p.y); FX.popup('MAX +2500', p.x, p.y - 34, '#ffd166', 14); Audio.sfx.pickup(p.type); }
        break;
      case 'beam':
        if (P.ranks.beam < P.RMAX.beam) {
          P.ranks.beam++;
          WeaponFlash.beam = 1;
          FX.popup('BEAM LV' + P.ranks.beam, P.x, P.y - 44, T.col, 17);
          Audio.sfx.levelUp();
        } else { addScore(2500, p.x, p.y); FX.popup('MAX +2500', p.x, p.y - 34, '#ffd166', 14); Audio.sfx.pickup(p.type); }
        break;
      case 'missile':
        if (P.ranks.missile < P.RMAX.missile) {
          P.ranks.missile++;
          WeaponFlash.missile = 1;
          FX.popup('MISSILE LV' + P.ranks.missile, P.x, P.y - 44, T.col, 17);
          Audio.sfx.levelUp();
        } else { addScore(2500, p.x, p.y); FX.popup('MAX +2500', p.x, p.y - 34, '#ffd166', 14); Audio.sfx.pickup(p.type); }
        break;
      case 'shield':
        P.shield = Math.min(4, P.shield + 2);
        WeaponFlash.shield = 1;
        FX.popup('SHIELD +2', P.x, P.y - 44, T.col, 17);
        Audio.sfx.pickup(p.type);
        break;
    }
    FX.ring(p.x, p.y, 10, 240, T.col);
    FX.flash([255, 255, 255], 0.05);
  },
  draw(ctx) {
    for (const p of this.list) {
      const T = this.TYPES[p.type];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalCompositeOperation = 'lighter';
      const gs = 42 + Math.sin(p.t * 4) * 6;
      ctx.drawImage(FX.glowSprite(T.col), -gs / 2, -gs / 2, gs, gs);
      ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(p.t * 1.4);
      ctx.strokeStyle = T.col;
      ctx.lineWidth = 2.4;
      ctx.fillStyle = 'rgba(8,16,28,0.85)';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU;
        const px = Math.cos(a) * 16, py = Math.sin(a) * 16;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.rotate(-p.t * 1.4);
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 17px ${FONT_D}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(T.glyph, 0, 1);
      ctx.restore();
    }
  },
};

// ============================================================
// BOSSES
// ============================================================
const Bosses = {
  current: null,
  NAMES: { razor: 'RAZORWING', levi: 'LEVIATHAN', aegis: 'AEGIS FORTRESS' },

  _part(x, y, w, h, hp, main, drop) {
    return { x, y, w, h, hp, maxHp: hp, alive: true, main: !!main, drop: drop || 0, flash: 0, fireT: rand(1, 2.5), ringT: rand(2, 4), burst: 0, burstT: 0, ang: rand(0, TAU) };
  },

  spawn(id) {
    const s = sectorScale(Game.sector);
    const cycle = Game.endless ? Math.max(0, Math.floor((Game.sector - 3) / 3)) : 0;
    const bmul = (1 + 0.28 * cycle) * (id === 'razor' ? 1 : id === 'levi' ? 1.15 : 1.25);
    const B = { id, t: 0, entry: 0, dying: false, deathT: 0, boomT: 0, phase: 1, parts: [], x: VW + 420, y: VH / 2 };
    if (id === 'razor') {
      B.parts.push(this._part(VW - 330, VH / 2, 250, 150, 340 * bmul * (1 + (Game.sector - 1) * 0.18), true, 0));
      B.moveT = 0; B.mx = VW - 330; B.my = VH / 2;
      B.phase2Done = false;
    } else if (id === 'levi') {
      const hp = 640 * bmul * (1 + (Game.sector - 1) * 0.18);
      B.parts.push(this._part(VW - 340, VH / 2, 120, 86, hp * 0.45, true, 0));
      B.parts.push(this._part(0, 0, 84, 60, hp * 0.15, false, 0.6));
      B.parts.push(this._part(0, 0, 74, 54, hp * 0.15, false, 0.5));
      B.parts.push(this._part(0, 0, 64, 48, hp * 0.25, false, 0.5));
      B.trail = [];
      B.spAng = 0; B.spT = 0;
      B.spdMul = 1;
    } else { // aegis
      const core = 900 * bmul * (1 + (Game.sector - 1) * 0.18);
      B.parts.push(this._part(VW - 250, VH / 2, 150, 230, core, true, 0));
      B.parts.push(this._part(0, 0, 100, 110, 140 * bmul, false, 0.5));
      B.parts.push(this._part(0, 0, 100, 110, 140 * bmul, false, 0.5));
      B.parts.push(this._part(0, 0, 120, 100, 140 * bmul, false, 0.5));
      B.mods = [1, 2, 3]; // part indices
      B.sa = 0; B.smokeT = 0;
    }
    this.current = B;
  },

  _aimSpread(x, y, n, width, spd, col) {
    const a = Player.alive ? Math.atan2(Player.y - y, Player.x - x) : Math.PI;
    const s = sectorScale(Game.sector);
    for (let k = 0; k < n; k++) {
      const off = n === 1 ? 0 : (k / (n - 1) - 0.5) * width;
      Bullets.spawnE(x, y, Math.cos(a + off) * spd * s.bullet, Math.sin(a + off) * spd * s.bullet, 5, 'orb', col);
    }
  },
  _ring(x, y, n, spd, col, off) {
    const s = sectorScale(Game.sector);
    for (let k = 0; k < n; k++) {
      const a = (off || 0) + k * TAU / n;
      Bullets.spawnE(x, y, Math.cos(a) * spd * s.bullet, Math.sin(a) * spd * s.bullet, 5, 'orb', col);
    }
  },

  damagePart(part, d, x, y) {
    const B = this.current;
    if (!B || B.dying || !part.alive) return;
    part.hp -= d;
    part.flash = 0.08;
    Audio.sfx.hit();
    if (chance(0.3)) FX.hitSpark(x, y, Math.atan2(y - part.y, x - part.x) + Math.PI, '#ffe0a0');
    if (part.hp <= 0) {
      part.alive = false;
      part.hp = 0;
      FX.explosion(part.x, part.y, part.main ? 2.4 : 1.8);
      FX.shake(7, 0.3);
      Audio.sfx.boom(1.1);
      if (part.drop && chance(part.drop)) Pickups.spawn(pickDropType(), part.x, part.y);
      if (part.main) this._startDying(B);
      else if (B.id === 'aegis') this._checkPhase(B);
    }
  },

  _startDying(B) {
    B.dying = true;
    B.deathT = 0;
    B.boomT = 0;
    BEAM.set(false, 0);
  },

  update(dt) {
    const B = this.current;
    if (!B) return;
    B.t += dt;
    for (const p of B.parts) if (p.flash > 0) p.flash -= dt;

    // death sequence
    if (B.dying) {
      B.deathT += dt;
      B.boomT -= dt;
      if (B.boomT <= 0) {
        B.boomT = 0.12;
        const px = B.x + rand(-B.parts[0].w / 2, B.parts[0].w / 2) * 0.8;
        const py = B.y + rand(-B.parts[0].h / 2, B.parts[0].h / 2) * 0.8;
        FX.explosion(px, py, rand(0.8, 1.7));
        FX.shake(4, 0.12);
        Audio.sfx.boom(rand(0.4, 0.9));
      }
      if (B.deathT > 2.1) {
        for (let i = 0; i < 4; i++) FX.explosion(B.x + rand(-80, 80), B.y + rand(-60, 60), rand(1.5, 2.6));
        FX.flash([255, 255, 255], 0.75);
        FX.shake(14, 0.5);
        FX.slowmo(0.25, 0.8);
        Audio.sfx.bossDown();
        const bonus = (B.id === 'razor' ? 10000 : B.id === 'levi' ? 20000 : 30000) * (1 + (Game.sector - 1) * 0.4);
        addScore(bonus, B.x, B.y);
        // pickup shower
        const types = shuffle(['power', 'power', 'beam', 'missile', 'shield']);
        for (let i = 0; i < 3; i++) {
          Pickups.spawn(types[i], B.x - 40 - i * 60, clamp(B.y + (i - 1) * 90, 90, VH - 90));
        }
        this.current = null;
        onBossDefeated(B);
      }
      return;
    }

    // entry
    if (B.entry < 1) {
      B.entry = Math.min(1, B.entry + dt / 2.1);
      B.x = lerp(VW + 420, B.id === 'aegis' ? VW - 250 : B.id === 'levi' ? VW - 340 : VW - 330, easeOutCubic(B.entry));
      B.y = lerp(B.y, VH / 2, clamp(dt * 2, 0, 1));
      this._positionParts(B, dt);
      return;
    }

    this._updatePatterns(B, dt);
    this._positionParts(B, dt);
  },

  _positionParts(B, dt) {
    if (B.id === 'levi') {
      B.trail.unshift({ x: B.x, y: B.y });
      if (B.trail.length > 340) B.trail.pop();
      const idxs = [0, 18, 36, 56];
      for (let i = 0; i < B.parts.length; i++) {
        const p = B.parts[i];
        const idx = Math.min(B.trail.length - 1, idxs[i]);
        p.x = B.trail[idx].x;
        p.y = B.trail[idx].y;
      }
    } else if (B.id === 'aegis') {
      const offs = [[0, 0], [-150, -145], [-150, 145], [-192, 0]];
      for (let i = 0; i < B.parts.length; i++) {
        B.parts[i].x = B.x + offs[i][0];
        B.parts[i].y = B.y + offs[i][1] + (i > 0 ? Math.sin(B.t * 1.3 + i * 2) * 5 : 0);
      }
    } else {
      B.parts[0].x = B.x;
      B.parts[0].y = B.y;
    }
  },

  _checkPhase(B) {
    const mods = B.mods.map(i => B.parts[i].alive).every(a => !a);
    const some = B.mods.some(i => !B.parts[i].alive);
    if (mods) B.phase = 3;
    else if (some) B.phase = Math.max(B.phase, 2);
  },

  _updatePatterns(B, dt) {
    const s = sectorScale(Game.sector);
    if (B.id === 'razor') {
      const P = B.parts[0];
      B.moveT -= dt;
      if (B.moveT <= 0) {
        B.moveT = B.phase === 1 ? rand(2.2, 3.2) : rand(1.5, 2.4);
        B.mx = rand(VW - 540, VW - 250);
        B.my = rand(150, VH - 150);
      }
      const k = 1 - Math.exp(-dt * (B.phase === 1 ? 1.6 : 2.2));
      B.x += (B.mx - B.x) * k;
      B.y += (B.my - B.y) * k;
      if (!B.phase2Done && P.hp < P.maxHp * 0.55) {
        B.phase = 2; B.phase2Done = true;
        FX.flash([255, 80, 80], 0.15);
        FX.popup('RAZORWING ENRAGED', B.x, B.y - 90, '#ff6b6b', 18);
        Audio.sfx.warning();
      }
      P.fireT -= dt;
      if (P.fireT <= 0 && P.alive) {
        P.fireT = B.phase === 1 ? 2.3 : 1.7;
        this._aimSpread(P.x - 120, P.y, 5, 0.62, 300, '#ff5ad0');
        FX.muzzle(P.x - 130, P.y, 0);
        if (B.phase === 2) {
          P.ringT -= dt;
          if (P.ringT <= 0) { P.ringT = 4.2; this._ring(P.x, P.y, 12, 215, '#ff8a3d', B.t); }
        }
      }
    } else if (B.id === 'levi') {
      const head = B.parts[0];
      if (B.phase === 1) {
        B.x = VW - 340 + Math.sin(B.t * 0.5) * 120;
        B.y = VH / 2 + Math.sin(B.t * 0.85) * 230;
        B.spdMul = 1;
      } else if (B.phase === 2) {
        B.x = VW * 0.5 + Math.sin(B.t * 0.42) * VW * 0.34;
        B.y = VH / 2 + Math.sin(B.t * 1.35) * 280;
        B.spdMul = 1.25;
      } else {
        B.x = VW * 0.5 + Math.sin(B.t * 0.6) * VW * 0.36;
        B.y = VH / 2 + Math.sin(B.t * 1.9) * 300;
        B.spdMul = 1.6;
      }
      if (!B._p2 && head.hp < head.maxHp * 0.62) {
        B.phase = 2; B._p2 = true;
        FX.flash([200, 130, 255], 0.15);
        FX.popup('LEVIATHAN AWAKENED', B.x, B.y - 80, '#d08bff', 18);
      }
      if (!B._p3 && head.hp < head.maxHp * 0.28) {
        B.phase = 3; B._p3 = true;
        FX.flash([255, 100, 80], 0.18);
        FX.popup('LEVIATHAN FURIOUS', B.x, B.y - 80, '#ff6b6b', 18);
        Audio.sfx.warning();
      }
      // head fire
      head.fireT -= dt;
      if (head.fireT <= 0 && head.alive) {
        head.fireT = B.phase === 1 ? 1.9 : B.phase === 2 ? 1.5 : 1.2;
        this._aimSpread(head.x - 50, head.y, B.phase === 1 ? 3 : 5, 0.42, 280, '#c084fc');
      }
      // phase 3 spiral
      if (B.phase === 3 && head.alive) {
        B.spT -= dt;
        if (B.spT <= 0) {
          B.spT = 0.16;
          B.spAng += 0.42;
          for (const off of [0, Math.PI]) {
            Bullets.spawnE(head.x, head.y, Math.cos(B.spAng + off) * 240 * s.bullet, Math.sin(B.spAng + off) * 240 * s.bullet, 5, 'orb', '#ff8a3d');
          }
        }
      }
      // mid part rings
      for (const idx of [1, 2]) {
        const p = B.parts[idx];
        if (!p.alive) continue;
        p.ringT -= dt;
        if (p.ringT <= 0) {
          p.ringT = idx === 1 ? 3.8 : 4.7;
          this._ring(p.x, p.y, idx === 1 ? 6 : 8, 175, '#8ab4ff', p.ang);
        }
      }
    } else { // aegis
      const core = B.parts[0];
      B.y = VH / 2 + Math.sin(B.t * 0.35) * 115;
      B.x = VW - 250 + Math.sin(B.t * 0.2) * 14;
      this._checkPhase(B);
      // modules
      const modDefs = [
        [1, 0.0], [2, 1.0], [3, 2.0],
      ];
      for (const [mi, off] of modDefs) {
        const m = B.parts[mi];
        if (!m.alive) continue;
        m.fireT -= dt;
        m.ang = Player.alive ? Math.atan2(Player.y - m.y, Player.x - m.x) : Math.PI;
        if (m.fireT <= 0) {
          if (mi === 3) {
            m.fireT = 3.4;
            m.burst = 5; m.burstT = 0;
            m.ang = Player.alive ? Math.atan2(Player.y - m.y, Player.x - m.x) : Math.PI;
          } else {
            m.fireT = (2.0 / (B.phase >= 2 ? 1.3 : 1)) + off * 0.001;
            this._aimSpread(m.x - 30, m.y, 3, 0.4, 290, '#ff5ad0');
            FX.muzzle(m.x - 34, m.y, m.ang);
          }
        }
        if (m.burst > 0) {
          m.burstT -= dt;
          if (m.burstT <= 0) {
            m.burstT = 0.14; m.burst--;
            Bullets.spawnE(m.x - 40, m.y, Math.cos(m.ang) * 330 * s.bullet, Math.sin(m.ang) * 330 * s.bullet, 5, 'dart', '#ff8a3d');
            FX.muzzle(m.x - 44, m.y, m.ang);
          }
        }
        // miner drops from center module
        if (mi === 3 && Player.alive) {
          m.ringT -= dt;
          if (m.ringT <= 0) {
            m.ringT = 7;
            for (const oy of [-50, 50]) {
              Enemies.spawn('miner', { x: m.x - 20, y: clamp(m.y + oy, 80, VH - 80) });
            }
            FX.popup('MINES DEPLOYED', m.x, m.y - 60, '#ffb14a', 14);
          }
        }
      }
      // core behavior
      if (B.phase >= 2) {
        core.fireT -= dt;
        if (core.fireT <= 0) {
          core.fireT = 2.6;
          this._aimSpread(B.x - 70, B.y, 4, 0.5, 300, '#7ff3ff');
          FX.muzzle(B.x - 80, B.y, 0);
        }
      }
      if (B.phase === 3) {
        core.ringT -= dt;
        if (core.ringT <= 0) { core.ringT = 3; this._ring(B.x - 40, B.y, 16, 200, '#c084fc', B.t); }
        B.sa += dt * 2.6;
        B.smokeT -= dt;
        if (B.smokeT <= 0) {
          B.smokeT = 0.15;
          for (const off of [0, 2.1, 4.2]) {
            const a = B.sa + off;
            Bullets.spawnE(B.x - 40, B.y, Math.cos(a) * 245 * s.bullet, Math.sin(a) * 245 * s.bullet, 5, 'orb', '#ff5ad0');
          }
        }
        // smoke from dead modules
        for (const mi of B.mods) {
          const m = B.parts[mi];
          if (!m.alive && chance(dt * 2)) FX.smokePuff(m.x + rand(-14, 14), m.y + rand(-14, 14), rand(8, 16));
        }
      }
    }
  },

  // ---------------- boss rendering ----------------
  draw(ctx) {
    const B = this.current;
    if (!B) return;
    const jitter = B.dying ? rand(-3, 3) : 0;
    const flick = B.dying && Math.floor(B.t * 20) % 2 === 0 ? 0.4 : 1;
    ctx.save();
    ctx.globalAlpha = flick;
    if (B.id === 'razor') this._drawRazor(ctx, B, jitter);
    else if (B.id === 'levi') this._drawLevi(ctx, B);
    else this._drawAegis(ctx, B, jitter);
    ctx.restore();
  },

  _drawRazor(ctx, B, jx) {
    const P = B.parts[0];
    const t = B.t;
    const flap = 1 + Math.sin(t * 2.3) * 0.06;
    ctx.save();
    ctx.translate(P.x + jx, P.y);
    // wings
    for (const d of [-1, 1]) {
      ctx.save();
      ctx.scale(1, d * flap);
      ctx.beginPath();
      ctx.moveTo(34, 0);
      ctx.lineTo(-52, -62);
      ctx.lineTo(-98, -36);
      ctx.lineTo(-24, -8);
      ctx.closePath();
      ctx.fillStyle = '#232c44';
      ctx.fill();
      ctx.strokeStyle = 'rgba(139,92,246,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(139,92,246,0.25)';
      ctx.beginPath();
      ctx.moveTo(-40, -48); ctx.lineTo(-88, -34); ctx.lineTo(-44, -26);
      ctx.closePath(); ctx.fill();
      // wingtip light
      ctx.globalCompositeOperation = 'lighter';
      const g = FX.glowSprite('rgba(255,90,208,0.9)');
      const ls = 18 + Math.sin(t * 6) * 4;
      ctx.drawImage(g, -98 - ls / 2, -36 - ls / 2, ls, ls);
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();
    }
    // fuselage
    ctx.beginPath();
    ctx.moveTo(-118, 0);
    ctx.lineTo(-64, -20); ctx.lineTo(36, -24); ctx.lineTo(86, -13); ctx.lineTo(98, 0);
    ctx.lineTo(86, 13); ctx.lineTo(36, 24); ctx.lineTo(-64, 20);
    ctx.closePath();
    const g2 = ctx.createLinearGradient(0, -24, 0, 24);
    g2.addColorStop(0, '#414b6e'); g2.addColorStop(1, '#1c2338');
    ctx.fillStyle = g2; ctx.fill();
    ctx.strokeStyle = 'rgba(139,92,246,0.45)'; ctx.lineWidth = 2; ctx.stroke();
    // plate lines
    ctx.strokeStyle = 'rgba(10,14,24,0.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-58, -12); ctx.lineTo(60, -12);
    ctx.moveTo(-58, 12); ctx.lineTo(60, 12);
    ctx.stroke();
    // beak
    ctx.beginPath();
    ctx.moveTo(-116, 2); ctx.lineTo(-160, -8); ctx.lineTo(-114, 10);
    ctx.closePath();
    ctx.fillStyle = '#8a5a2a'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,177,74,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
    // eye
    ctx.globalCompositeOperation = 'lighter';
    const es = (B.phase === 2 ? 26 : 18) + Math.sin(t * 5) * 4;
    const eg = FX.glowSprite(B.phase === 2 ? 'rgba(255,59,59,1)' : 'rgba(255,90,120,0.9)');
    ctx.drawImage(eg, -86 - es / 2, -8 - es / 2, es, es);
    // engine
    const eng = 30 + Math.sin(t * 9) * 8;
    const eg2 = FX.glowSprite('rgba(176,107,255,0.8)');
    ctx.drawImage(eg2, 88 - eng / 2, -eng / 2, eng, eng);
    ctx.globalCompositeOperation = 'source-over';
    // hit flash
    if (P.flash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(P.flash / 0.08, 0, 1) * 0.7;
      const fg = FX.glowSprite('rgba(255,255,255,0.9)');
      const fs = 260;
      ctx.drawImage(fg, -fs / 2, -fs / 2 + 6, fs, fs * 0.7);
    }
    ctx.restore();
  },

  _drawLevi(ctx, B) {
    const trail = B.trail;
    if (!trail || trail.length < 10) return;
    // body length limited by furthest alive part
    const idxs = [0, 18, 36, 56];
    let maxI = 0;
    for (let i = B.parts.length - 1; i >= 0; i--) {
      if (B.parts[i].alive) { maxI = Math.max(maxI, idxs[i]); break; }
    }
    // segments (tail to head)
    for (let i = maxI; i >= 0; i -= 3) {
      const p = trail[Math.min(i, trail.length - 1)];
      const q = trail[Math.min(i + 4, trail.length - 1)];
      const a = Math.atan2(p.y - q.y, p.x - q.x);
      const f = clamp(1 - i / 70, 0.35, 1);
      const rx = (30 + 8 * f), ry = (22 + 5 * f);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(a);
      const g = ctx.createLinearGradient(0, -ry, 0, ry);
      g.addColorStop(0, '#31405f'); g.addColorStop(1, '#161f33');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(124,58,237,0.4)'; ctx.lineWidth = 1.8; ctx.stroke();
      // spikes
      ctx.fillStyle = '#3d4c6e';
      for (const d of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-rx * 0.4, d * ry * 0.85);
        ctx.lineTo(-rx * 0.1, d * (ry * 0.85 + 9));
        ctx.lineTo(rx * 0.2, d * ry * 0.85);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    // part cores
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of B.parts) {
      if (!p.alive) continue;
      const cs = 34 + Math.sin(B.t * 4 + p.x * 0.01) * 6;
      const g = FX.glowSprite('rgba(192,132,252,0.75)');
      ctx.drawImage(g, p.x - cs / 2, p.y - cs / 2, cs, cs);
      if (p.flash > 0) {
        ctx.globalAlpha = clamp(p.flash / 0.08, 0, 1) * 0.8;
        const fg = FX.glowSprite('rgba(255,255,255,0.9)');
        const fs = Math.max(p.w, p.h) * 1.6;
        ctx.drawImage(fg, p.x - fs / 2, p.y - fs / 2, fs, fs);
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
    // head
    const head = B.parts[0];
    if (head.alive) {
      const p = trail[0];
      const q = trail[6];
      const a = Math.atan2(p.y - q.y, p.x - q.x);
      const jaw = 0.25 + Math.max(0, Math.sin(B.t * 3.2)) * 0.3 + (head.fireT < 0.25 ? 0.3 : 0);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(a);
      // lower jaw
      ctx.save();
      ctx.rotate(jaw * 0.4);
      ctx.fillStyle = '#26314e';
      ctx.beginPath();
      ctx.moveTo(52, 4); ctx.lineTo(14, 20); ctx.lineTo(-34, 24); ctx.lineTo(-14, 8);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(124,58,237,0.4)'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.restore();
      // skull
      ctx.beginPath();
      ctx.moveTo(58, 0);
      ctx.lineTo(34, -24); ctx.lineTo(-24, -30); ctx.lineTo(-48, -10); ctx.lineTo(-42, 8); ctx.lineTo(8, 14); ctx.lineTo(46, 8);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, -30, 0, 14);
      g.addColorStop(0, '#37476c'); g.addColorStop(1, '#1a2338');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(124,58,237,0.5)'; ctx.lineWidth = 2; ctx.stroke();
      // cranial spikes
      ctx.fillStyle = '#41527a';
      for (const [sx, sy, sl] of [[-20, -28, 12], [0, -31, 15], [22, -26, 10]]) {
        ctx.beginPath();
        ctx.moveTo(sx - 5, sy); ctx.lineTo(sx, sy - sl); ctx.lineTo(sx + 5, sy);
        ctx.closePath(); ctx.fill();
      }
      // eye
      ctx.globalCompositeOperation = 'lighter';
      const es = 16 + Math.sin(B.t * 5) * 3;
      ctx.drawImage(FX.glowSprite('rgba(192,132,252,1)'), 18 - es / 2, -12 - es / 2, es, es);
      ctx.fillStyle = '#12081f';
      ctx.beginPath(); ctx.arc(20, -12, 3, 0, TAU); ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      // mouth glow
      ctx.globalCompositeOperation = 'lighter';
      const ms = 20;
      ctx.drawImage(FX.glowSprite('rgba(255,90,120,0.5)'), 34 - ms / 2, 2 - ms / 2, ms, ms);
      ctx.restore();
    }
  },

  _drawAegis(ctx, B, jx) {
    const core = B.parts[0];
    const t = B.t;
    const phase = B.phase;
    ctx.save();
    ctx.translate(B.x + jx, B.y);
    // gear ring
    ctx.save();
    ctx.rotate(t * 0.18);
    ctx.fillStyle = '#2a3350';
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate(i * TAU / 12);
      ctx.fillRect(108, -7, 18, 14);
      ctx.restore();
    }
    ctx.restore();
    // main disc
    const g = ctx.createRadialGradient(0, -30, 20, 0, 0, 115);
    g.addColorStop(0, '#2c3554'); g.addColorStop(1, '#141a2c');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(103,232,249,0.3)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 108, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(103,232,249,0.15)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 84, 0, TAU); ctx.stroke();
    // hex plate
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + Math.PI / 6;
      const px = Math.cos(a) * 64, py = Math.sin(a) * 64;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#232c48'; ctx.fill();
    ctx.strokeStyle = 'rgba(103,232,249,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    // core eye
    const coreA = phase === 3 ? 0.9 : phase === 2 ? 0.55 : 0.25;
    ctx.globalCompositeOperation = 'lighter';
    const cs = (phase === 3 ? 120 : 70) + Math.sin(t * (phase === 3 ? 8 : 3)) * 10;
    ctx.globalAlpha = coreA;
    ctx.drawImage(FX.glowSprite(phase === 3 ? 'rgba(220,180,255,1)' : 'rgba(103,232,249,0.9)'), -cs / 2, -cs / 2, cs, cs);
    ctx.globalAlpha = 1;
    // phase 3 emitter arms
    if (phase === 3) {
      for (const off of [0, TAU / 3, TAU * 2 / 3]) {
        const a = B.sa + off;
        ctx.strokeStyle = 'rgba(220,180,255,0.6)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
        ctx.lineTo(Math.cos(a) * 80, Math.sin(a) * 80);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    // lights
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + t * 0.3;
      const on = (Math.sin(t * 3 + i * 1.3) > 0.2);
      ctx.fillStyle = on ? 'rgba(255,209,102,0.95)' : 'rgba(255,209,102,0.2)';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 94, Math.sin(a) * 94, 3, 0, TAU);
      ctx.fill();
    }
    // antenna
    ctx.strokeStyle = 'rgba(150,165,200,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(70, -80); ctx.lineTo(104, -118); ctx.stroke();
    ctx.fillStyle = 'rgba(255,90,90,0.9)';
    ctx.beginPath(); ctx.arc(104, -118, 3 + Math.sin(t * 4) * 1.2, 0, TAU); ctx.fill();
    // core hit flash
    if (core.flash > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = clamp(core.flash / 0.08, 0, 1) * 0.6;
      const fg = FX.glowSprite('rgba(255,255,255,0.9)');
      ctx.drawImage(fg, -130, -130, 260, 260);
    }
    ctx.restore();
    // modules
    for (const mi of B.mods) {
      const m = B.parts[mi];
      if (!m.alive) continue;
      const ta = Player.alive ? Math.atan2(Player.y - m.y, Player.x - m.x) : Math.PI;
      ctx.save();
      ctx.translate(m.x, m.y);
      // base
      ctx.beginPath();
      ctx.moveTo(-26, 34); ctx.lineTo(26, 34); ctx.lineTo(18, -30); ctx.lineTo(-18, -30);
      ctx.closePath();
      ctx.fillStyle = '#262e48'; ctx.fill();
      ctx.strokeStyle = 'rgba(176,107,255,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
      // turret head
      const g2 = ctx.createRadialGradient(-6, -8, 2, 0, 0, 24);
      g2.addColorStop(0, '#4a567e'); g2.addColorStop(1, '#252c44');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(176,107,255,0.5)'; ctx.stroke();
      // barrel
      ctx.save();
      ctx.rotate(ta);
      ctx.fillStyle = '#5a6480';
      ctx.fillRect(8, -5, 34, 10);
      ctx.fillStyle = '#8a94b0';
      ctx.fillRect(38, -6, 6, 12);
      ctx.restore();
      // red light
      ctx.globalCompositeOperation = 'lighter';
      const ls = 14 + Math.sin(t * 6 + mi) * 4;
      ctx.drawImage(FX.glowSprite('rgba(255,90,90,0.85)'), -ls / 2, -ls / 2, ls, ls);
      ctx.globalCompositeOperation = 'source-over';
      if (m.flash > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = clamp(m.flash / 0.08, 0, 1) * 0.8;
        const fg = FX.glowSprite('rgba(255,255,255,0.9)');
        ctx.drawImage(fg, -50, -50, 100, 100);
      }
      ctx.restore();
    }
  },
};

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// build sprite cache on load
_buildSprites();
