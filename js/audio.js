'use strict';
// ============================================================
// NOVA STRIKE — audio.js
// Procedural WebAudio: SFX + layered music sequencer
// No audio assets — everything synthesized.
// ============================================================

const Audio = {
  ctx: null, ok: false, muted: false,
  master: null, sfxG: null, musG: null, comp: null,
  noiseBuf: null,
  _last: {},
  // beam sustain
  _beam: null,
  // music
  mode: null, step: 0, nextT: 0, root: 0, tempo: 126,

  init() {
    if (this.ctx) { this.resume(); return; }
    const AC = (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext);
    if (!AC) { this.ok = false; return; }
    try {
      this.ctx = new AC();
      this.comp = this.ctx.createDynamicsCompressor ? this.ctx.createDynamicsCompressor() : this._passthrough();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.9;
      this.sfxG = this.ctx.createGain(); this.sfxG.gain.value = 0.55;
      this.musG = this.ctx.createGain(); this.musG.gain.value = 0.30;
      this.sfxG.connect(this.master);
      this.musG.connect(this.master);
      this.master.connect(this.comp);
      this.comp.connect(this.ctx.destination);
      // white noise buffer (1s)
      const len = this.ctx.sampleRate | 0;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.ok = true;
    } catch (e) { this.ok = false; }
  },
  _passthrough() { const g = this.ctx.createGain(); g.gain.value = 1; return g; },
  resume() { if (this.ctx && this.ctx.state === 'suspended') { try { this.ctx.resume(); } catch (e) {} } },

  toggleMute() { this.muted = !this.muted; if (this.ok) this.master.gain.value = this.muted ? 0 : 0.9; return this.muted; },

  update() {
    if (this.ok && !this.muted) this._music();
  },

  // ---------- core voices ----------
  _throttle(key, ms) {
    const now = this.ctx ? this.ctx.currentTime : 0;
    if (this._last[key] && now - this._last[key] < ms / 1000) return true;
    this._last[key] = now;
    return false;
  },

  tone(o) {
    if (!this.ok) return;
    const c = this.ctx, t0 = c.currentTime + (o.at || 0);
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(Math.max(1, o.f0), t0);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f1), t0 + o.dur);
    if (o.detune) osc.detune.value = o.detune;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(o.g, t0 + (o.attack || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    osc.connect(g); g.connect(o.dest || this.sfxG);
    osc.start(t0); osc.stop(t0 + o.dur + 0.05);
  },

  noise(o) {
    if (!this.ok) return;
    const c = this.ctx, t0 = c.currentTime + (o.at || 0);
    const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    let node = src;
    if (o.filter) {
      const f = c.createBiquadFilter();
      f.type = o.filter;
      f.frequency.setValueAtTime(o.f0 || 1000, t0);
      if (o.f1) f.frequency.exponentialRampToValueAtTime(Math.max(10, o.f1), t0 + o.dur);
      f.Q.value = o.q || 0.8;
      node.connect(f); node = f;
    }
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(o.g, t0 + (o.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    node.connect(g); g.connect(o.dest || this.sfxG);
    src.start(t0); src.stop(t0 + o.dur + 0.05);
  },

  // ---------- SFX ----------
  sfx: {
    shoot() {
      if (Audio._throttle('shoot', 40)) return;
      Audio.tone({ type: 'square', f0: 740, f1: 320, dur: 0.06, g: 0.075 });
      Audio.tone({ type: 'sawtooth', f0: 180, f1: 90, dur: 0.05, g: 0.05 });
    },
    hit() {
      if (Audio._throttle('hit', 55)) return;
      Audio.tone({ type: 'square', f0: 1150, f1: 700, dur: 0.035, g: 0.045 });
    },
    beamStart() {
      if (!Audio.ok) return;
      Audio.sfx.beamStop();
      const c = Audio.ctx, t0 = c.currentTime;
      const osc = c.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = 92;
      const lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 7.3;
      const lfoG = c.createGain(); lfoG.gain.value = 26;
      lfo.connect(lfoG); lfoG.connect(osc.frequency);
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 850;
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.03);
      osc.connect(f); f.connect(g); g.connect(Audio.sfxG);
      osc.start(t0); lfo.start(t0);
      Audio._beam = { osc, lfo, g };
    },
    beamStop() {
      const b = Audio._beam; Audio._beam = null;
      if (!b || !Audio.ok) return;
      const t0 = Audio.ctx.currentTime;
      try {
        b.g.gain.cancelScheduledValues(t0);
        b.g.gain.setValueAtTime(Math.max(0.0001, b.g.gain.value), t0);
        b.g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
        b.osc.stop(t0 + 0.12); b.lfo.stop(t0 + 0.12);
      } catch (e) {}
    },
    launch() {
      Audio.noise({ filter: 'bandpass', f0: 500, f1: 1600, dur: 0.28, g: 0.16, q: 1.2 });
      Audio.tone({ type: 'square', f0: 420, f1: 170, dur: 0.16, g: 0.07 });
    },
    boom(size) {
      const s = clamp(size, 0.2, 1.6);
      Audio.noise({ filter: 'lowpass', f0: 2600, f1: 110, dur: 0.28 + 0.5 * s, g: 0.28 + 0.3 * s });
      Audio.tone({ type: 'sine', f0: 150, f1: 32, dur: 0.3 + 0.45 * s, g: 0.26 + 0.26 * s });
      Audio.noise({ filter: 'bandpass', f0: 420, f1: 180, dur: 0.16 + 0.2 * s, g: 0.12 * s, q: 1.5 });
    },
    swoosh() { Audio.noise({ filter: 'bandpass', f0: 380, f1: 1900, dur: 0.3, g: 0.09, q: 1.1 }); },
    playerHit() {
      Audio.noise({ filter: 'lowpass', f0: 3200, f1: 180, dur: 0.55, g: 0.5 });
      Audio.tone({ type: 'sawtooth', f0: 220, f1: 46, dur: 0.45, g: 0.3 });
      Audio.tone({ type: 'square', f0: 90, f1: 30, dur: 0.5, g: 0.25 });
    },
    shieldHit() {
      Audio.tone({ type: 'triangle', f0: 260, f1: 820, dur: 0.13, g: 0.2 });
      Audio.tone({ type: 'square', f0: 1500, f1: 1100, dur: 0.06, g: 0.08 });
      Audio.noise({ filter: 'highpass', f0: 3000, dur: 0.08, g: 0.08 });
    },
    pickup(kind) {
      const base = kind === 'shield' ? 392 : kind === 'beam' ? 494 : kind === 'missile' ? 523 : 587;
      [0, 1, 2].forEach(i => Audio.tone({ type: 'square', f0: base * Math.pow(2, i / 3), dur: 0.08, g: 0.1, at: i * 0.055 }));
      Audio.tone({ type: 'sine', f0: base * 3, dur: 0.22, g: 0.05, at: 0.1 });
    },
    levelUp() {
      Audio.tone({ type: 'sawtooth', f0: 190, f1: 940, dur: 0.28, g: 0.1 });
      [660, 880, 1320].forEach((f, i) => Audio.tone({ type: 'square', f0: f, dur: 0.09, g: 0.09, at: 0.12 + i * 0.06 }));
    },
    oneUp() { [523, 659, 784, 1047].forEach((f, i) => Audio.tone({ type: 'square', f0: f, dur: 0.11, g: 0.11, at: i * 0.09 })); },
    warning() {
      for (let i = 0; i < 3; i++) {
        Audio.tone({ type: 'sawtooth', f0: 392, dur: 0.16, g: 0.12, at: i * 0.42 });
        Audio.tone({ type: 'sawtooth', f0: 311, dur: 0.16, g: 0.12, at: i * 0.42 + 0.21 });
      }
    },
    bossDown() {
      Audio.sfx.boom(1.5);
      Audio.tone({ type: 'sine', f0: 55, f1: 20, dur: 1.3, g: 0.4 });
      [440, 554, 659, 880, 1108].forEach((f, i) => Audio.tone({ type: 'square', f0: f, dur: 0.14, g: 0.1, at: 0.25 + i * 0.11 }));
    },
    waveClear() { [523, 659, 784].forEach((f, i) => Audio.tone({ type: 'triangle', f0: f, dur: 0.1, g: 0.1, at: i * 0.07 })); },
    click() { Audio.tone({ type: 'square', f0: 880, f1: 660, dur: 0.05, g: 0.06 }); },
    minePop() { Audio.sfx.boom(0.45); },
  },

  // ---------- music sequencer ----------
  // 4-bar loop, 16 steps/bar (64 steps). Progression: i - VI - III - VII (minor).
  _PROG: [
    { root: 45, tones: [57, 60, 64] },   // Am
    { root: 41, tones: [53, 57, 60] },   // F
    { root: 48, tones: [55, 60, 64] },   // C
    { root: 43, tones: [55, 59, 62] },   // G
  ],
  _mf(m) { return 440 * Math.pow(2, (m + this.root - 69) / 12); },

  setMusic(mode, sector) {
    const root = [0, 3, 7][(Math.max(1, sector) - 1) % 3];
    if (mode === this.mode && root === this.root) return;
    this.mode = mode; this.root = root;
    this.tempo = mode === 'boss' ? 142 : mode === 'battle' ? 126 : 96;
    if (this.ok) { this.step = 0; this.nextT = this.ctx.currentTime + 0.08; }
  },
  stopMusic() { this.mode = null; Audio.sfx.beamStop(); },

  _music() {
    if (!this.mode) return;
    const c = this.ctx, ahead = 0.14;
    while (this.nextT < c.currentTime + ahead) {
      try { this._sched(this.step, Math.max(c.currentTime, this.nextT)); } catch (e) {}
      this.nextT += 60 / this.tempo / 4;
      this.step = (this.step + 1) & 63;
    }
  },

  _mtone(type, midi, t, dur, g, opts) {
    const o = { type, f0: this._mf(midi), dur, g, dest: this.musG };
    if (opts) Object.assign(o, opts);
    o.at = Math.max(0, t - this.ctx.currentTime);
    this.tone(o);
  },
  _mnoise(o) { o.dest = this.musG; this.noise(o); },

  _sched(s, t) {
    const bar = s >> 4, st = s & 15;
    const P = this._PROG[bar];
    const M = this.mode;
    const at = t - this.ctx.currentTime;
    const atO = { at: Math.max(0, at) };

    // --- pad (bar start) ---
    if (st === 0 && M !== undefined) {
      const padG = M === 'calm' ? 0.045 : 0.032;
      P.tones.forEach((m, i) => {
        this._mtone('sawtooth', m + 12, t, 1.7, padG, { detune: -7, attack: 0.5, ...atO });
        this._mtone('sawtooth', m + 12, t, 1.7, padG, { detune: 7, attack: 0.5, ...atO });
      });
    }

    // --- bass ---
    if (M === 'calm') {
      if (st === 0 || st === 8) this._mtone('triangle', P.root, t, 0.85, 0.17, { attack: 0.01, ...atO });
    } else if (M === 'battle') {
      if ([0, 3, 6, 8, 11, 14].includes(st)) {
        const m = (st === 8 || st === 14) ? P.root + 12 : P.root;
        this._mtone('square', m, t, 0.2, 0.11, { ...atO });
      }
    } else { // boss
      const m = (st % 4 === 2) ? P.root + 12 : P.root;
      this._mtone('sawtooth', m, t, st % 4 === 0 ? 0.3 : 0.16, st % 4 === 0 ? 0.16 : 0.12, { ...atO });
    }

    // --- hats ---
    const hatOn = M === 'calm' ? (st % 2 === 0) : M === 'battle' ? (st % 2 === 0) : true;
    if (hatOn) {
      const acc = (M !== 'calm' && (st === 14 || (M === 'boss' && st % 4 === 2)));
      this._mnoise(Object.assign({ filter: 'highpass', f0: 7500, dur: 0.035, g: acc ? 0.09 : 0.05 }, atO));
    }

    // --- snare ---
    if (M !== 'calm' && (st === 4 || st === 12)) {
      this._mnoise(Object.assign({ filter: 'bandpass', f0: 1900, f1: 900, dur: 0.13, g: M === 'boss' ? 0.2 : 0.16, q: 0.9 }, atO));
    }

    // --- tom (boss) ---
    if (M === 'boss' && (st === 0 || st === 4 || st === 8 || st === 12)) {
      this._mnoise(Object.assign({ filter: 'lowpass', f0: 340, f1: 90, dur: 0.22, g: 0.16 }, atO));
    }

    // --- lead arpeggio ---
    if (M === 'battle' || M === 'boss') {
      const pat = [0, 2, 1, 2, 0, 2, 1, 2];
      const m = P.tones[pat[st & 7]] + 12;
      this._mtone('square', m, t, 0.14, M === 'boss' ? 0.055 : 0.04, { ...atO });
      if (M === 'boss' && st % 4 === 0) this._mtone('square', P.tones[2] + 24, t, 0.1, 0.03, { ...atO });
    }
  },
};
