'use strict';
// ============================================================
// NOVA STRIKE — fx.js
// Particles, explosions, shockwaves, screen shake, flashes,
// slow-motion, hit-stop, score popups, glow sprite cache.
// ============================================================

const FX = {
  P: [], pHead: 0, pCount: 0, CAP: 900,
  pops: [],             // floating score texts
  shakeMag: 0, shakeT: 0, shakeDur: 1,
  flashCol: [255, 255, 255], flashA: 0,
  redA: 0,
  ts: 1, slowT: 0, slowAmt: 1, hitstopT: 0,
  glowCache: {},
  sx: 0, sy: 0,

  reset() {
    this.P.length = 0; this.pHead = 0; this.pCount = 0;
    this.pops.length = 0;
    this.shakeMag = 0; this.flashA = 0; this.redA = 0;
    this.ts = 1; this.slowT = 0; this.hitstopT = 0;
  },

  glowSprite(color) {
    let g = this.glowCache[color];
    if (g) return g;
    const c = makeCanvas(64, 64);
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)');
    gr.addColorStop(0.25, color);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    this.glowCache[color] = c;
    return c;
  },

  _push(p) {
    if (this.pCount < this.CAP) {
      this.P.push(p);
      this.pCount++;
    } else {
      this.P[this.pHead] = p;
      this.pHead = (this.pHead + 1) % this.CAP;
    }
  },

  // ---------------- emitters ----------------
  explosion(x, y, scale, palette) {
    const pal = palette || ['#ffd166', '#ff8a3d', '#ff5a3c', '#fff3d6'];
    const n = Math.floor(16 * scale);
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), sp = rand(40, 340) * (0.5 + scale * 0.5);
      this._push({
        type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(0.25, 0.6), max: 0.6, size: rand(1.5, 3.5) * scale,
        drag: 3, col: pick(pal),
      });
    }
    for (let i = 0; i < 3 * scale; i++) {
      this._push({
        type: 'glow', x: x + rand(-8, 8) * scale, y: y + rand(-8, 8) * scale,
        vx: rand(-30, 30), vy: rand(-30, 30),
        life: rand(0.3, 0.55), max: 0.55, size: rand(26, 60) * scale,
        drag: 1.5, col: pick(pal),
      });
    }
    for (let i = 0; i < Math.max(2, 4 * scale); i++) {
      const a = rand(0, TAU), sp = rand(10, 60);
      this._push({
        type: 'smoke', x: x + rand(-6, 6), y: y + rand(-6, 6),
        vx: Math.cos(a) * sp - 20, vy: Math.sin(a) * sp - 12,
        life: rand(0.5, 1.0), max: 1.0, size: rand(10, 22) * scale,
        drag: 1.2, col: 'rgba(120,110,120,0.28)',
      });
    }
    for (let i = 0; i < Math.max(3, 6 * scale); i++) {
      const a = rand(0, TAU), sp = rand(80, 260) * scale;
      this._push({
        type: 'debris', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(0.4, 0.9), max: 0.9, size: rand(2, 4.5),
        drag: 1.6, rot: rand(0, TAU), vr: rand(-8, 8), col: pick(['#8a8f9e', '#5c6373', pal[1]]),
      });
    }
    this.ring(x, y, 14 * scale, 220 * scale, 'rgba(255,190,120,0.8)');
  },

  ring(x, y, size, expand, col) {
    this._push({ type: 'ring', x, y, vx: 0, vy: 0, life: 0.45, max: 0.45, size, expand, drag: 0, col });
  },

  hitSpark(x, y, ang, col) {
    for (let i = 0; i < 4; i++) {
      const a = ang + rand(-0.7, 0.7), sp = rand(120, 320);
      this._push({
        type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(0.12, 0.3), max: 0.3, size: rand(1.2, 2.4), drag: 4, col: col || '#ffd166',
      });
    }
    this._push({
      type: 'glow', x, y, vx: 0, vy: 0, life: 0.12, max: 0.12, size: 22, drag: 0, col: 'rgba(255,210,140,0.9)',
    });
  },

  muzzle(x, y, ang) {
    this._push({
      type: 'glow', x, y, vx: 0, vy: 0, life: 0.07, max: 0.07,
      size: 26, drag: 0, col: 'rgba(140,235,255,0.95)',
    });
  },

  trail(x, y, col, size) {
    this._push({
      type: 'glow', x, y, vx: rand(-10, 10), vy: rand(-10, 10),
      life: rand(0.18, 0.32), max: 0.32, size: size || 12, drag: 1, col,
    });
  },

  smokePuff(x, y, size) {
    this._push({
      type: 'smoke', x, y, vx: rand(-15, 15), vy: rand(-25, -5),
      life: rand(0.6, 1.2), max: 1.2, size: size || 14, drag: 1, col: 'rgba(110,105,115,0.25)',
    });
  },

  playerDeath(x, y) {
    this.explosion(x, y, 2.6, ['#9fe8ff', '#4fd8ff', '#ffffff', '#ffb347']);
    this.ring(x, y, 30, 420, 'rgba(120,220,255,0.9)');
    this.ring(x, y, 12, 260, 'rgba(255,255,255,0.8)');
    for (let i = 0; i < 14; i++) {
      const a = rand(0, TAU), sp = rand(100, 420);
      this._push({
        type: 'debris', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(0.6, 1.4), max: 1.4, size: rand(2, 5), drag: 1.2,
        rot: rand(0, TAU), vr: rand(-10, 10), col: pick(['#cfe4f5', '#7d94b8', '#4fd8ff']),
      });
    }
  },

  // ---------------- screen effects ----------------
  shake(mag, dur) {
    if (mag > this.shakeMag || this.shakeT <= 0) { this.shakeMag = mag; this.shakeT = dur || 0.3; this.shakeDur = dur || 0.3; }
    else this.shakeT = Math.max(this.shakeT, dur || 0.3);
  },
  flash(col, a) { this.flashCol = col; this.flashA = Math.max(this.flashA, a); },
  redFlash(a) { this.redA = Math.max(this.redA, a); },
  slowmo(amt, dur) { this.slowAmt = amt; this.slowT = Math.max(this.slowT, dur); },
  hitstop(sec) { this.hitstopT = Math.max(this.hitstopT, sec); },

  popup(text, x, y, col, size) {
    if (this.pops.length > 40) this.pops.shift();
    this.pops.push({ text, x, y, col: col || '#ffffff', size: size || 15, t: 0, dur: 0.9, vy: -46 });
  },

  // ---------------- update / draw ----------------
  update(dt) {
    // time scale
    if (this.slowT > 0) {
      this.slowT -= dt;
      this.ts += (this.slowAmt - this.ts) * clamp(dt * 10, 0, 1);
    } else {
      this.ts += (1 - this.ts) * clamp(dt * 4, 0, 1);
    }
    // particles
    for (const p of this.P) {
      if (p.life <= 0) continue;
      p.life -= dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; }
      if (p.type === 'smoke') p.size += dt * 14;
      if (p.type === 'ring') p.size += p.expand * dt;
      if (p.type === 'debris') p.rot += p.vr * dt;
    }
    // popups
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i];
      p.t += dt; p.y += p.vy * dt; p.vy *= Math.exp(-2 * dt);
      if (p.t > p.dur) this.pops.splice(i, 1);
    }
    // shake
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      const k = clamp(this.shakeT / this.shakeDur, 0, 1);
      const m = this.shakeMag * k * k;
      this.sx = rand(-1, 1) * m; this.sy = rand(-1, 1) * m;
    } else { this.sx = 0; this.sy = 0; this.shakeMag = 0; }
    // flashes
    this.flashA = Math.max(0, this.flashA - dt * 2.2);
    this.redA = Math.max(0, this.redA - dt * 1.6);
  },

  draw(ctx) {
    // normal-composite particles first
    for (const p of this.P) {
      if (p.life <= 0) continue;
      const a = clamp(p.life / p.max, 0, 1);
      if (p.type === 'smoke') {
        ctx.globalAlpha = a * 0.9;
        ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill();
      } else if (p.type === 'debris') {
        ctx.globalAlpha = a;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    // additive particles
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.P) {
      if (p.life <= 0) continue;
      const a = clamp(p.life / p.max, 0, 1);
      if (p.type === 'spark') {
        ctx.globalAlpha = a;
        ctx.strokeStyle = p.col;
        ctx.lineWidth = p.size * a;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.stroke();
      } else if (p.type === 'glow') {
        ctx.globalAlpha = a;
        const s = p.size;
        ctx.drawImage(this.glowSprite(p.col), p.x - s / 2, p.y - s / 2, s, s);
      } else if (p.type === 'ring') {
        ctx.globalAlpha = a * 0.9;
        ctx.strokeStyle = p.col;
        ctx.lineWidth = 2.5 * a + 0.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.stroke();
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // popups
    if (this.pops.length) {
      ctx.save();
      ctx.textAlign = 'center';
      for (const p of this.pops) {
        const a = p.t < 0.15 ? p.t / 0.15 : 1 - (p.t - 0.15) / (p.dur - 0.15);
        ctx.globalAlpha = clamp(a, 0, 1);
        ctx.font = `700 ${p.size}px ${FONT_U}`;
        ctx.fillStyle = p.col;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.restore();
    }
  },

  drawOverlays(ctx) {
    if (this.flashA > 0.003) {
      ctx.fillStyle = `rgba(${this.flashCol[0]},${this.flashCol[1]},${this.flashCol[2]},${this.flashA})`;
      ctx.fillRect(0, 0, VW, VH);
    }
    if (this.redA > 0.003) {
      const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VH * 0.75);
      g.addColorStop(0, 'rgba(255,0,40,0)');
      g.addColorStop(1, `rgba(255,20,50,${this.redA})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, VH);
    }
  },
};
