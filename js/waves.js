'use strict';
// ============================================================
// NOVA STRIKE — waves.js
// Sector script, wave data → timed spawn events, director.
// ============================================================

const SECTORS = [
  {
    name: 'ORBITAL SHIELDS',
    sub: 'SECTOR 1',
    palette: { neb: [110, 60, 160], grad: [64, 14, 84], accent: '#8be9fd' },
    boss: 'razor',
    bossName: 'RAZORWING',
  },
  {
    name: 'CRYO FIELDS',
    sub: 'SECTOR 2',
    palette: { neb: [50, 120, 200], grad: [8, 30, 78], accent: '#6fa8ff' },
    boss: 'levi',
    bossName: 'LEVIATHAN',
  },
  {
    name: 'CORE BASTION',
    sub: 'SECTOR 3',
    palette: { neb: [200, 70, 90], grad: [78, 12, 34], accent: '#ff8a3d' },
    boss: 'aegis',
    bossName: 'AEGIS FORTRESS',
  },
];

function sectorScale(sector) {
  const n = Math.max(1, sector);
  return {
    hp: 1 + (n - 1) * 0.22,
    bullet: 1 + (n - 1) * 0.08,
    count: 1 + (n - 1) * 0.18,
  };
}

// ---- wave data (campaign sectors 1..3) ----
const WAVES = {
  1: [
    [
      { t: 0.0, n: 4, type: 'drone', f: 0.4, y: 0.5, a: 0.14, x: 0 },
    ],
    [
      { t: 0.0, n: 5, type: 'drone', f: 0.35, y: 0.3, a: 0.1 },
      { t: 3.5, n: 2, type: 'fighter', f: 1.6, y: 0.7, a: 0.1 },
    ],
    [
      { t: 0.0, n: 1, type: 'tank', f: 1, y: 0.5, a: 0 },
      { t: 1.5, n: 5, type: 'drone', f: 0.35, y: 0.35, a: 0.12 },
      { t: 4.0, n: 2, type: 'miner', f: 2, y: 0.5, a: 0.2 },
    ],
    [
      { t: 0.0, n: 2, type: 'tank', f: 1.2, y: 0.4, a: 0.15 },
      { t: 1.0, n: 1, type: 'spinner', f: 1, y: 0.6, a: 0 },
      { t: 5.0, n: 4, type: 'fighter', f: 0.8, y: 0.5, a: 0.12 },
    ],
    [
      { t: 0.0, n: 2, type: 'turret', f: 0.6, y: 0.3, a: 0.15 },
      { t: 1.0, n: 6, type: 'drone', f: 0.3, y: 0.6, a: 0.08 },
      { t: 6.0, n: 2, type: 'fighter', f: 1.2, y: 0.5, a: 0.1 },
      { t: 8.5, n: 1, type: 'tank', f: 1, y: 0.5, a: 0 },
    ],
  ],
  2: [
    [
      { t: 0.0, n: 2, type: 'tank', f: 1, y: 0.45, a: 0.1 },
      { t: 2.0, n: 5, type: 'fighter', f: 0.5, y: 0.5, a: 0.12 },
    ],
    [
      { t: 0.0, n: 2, type: 'spinner', f: 0.7, y: 0.35, a: 0.15 },
      { t: 1.5, n: 6, type: 'drone', f: 0.3, y: 0.55, a: 0.1 },
      { t: 4.0, n: 2, type: 'miner', f: 1.6, y: 0.5, a: 0.25 },
    ],
    [
      { t: 0.0, n: 1, type: 'carrier', f: 1, y: 0.5, a: 0 },
      { t: 2.0, n: 2, type: 'turret', f: 0.8, y: 0.3, a: 0.15 },
      { t: 6.0, n: 4, type: 'fighter', f: 0.7, y: 0.7, a: 0.1 },
    ],
    [
      { t: 0.0, n: 3, type: 'tank', f: 0.9, y: 0.5, a: 0.12 },
      { t: 2.0, n: 3, type: 'spinner', f: 0.6, y: 0.4, a: 0.15 },
      { t: 7.0, n: 2, type: 'miner', f: 1.8, y: 0.5, a: 0.2 },
    ],
    [
      { t: 0.0, n: 1, type: 'carrier', f: 1, y: 0.35, a: 0 },
      { t: 0.0, n: 2, type: 'turret', f: 0.9, y: 0.7, a: 0.12 },
      { t: 3.0, n: 3, type: 'tank', f: 0.8, y: 0.5, a: 0.1 },
      { t: 8.0, n: 5, type: 'drone', f: 0.3, y: 0.5, a: 0.1 },
    ],
  ],
  3: [
    [
      { t: 0.0, n: 3, type: 'tank', f: 0.8, y: 0.5, a: 0.1 },
      { t: 1.5, n: 4, type: 'spinner', f: 0.5, y: 0.45, a: 0.12 },
      { t: 5.0, n: 2, type: 'turret', f: 0.7, y: 0.7, a: 0.1 },
    ],
    [
      { t: 0.0, n: 2, type: 'carrier', f: 1.2, y: 0.4, a: 0.15 },
      { t: 3.0, n: 2, type: 'miner', f: 1.4, y: 0.6, a: 0.2 },
      { t: 6.0, n: 5, type: 'fighter', f: 0.4, y: 0.5, a: 0.1 },
    ],
    [
      { t: 0.0, n: 4, type: 'turret', f: 0.5, y: 0.5, a: 0.08 },
      { t: 2.0, n: 3, type: 'tank', f: 0.7, y: 0.4, a: 0.1 },
      { t: 6.5, n: 3, type: 'spinner', f: 0.6, y: 0.6, a: 0.1 },
    ],
    [
      { t: 0.0, n: 2, type: 'carrier', f: 1.0, y: 0.3, a: 0.15 },
      { t: 0.0, n: 2, type: 'tank', f: 0.9, y: 0.7, a: 0.1 },
      { t: 4.0, n: 2, type: 'spinner', f: 0.8, y: 0.5, a: 0.1 },
      { t: 8.0, n: 3, type: 'miner', f: 1.2, y: 0.5, a: 0.15 },
    ],
    [
      { t: 0.0, n: 3, type: 'tank', f: 0.7, y: 0.5, a: 0.1 },
      { t: 1.5, n: 4, type: 'spinner', f: 0.45, y: 0.4, a: 0.12 },
      { t: 4.0, n: 3, type: 'turret', f: 0.6, y: 0.7, a: 0.08 },
      { t: 8.0, n: 4, type: 'fighter', f: 0.5, y: 0.6, a: 0.1 },
    ],
  ],
};

