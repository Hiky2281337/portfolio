// A small techno machine built on the Web Audio API. Nothing is sampled: kick, hats,
// clap, bass, chord stabs and a 303-style acid line are all synthesised, and a
// lookahead scheduler places every note on the audio clock so timing stays tight
// even when the page is busy.

const LOOKAHEAD = 0.12; // seconds of audio scheduled ahead
const TICK_MS = 25;
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class Synth {
  constructor() {
    this.ctx = null;
    this.pattern = null;
    this.pending = null;
    this.playing = false;
    this.step = 0;
    this.nextTime = 0;
    this.queue = []; // { step, time } for the UI
    this.timer = 0;
    this.stopTimer = 0;
    this.lastAcid = null;
  }

  get ready() {
    return !!this.ctx;
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    const c = (this.ctx = new AC({ latencyHint: 'interactive' }));

    this.bus = c.createGain();
    this.bus.gain.value = 0.9;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 8;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.18;
    this.master = c.createGain();
    this.master.gain.value = 0;
    this.analyser = c.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0.72;
    this.bus.connect(comp).connect(this.master).connect(this.analyser).connect(c.destination);

    // Tempo-synced echo for the acid line and stabs.
    this.send = c.createGain();
    this.send.gain.value = 0.0;
    this.delay = c.createDelay(2);
    this.feedback = c.createGain();
    this.feedback.gain.value = 0.38;
    const tone = c.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 2400;
    this.send.connect(this.delay);
    this.delay.connect(tone).connect(this.feedback).connect(this.delay);
    tone.connect(this.bus);

    // One second of white noise, reused by hats and claps.
    const len = c.sampleRate;
    this.noise = c.createBuffer(1, len, c.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // The acid voice is one oscillator that never stops, so notes can slide.
    this.acidOsc = c.createOscillator();
    this.acidOsc.type = 'sawtooth';
    this.acidFilter = c.createBiquadFilter();
    this.acidFilter.type = 'lowpass';
    this.acidFilter.Q.value = 12;
    this.acidVca = c.createGain();
    this.acidVca.gain.value = 0;
    this.acidOsc.connect(this.acidFilter).connect(this.acidVca);
    this.acidVca.connect(this.bus);
    this.acidVca.connect(this.send);
    // A slow sweep on the acid filter, the knob a live act keeps turning.
    this.lfo = c.createOscillator();
    this.lfo.frequency.value = 0.07;
    this.lfoDepth = c.createGain();
    this.lfoDepth.gain.value = 300;
    this.lfo.connect(this.lfoDepth).connect(this.acidFilter.frequency);
    this.acidOsc.start();
    this.lfo.start();
  }

  setPattern(p) {
    if (!this.playing || !this.pattern) {
      this.apply(p);
      return;
    }
    this.pending = p; // switches on the next beat
  }

  apply(p) {
    this.pattern = p;
    this.lastAcid = null;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.acidOsc.type = p.acidWave || 'sawtooth';
    this.acidFilter.Q.setValueAtTime(p.reso ?? 12, t);
    this.lfoDepth.gain.setValueAtTime((p.cutoff ?? 500) * 0.7, t);
    this.delay.delayTime.setValueAtTime((60 / p.bpm) * 0.75, t);
    this.send.gain.setTargetAtTime(p.echo ?? 0.25, t, 0.05);
  }

  async start() {
    this.init();
    clearTimeout(this.stopTimer);
    if (this.ctx.state !== 'running') await this.ctx.resume();
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0.75, t + 0.4);
    if (this.playing) return;
    this.playing = true;
    this.step = 0;
    this.queue = [];
    this.nextTime = t + 0.06;
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  stop() {
    if (!this.ctx || !this.playing) return;
    this.playing = false;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0, t + 0.25);
    this.stopTimer = setTimeout(() => {
      clearInterval(this.timer);
      this.acidVca.gain.cancelScheduledValues(0);
      this.acidVca.gain.value = 0;
      this.ctx.suspend();
    }, 320);
  }

  tick() {
    const c = this.ctx;
    while (this.nextTime < c.currentTime + LOOKAHEAD) {
      if (this.pending && this.step % 4 === 0) {
        this.apply(this.pending);
        this.pending = null;
        this.step = 0;
      }
      const p = this.pattern;
      const dur = 60 / p.bpm / 4;
      const swing = this.step % 2 ? (p.swing || 0) * dur : 0;
      const t = this.nextTime + swing;
      this.play(this.step, t, dur);
      this.queue.push({ step: this.step, time: t });
      if (this.queue.length > 32) this.queue.splice(0, 16);
      this.nextTime += dur;
      this.step = (this.step + 1) % 16;
    }
  }

  // The step that is sounding right now, for the sequencer lights.
  currentStep() {
    if (!this.ctx || !this.playing) return -1;
    const now = this.ctx.currentTime;
    let s = -1;
    for (const q of this.queue) if (q.time <= now) s = q.step;
    return s;
  }

  play(i, t, dur) {
    const p = this.pattern;
    if (p.kick[i] === 'x') this.kick(t, p);
    if (p.hat[i] === 'x') this.hat(t, false);
    if (p.hat[i] === 'o') this.hat(t, true);
    if (p.clap[i] === 'x') this.clap(t);
    const b = p.bass?.[i];
    if (b) this.bass(t, p.root + b.n, dur * (p.bassLen || 1.6), b.acc, p);
    const s = p.stab?.[i];
    if (s) this.stab(t, p.root + 12 + s.n, p);
    const a = p.acid?.[i];
    if (a) this.acid(t, p.root + 12 + a.n, dur, a, p);
  }

  kick(t, p) {
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(p.kickHi || 165, t);
    o.frequency.exponentialRampToValueAtTime(p.kickLo || 47, t + 0.09);
    g.gain.setValueAtTime(1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (p.kickDecay || 0.42));
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.6);
  }

  hat(t, open) {
    const c = this.ctx;
    const n = c.createBufferSource();
    n.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = open ? 6500 : 8000;
    const g = c.createGain();
    g.gain.setValueAtTime(open ? 0.16 : 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (open ? 0.24 : 0.045));
    n.connect(f).connect(g).connect(this.bus);
    n.start(t, Math.random() * 0.5);
    n.stop(t + 0.3);
  }

  clap(t) {
    const c = this.ctx;
    const n = c.createBufferSource();
    n.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1300;
    f.Q.value = 0.9;
    const g = c.createGain();
    // Three quick hits and a tail, the way a hand clap smears.
    g.gain.setValueAtTime(0, t);
    for (let k = 0; k < 3; k++) {
      g.gain.setValueAtTime(0.5, t + k * 0.011);
      g.gain.exponentialRampToValueAtTime(0.08, t + k * 0.011 + 0.009);
    }
    g.gain.setValueAtTime(0.4, t + 0.034);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    n.connect(f).connect(g).connect(this.bus);
    n.start(t, Math.random() * 0.5);
    n.stop(t + 0.3);
  }

  bass(t, note, len, accent, p) {
    const c = this.ctx;
    const o = c.createOscillator();
    o.type = p.bassWave || 'sawtooth';
    o.frequency.value = mtof(note);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime((p.bassCut || 260) * (accent ? 2.2 : 1.4), t);
    f.frequency.exponentialRampToValueAtTime(p.bassCut || 260, t + 0.08);
    f.Q.value = 3;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.38, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(f).connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + len + 0.05);
  }

  stab(t, note, p) {
    const c = this.ctx;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(1600, t);
    f.frequency.exponentialRampToValueAtTime(500, t + 0.25);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.13, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    f.connect(g);
    g.connect(this.bus);
    g.connect(this.send);
    for (const iv of p.chord || [0, 3, 7, 10]) {
      const o = c.createOscillator();
      o.type = 'square';
      o.frequency.value = mtof(note + iv);
      o.connect(f);
      o.start(t);
      o.stop(t + 0.4);
    }
  }

  acid(t, note, dur, a, p) {
    const freq = this.acidOsc.frequency;
    const vca = this.acidVca.gain;
    const cut = this.acidFilter.frequency;
    const base = p.cutoff ?? 500;
    const canSlide = a.slide && this.lastAcid !== null && this.acidRelease > this.ctx.currentTime;
    if (canSlide) {
      // Keep the previous note's gate open and glide into this one.
      vca.cancelScheduledValues(this.acidRelease);
      freq.setValueAtTime(mtof(this.lastAcid), t);
      freq.linearRampToValueAtTime(mtof(note), t + dur * 0.7);
    } else {
      freq.setValueAtTime(mtof(note), t);
      vca.setValueAtTime(0, t);
      vca.linearRampToValueAtTime(a.acc ? 0.3 : 0.2, t + 0.004);
    }
    cut.setValueAtTime(base * (a.acc ? 4.5 : 2.6), t);
    cut.setTargetAtTime(base, t + 0.005, a.acc ? 0.09 : 0.06);
    this.acidRelease = t + dur * 0.62;
    vca.setTargetAtTime(0, this.acidRelease, 0.012);
    this.lastAcid = note;
  }

  // 0..1 energy in the kick range, for the glitch to follow.
  low(buf) {
    if (!this.analyser) return 0;
    this.analyser.getByteFrequencyData(buf);
    let s = 0;
    for (let i = 1; i < 6; i++) s += buf[i];
    return s / (5 * 255);
  }
}
