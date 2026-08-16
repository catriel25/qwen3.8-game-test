'use strict';
// ============================================================
// NOVA STRIKE — background.js
// Procedural parallax space: nebulae, starfields, planets,
// sector color grading, warp travel effect.
// ============================================================

const BG = {
  t: 0,
  warpT: 0, warpDur: 2.4,
  speedMul: 1,
  layers: [],        // star layers
  nebs: [],          // pre-rendered nebula canvases per sector [ [far, near], ... ]
  off: [0, 0],       // nebula scroll offsets
  plan: [],          // planets
  nextPlanet: 6,
  meteor: null, nextMeteor: 5,
  bgTop: [5, 10, 22], bgBot: [11, 21, 38],       // current (rgb)
  bgTopT: [5, 10, 22], bgBotT: [11, 21, 38],     // target
  vign: null,
  sector: 1,

  _SECTORS: [
    { top: [5, 10, 24], bot: [12, 24, 46],
      pal: ['#0d3d52', '#116077', '#153a66', '#0c2f4d'] },
    { top: [10, 7, 22], bot: [26, 12, 44],
      pal: ['#2c1c58', '#4a2470', '#27407a', '#57256b'] },
    { top: [18, 6, 9], bot: [42, 12, 17],
      pal: ['#5a1e1a', '#6b2a30', '#3a1440', '#7a3a1a'] },
  ],

  _hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; },

  init() {
    // star layers: [count, speed, sizeMin, sizeMax, alpha]
    const defs = [
      [120, 9, 0.7, 1.5, 0.55],
      [70, 26, 1.1, 2.1, 0.75],
      [34, 62, 1.7, 3.0, 1.0],
    ];
    this.layers = defs.map(d => {
      const stars = [];
      for (let i = 0; i < d[0]; i++) stars.push({
        x: rand(0, VW), y: rand(0, VH), s: rand(d[2], d[3]),
        ph: rand(0, TAU), tw: rand(1.5, 4),
      });
      return { stars, sp: d[1], a: d[4] };
    });
    // pre-render nebulas per sector
    this.nebs = this._SECTORS.map(sec => [this._makeNebula(sec.pal, 0.075, 1.0), this._makeNebula(sec.pal, 0.13, 0.6)]);
    // vignette
    const v = makeCanvas(VW, VH);
    const c = v.getContext('2d');
    const g = c.createRadialGradient(VW / 2, VH / 2, VH * 0.42, VW / 2, VH / 2, VH * 0.85);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,10,0.55)');
    c.fillStyle = g; c.fillRect(0, 0, VW, VH);
    this.vign = v;
  },

  _makeNebula(pal, alphaBase, scale) {
    const c = makeCanvas(1600, VH);
    const x = c.getContext('2d');
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const col = this._hex(pick(pal));
      const r = rand(150, 480) * scale;
      const px = rand(0, 1600), py = rand(-80, VH + 80);
      const a = rand(alphaBase * 0.6, alphaBase * 1.5);
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`);
      g.addColorStop(0.55, `rgba(${col[0]},${col[1]},${col[2]},${a * 0.35})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(px - r, py - r, r * 2, r * 2);
    }
    // faint filaments
    for (let i = 0; i < 8; i++) {
      const col = this._hex(pick(pal));
      x.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${rand(0.02, 0.05)})`;
      x.lineWidth = rand(20, 70);
      x.beginPath();
      let px = rand(0, 1600), py = rand(0, VH);
      x.moveTo(px, py);
      for (let j = 0; j < 5; j++) { px += rand(-260, 260); py += rand(-120, 120); x.lineTo(px, py); }
      x.stroke();
    }
    return c;
  },

  setSector(n) {
    this.sector = n;
    const s = this._SECTORS[(Math.max(1, n) - 1) % 3];
    this.bgTopT = s.top.slice();
    this.bgBotT = s.bot.slice();
  },

  warp(dur) { this.warpDur = dur || 2.4; this.warpT = this.warpDur; },

  update(dt) {
    this.t += dt;
    // warp envelope
    let target = 1;
    if (this.warpT > 0) {
      this.warpT -= dt;
      const p = clamp(1 - this.warpT / this.warpDur, 0, 1);
      target = 1 + 20 * Math.sin(p * Math.PI);
    }
    this.speedMul += (target - this.speedMul) * clamp(dt * 6, 0, 1);
    // stars
    for (const L of this.layers) {
      for (const s of L.stars) {
        s.x -= L.sp * this.speedMul * dt;
        if (s.x < -24) { s.x += VW + 48; s.y = rand(0, VH); }
      }
    }
    // nebula scroll
    this.off[0] = (this.off[0] + 7 * this.speedMul * dt) % 1600;
    this.off[1] = (this.off[1] + 20 * this.speedMul * dt) % 1600;
    // color grade tween
    const k = clamp(dt * 0.8, 0, 1);
    for (let i = 0; i < 3; i++) {
      this.bgTop[i] += (this.bgTopT[i] - this.bgTop[i]) * k;
      this.bgBot[i] += (this.bgBotT[i] - this.bgBot[i]) * k;
    }
    // planets
    this.nextPlanet -= dt;
    if (this.nextPlanet <= 0 && this.plan.length < 2) {
      this.nextPlanet = rand(20, 34);
      const r = rand(46, 128);
      this.plan.push({
        x: VW + r + 60, y: rand(80, VH - 80), r,
        col: pick(['#7c9cd8', '#d8a87c', '#9c7cd8', '#7cd8b8', '#d87c8a', '#b8c8e0']),
        ring: chance(0.45), tilt: rand(-0.5, 0.5), sp: rand(14, 26), rot: rand(0, TAU),
      });
    }
    for (let i = this.plan.length - 1; i >= 0; i--) {
      const p = this.plan[i];
      p.x -= p.sp * dt * Math.max(1, this.speedMul * 0.4);
      p.rot += dt * 0.02;
      if (p.x < -p.r - 200) this.plan.splice(i, 1);
    }
    // meteors
    this.nextMeteor -= dt;
    if (this.nextMeteor <= 0) {
      this.nextMeteor = rand(6, 14);
      this.meteor = { x: rand(VW * 0.4, VW), y: rand(0, VH * 0.4), vx: rand(-820, -520), vy: rand(140, 260), life: 0.8 };
    }
    if (this.meteor) {
      const m = this.meteor;
      m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt;
      if (m.life <= 0) this.meteor = null;
    }
  },

  _drawNebula(ctx, cv, off, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(cv, -off, 0);
    ctx.drawImage(cv, 1600 - off, 0);
    ctx.globalAlpha = 1;
  },

  draw(ctx) {
    // base gradient
    const g = ctx.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, `rgb(${this.bgTop[0] | 0},${this.bgTop[1] | 0},${this.bgTop[2] | 0})`);
    g.addColorStop(1, `rgb(${this.bgBot[0] | 0},${this.bgBot[1] | 0},${this.bgBot[2] | 0})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VW, VH);

    const sec = this.nebs[(Math.max(1, this.sector) - 1) % 3];
    this._drawNebula(ctx, sec[0], this.off[0], 0.85);
    this._stars(ctx, this.layers[0], 0.7);

    // planets (behind near nebula)
    for (const p of this.plan) this._planet(ctx, p);

    this._drawNebula(ctx, sec[1], this.off[1], 0.9);
    this._stars(ctx, this.layers[1], 0.9);
    this._stars(ctx, this.layers[2], 1.0, true);

    // meteor
    if (this.meteor) {
      const m = this.meteor, a = clamp(m.life / 0.8, 0, 1);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(200,230,255,${0.7 * a})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 0.09, m.y - m.vy * 0.09);
      ctx.stroke();
      ctx.restore();
    }

    // warp speed lines
    if (this.speedMul > 3) {
      const a = clamp((this.speedMul - 3) / 18, 0, 0.5);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(140,190,255,${a})`;
      for (const L of this.layers) {
        for (let i = 0; i < L.stars.length; i += 2) {
          const s = L.stars[i];
          ctx.lineWidth = s.s * 0.7;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(s.x + 40 * this.speedMul * 0.5, s.y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    ctx.drawImage(this.vign, 0, 0);
  },

  _stars(ctx, L, alphaMul, streaks) {
    const mul = this.speedMul;
    ctx.save();
    for (const s of L.stars) {
      const tw = 0.65 + 0.35 * Math.sin(this.t * s.tw + s.ph);
      const a = L.a * alphaMul * tw;
      ctx.fillStyle = `rgba(210,228,255,${a})`;
      if (streaks && mul > 2.5) {
        const len = Math.min(60, (mul - 1) * 2.2 * (s.s / 1.5));
        ctx.fillRect(s.x, s.y, len, Math.max(0.8, s.s * 0.9));
      } else {
        ctx.fillRect(s.x, s.y, s.s, s.s);
      }
    }
    ctx.restore();
  },

  _planet(ctx, p) {
    const { x, y, r } = p;
    ctx.save();
    // ring (back half)
    if (p.ring) {
      ctx.save();
      ctx.translate(x, y); ctx.rotate(p.tilt);
      ctx.strokeStyle = 'rgba(220,200,160,0.4)';
      ctx.lineWidth = r * 0.16;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.7, r * 0.5, 0, Math.PI, TAU); ctx.stroke();
      ctx.restore();
    }
    // body
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
    g.addColorStop(0, this._lighten(p.col, 60));
    g.addColorStop(0.55, p.col);
    g.addColorStop(1, this._darken(p.col, 90));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    // atmosphere rim
    ctx.strokeStyle = this._lighten(p.col, 80);
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r - 1, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    ctx.globalAlpha = 1;
    // ring (front half)
    if (p.ring) {
      ctx.save();
      ctx.translate(x, y); ctx.rotate(p.tilt);
      ctx.strokeStyle = 'rgba(230,214,178,0.75)';
      ctx.lineWidth = r * 0.16;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.7, r * 0.5, 0, 0, Math.PI); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },

  _rgbCache: {},
  _rgb(h) {
    if (!this._rgbCache[h]) this._rgbCache[h] = this._hex(h);
    return this._rgbCache[h];
  },
  _lighten(h, amt) {
    const c = this._rgb(h);
    return `rgb(${clamp(c[0] + amt, 0, 255)},${clamp(c[1] + amt, 0, 255)},${clamp(c[2] + amt, 0, 255)})`;
  },
  _darken(h, amt) {
    const c = this._rgb(h);
    return `rgb(${clamp(c[0] - amt, 0, 255)},${clamp(c[1] - amt, 0, 255)},${clamp(c[2] - amt, 0, 255)})`;
  },
};