// endless pool (weighted)
const ENDLESS_POOL = [
  ['drone', 24],
  ['fighter', 18],
  ['tank', 12],
  ['spinner', 10],
  ['turret', 8],
  ['carrier', 6],
  ['miner', 8],
];

function _pickPoolType() {
  let total = 0;
  for (const [, w] of ENDLESS_POOL) total += w;
  let r = Math.random() * total;
  for (const [t, w] of ENDLESS_POOL) {
    r -= w;
    if (r <= 0) return t;
  }
  return 'drone';
}

function genEndlessWave(n, sector) {
  // n: endless wave number (1-based), sector: current sector index
  const entries = [];
  const nGroups = 2 + Math.min(4, 2 + Math.floor(n / 2));
  const baseN = 2 + Math.floor(n * 0.55) + Math.floor((sector - 3) * 0.8);
  for (let i = 0; i < nGroups; i++) {
    const count = Math.max(2, Math.round((baseN / nGroups) * (0.8 + Math.random() * 0.5) * (1 + sector * 0.05)));
    entries.push({
      t: i * rand(2.2, 3.6),
      n: Math.min(count, 8),
      type: _pickPoolType(),
      f: 0.5,
      y: rand(0.25, 0.75),
      a: 0.12,
      x: 0,
    });
  }
  return entries;
}

// expand a wave into a timeline of spawn events
function expandWave(entries, sector) {
  const s = sectorScale(sector);
  const evs = [];
  for (const e of entries) {
    const count = Math.max(1, Math.round(e.n * s.count));
    const dur = (e.a > 0 ? count * e.f : 0);
    for (let i = 0; i < count; i++) {
      evs.push({
        t: e.t + (e.a > 0 ? i * e.f : 0),
        type: e.type,
        x: e.x > 0 ? e.x * VW : undefined,
        y: e.y * (VH - 160) + 80,
      });
    }
  }
  evs.sort((a, b) => a.t - b.t);
  return evs;
}

// ============================================================
// DIRECTOR
// ============================================================
const Waves = {
  phase: 'wave-intro', // wave-intro | wave | wave-clear | boss-warn | boss | sector-clear | victory
  sector: 1,
  wave: 0,
  waveCount: 5,
  t: 0,
  events: [],
  ei: 0,
  clearT: 0,
  endless: false,
  endlessWave: 0,
  banner: null,

  startRun() {
    this.sector = 1;
    this.wave = 0;
    this.t = 0;
    this.endless = false;
    this.endlessWave = 0;
    this.clearT = 0;
    this.waveCount = 5;
    this.banner = null;
    this._enterSector();
  },

  enterEndless() {
    this.endless = true;
    this.endlessWave = 0;
    this.waveCount = 999;
    this._nextWave();
  },

  _enterSector() {
    BG.setSector(this.sector);
    this.wave = 0;
    this._nextWave();
  },

  _nextWave() {
    this.wave++;
    this.t = 0;
    this.ei = 0;
    const sec = this.sector;
    if (this.endless) {
      this.endlessWave++;
      this.events = expandWave(genEndlessWave(this.endlessWave, sec), sec);
    } else {
      const wdata = WAVES[Math.min(sec, 3)][(this.wave - 1) % 5];
      this.events = expandWave(wdata, sec);
    }
    this.phase = 'wave-intro';
    this.clearT = 0;
    this.banner = {
      main: `WAVE ${this.wave}`,
      sub: this.endless ? `ENDLESS — SECTOR ${sec > 3 ? sec : '∞'}` : SECTORS[sec - 1].sub,
      t: 0, dur: 1.8, kind: 'wave',
    };
    Audio.sfx.waveClear();
  },

  _allSpawned() {
    return this.ei >= this.events.length;
  },

  update(dt) {
    const B = this.banner;
    if (B) { B.t += dt; if (B.t > B.dur) this.banner = null; }
    this.t += dt;

    switch (this.phase) {
      case 'wave-intro':
        if (this.t > 1.3) this.phase = 'wave';
        break;
      case 'wave': {
        while (this.ei < this.events.length && this.events[this.ei].t <= this.t) {
          const ev = this.events[this.ei++];
          Enemies.spawn(ev.type, ev.x !== undefined ? { x: ev.x, y: ev.y } : { y: ev.y });
        }
        if (this._allSpawned() && Enemies.list.length === 0 && Bosses.current === null) {
          const bossDue = this.endless
            ? (this.wave % 3 === 0)
            : (this.sector <= 3 && this.wave >= this.waveCount);
          if (bossDue) {
            this.phase = 'boss-warn';
            this.t = 0;
            this._bossId = this.endless
              ? ['razor', 'levi', 'aegis'][(this.sector - 1) % 3]
              : SECTORS[this.sector - 1].boss;
            this._bossName = Bosses.NAMES[this._bossId];
            Audio.sfx.warning();
          } else {
            this.phase = 'wave-clear';
            this.clearT = 0;
          }
        }
        break;
      }
      case 'wave-clear':
        this.clearT += dt;
        if (this.clearT > 0.9) {
          const bonus = 500 + this.sector * 300;
          addScore(bonus, VW / 2, 200);
          FX.popup('WAVE BONUS +' + bonus, VW / 2, 200, '#ffd166', 16);
          Audio.sfx.waveClear();
          this._nextWave();
        }
        break;
      case 'boss-warn': {
        if (this.banner === null || this.banner.kind !== 'bosswarn') {
          this.banner = { main: '!! WARNING !!', sub: this._bossName + ' APPROACHING', t: 0, dur: 2.4, kind: 'bosswarn' };
        }
        if (this.t > 2.4) {
          this.phase = 'boss';
          this.t = 0;
          Bosses.spawn(this._bossId);
          this.banner = null;
        }
        break;
      }
      case 'boss':
        break;
      case 'sector-clear':
        this.clearT += dt;
        if (this.clearT > 2.4) {
          this.sector++;
          if (!this.endless && this.sector > 3) {
            this.phase = 'victory';
          } else {
            this.waveCount = 5;
            this._enterSector();
          }
        }
        break;
      case 'victory':
        break;
    }
  },

  // called from game.js when boss death sequence finishes
  onBossDefeated() {
    this.phase = 'sector-clear';
    this.clearT = 0;
    const sub = this.endless
      ? `ENDLESS — SECTOR ${this.sector + 1}`
      : (this.sector < 3 ? `SECTOR ${this.sector + 1}: ${SECTORS[this.sector].name}` : 'THE CORE FALLS');
    this.banner = {
      main: 'SECTOR CLEARED',
      sub,
      t: 0, dur: 2.4, kind: 'clear',
    };
    BG.warp(2.2);
    FX.slowmo(0.3, 0.6);
    Audio.setMusic('calm', this.sector + 1);
  },

  drawBanner(ctx) {
    const B = this.banner;
    if (!B) return;
    let a, sc;
    if (B.t < 0.28) { a = easeOutCubic(B.t / 0.28); sc = 1.25 - 0.25 * a; }
    else if (B.t > B.dur - 0.35) { a = easeInCubic(clamp((B.dur - B.t) / 0.35, 0, 1)); sc = 1; }
    else { a = 1; sc = 1 + Math.sin(B.t * 2.2) * 0.012; }
    const y = VH * 0.36;
    ctx.save();
    ctx.translate(VW / 2, y);
    ctx.scale(sc, sc);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // backing stripes
    if (B.kind === 'bosswarn') {
      const pulse = 0.5 + 0.5 * Math.sin(B.t * 10);
      ctx.fillStyle = `rgba(255,40,40,${0.10 + pulse * 0.10})`;
      ctx.fillRect(-VW / 2, -52, VW, 104);
      ctx.fillStyle = `rgba(255,60,50,${0.5 + pulse * 0.5})`;
      ctx.fillRect(-VW / 2, -52, VW, 3);
      ctx.fillRect(-VW / 2, 49, VW, 3);
      ctx.fillStyle = `rgb(255,${90 - pulse * 40 | 0},${80 - pulse * 30 | 0})`;
      ctx.font = `900 58px ${FONT_D}`;
      const sh = 4 + pulse * 3;
      ctx.fillStyle = 'rgba(120,0,0,0.8)';
      ctx.fillText(B.main, 3, sh);
      ctx.fillStyle = `rgb(255,${120 - pulse * 60 | 0},100)`;
      ctx.fillText(B.main, 0, 0);
    } else {
      ctx.font = `900 52px ${FONT_D}`;
      ctx.fillStyle = 'rgba(2,12,26,0.55)';
      const w = ctx.measureText(B.main).width;
      rr(ctx, -w / 2 - 40, -40, w + 80, 80, 6);
      ctx.fill();
      const accent = B.kind === 'clear' ? '#6dffbe' : B.kind === 'wave' ? '#8be9fd' : '#ffd166';
      ctx.fillStyle = accent;
      ctx.fillRect(-w / 2 - 40, -40, 4, 80);
      ctx.fillRect(w / 2 + 36, -40, 4, 80);
      ctx.fillStyle = 'rgba(2,8,20,0.6)';
      ctx.shadowColor = accent; ctx.shadowBlur = 24;
      ctx.fillStyle = '#eef6ff';
      ctx.fillText(B.main, 0, -6);
      ctx.shadowBlur = 0;
      ctx.font = `600 19px ${FONT_U}`;
      ctx.fillStyle = accent;
      ctx.fillText(B.sub, 0, 32);
    }
    ctx.restore();
  },
};
