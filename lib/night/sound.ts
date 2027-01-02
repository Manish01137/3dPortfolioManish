/**
 * The site's score, played live in the browser: no audio file to load, and it answers to the visitor.
 *  - a slow bed (75 bpm): low root, warm filtered chords that open and close over minutes, a glassy lead, a long hall;
 *  - the air: two bowed notes that swell, brighten and pan with the pointer, silent when it rests;
 *  - the sparks: tiny high pings, more of them the faster you move;
 *  - touches: a pluck on links, two notes on a click, a run up when the sparks scatter and down when they come home.
 * Every sound is tonal. There is no noise source anywhere, so nothing hisses.
 */
type Ctx = BaseAudioContext;
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const BAR = 3.2; // 4 beats at 75 bpm

/** E minor, two bars each, wide voicings. */
export const CHORDS = [
  { root: 40, notes: [52, 59, 66, 67, 71], air: [76, 83] },
  { root: 36, notes: [48, 55, 64, 66, 71], air: [74, 79] },
  { root: 45, notes: [52, 57, 64, 67, 71], air: [76, 81] },
  { root: 38, notes: [50, 57, 64, 66, 69], air: [74, 81] },
];
/** Lead: [bar within the 8-bar round, beat, note, beats long]. Plenty of silence on purpose. */
const LEAD: [number, number, number, number][] = [
  [0, 2, 71, 3], [1, 1, 74, 2], [2, 0, 78, 4], [3, 2, 76, 2], [4, 1, 79, 3], [5, 0.5, 76, 3], [6, 0, 74, 2], [6, 2.5, 69, 2], [7, 1, 71, 3],
];
const PENTA = [76, 79, 81, 83, 86, 88, 91, 93, 95];

/** Instruments and mix bus. Works on a live context and on an offline one, so the showreel is scored with the same hands. */
export class Score {
  out: GainNode; tone: BiquadFilterNode; private dry: GainNode; private hall: GainNode; private padF: BiquadFilterNode; private padG: GainNode;
  private airG: GainNode; private airF: BiquadFilterNode; private airP: StereoPannerNode; private airI: GainNode[] = []; private airO: OscillatorNode[] = [];
  constructor(public c: Ctx) {
    const g = (v: number) => { const n = c.createGain(); n.gain.value = v; return n; };
    this.out = g(0);
    const glue = c.createDynamicsCompressor(); glue.threshold.value = -18; glue.ratio.value = 2.5; glue.attack.value = 0.03; glue.release.value = 0.3;
    this.tone = c.createBiquadFilter(); this.tone.type = "lowpass"; this.tone.frequency.value = 11000; this.tone.Q.value = 0.4;
    // a breath of tape: everything drifts a few cents in pitch
    const tape = c.createDelay(0.1); tape.delayTime.value = 0.02; const wow = c.createOscillator(), wg = g(0.00055); wow.frequency.value = 0.47; wow.connect(wg).connect(tape.delayTime); wow.start();
    this.tone.connect(tape).connect(glue).connect(this.out).connect(c.destination);
    this.dry = g(1); this.dry.connect(this.tone);
    const room = c.createConvolver(); room.buffer = this.impulse(4.6); this.hall = g(1); const back = g(0.9), pre = c.createDelay(0.2); pre.delayTime.value = 0.045;
    const warm = c.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 4200;
    this.hall.connect(pre).connect(room).connect(warm).connect(back).connect(this.tone);
    this.padF = c.createBiquadFilter(); this.padF.type = "lowpass"; this.padF.Q.value = 1.1; this.padF.frequency.value = 620; this.padG = g(1);
    const f2 = c.createBiquadFilter(); f2.type = "lowpass"; f2.Q.value = 0.5; f2.frequency.value = 2100;
    const hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 110;
    this.padF.connect(f2).connect(hp).connect(this.padG); this.send(this.padG, 0.45);
    for (const [rate, depth] of [[0.031, 300], [0.117, 130]] as const) { const l = c.createOscillator(), lg = g(depth); l.frequency.value = rate; l.connect(lg).connect(this.padF.frequency); l.start(); }
    // the air: two FM voices that only speak while something moves
    this.airG = g(0); this.airF = c.createBiquadFilter(); this.airF.type = "lowpass"; this.airF.frequency.value = 450; this.airF.Q.value = 0.8; this.airP = c.createStereoPanner();
    this.airF.connect(this.airG).connect(this.airP); this.send(this.airP, 0.6);
    const vib = c.createOscillator(), vg = g(7); vib.frequency.value = 4.9; vib.connect(vg); vib.start();
    CHORDS[0]!.air.forEach((m, i) => [-5, 5].forEach((cents) => {
      const o = c.createOscillator(), mo = c.createOscillator(), mi = g(40), v = g(i ? 0.2 : 0.3);
      o.frequency.value = mo.frequency.value = hz(m); o.detune.value = mo.detune.value = cents; vg.connect(o.detune);
      mo.connect(mi).connect(o.frequency); o.connect(v).connect(this.airF); o.start(); mo.start(); this.airI.push(mi); this.airO.push(o, mo);
    }));
  }
  private send(n: AudioNode, wet: number) { const s = this.c.createGain(); s.gain.value = wet; n.connect(this.dry); n.connect(s).connect(this.hall); }
  /** A dark hall that loses its top end first, as real stone does. */
  private impulse(sec: number) {
    const { c } = this, n = Math.floor(sec * c.sampleRate), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0, s = 7 + ch * 13; for (let i = 0; i < n; i++) { const t = i / n; s = (s * 16807) % 2147483647; const w = (s / 1073741823.5 - 1) * Math.min(1, i / 900); lp += (w - lp) * (0.5 * (1 - t) ** 2 + 0.03); d[i] = lp * Math.exp(-t * 6.2); } }
    return b;
  }
  private voice(type: OscillatorType, f: number, t: number, a: number, hold: number, rel: number, vol: number, to: AudioNode, cents = 0, pan = 0) {
    const { c } = this, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner();
    o.type = type; o.frequency.value = f; o.detune.value = cents; p.pan.value = pan;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + Math.max(a, hold)); g.gain.setTargetAtTime(0, t + Math.max(a, hold), rel / 4);
    o.connect(g).connect(p).connect(to); o.start(t); o.stop(t + Math.max(a, hold) + rel * 1.6);
    return o;
  }
  chord(i: number, t: number, len: number, vol = 1, attack = 1.3) {
    const ch = CHORDS[i % CHORDS.length]!;
    ch.notes.forEach((m, k) => { const at = t + k * 0.045, v = 0.052 * vol * (k ? 1 : 1.2), pan = (k - 2) * 0.16; this.voice("sawtooth", hz(m), at, attack, len * 0.96, 3, v, this.padF, -7, pan - 0.25); this.voice("sawtooth", hz(m), at, attack, len * 0.96, 3, v, this.padF, 7, pan + 0.25); this.voice("triangle", hz(m), at, attack * 1.2, len * 0.96, 3, v * 0.8, this.padF, 2, pan); });
    this.voice("sine", hz(ch.root), t, 0.25, len * 0.97, 1.4, 0.17 * vol, this.dry); this.voice("sine", hz(ch.root + 12), t, 0.4, len * 0.97, 1.4, 0.04 * vol, this.dry, 3);
    this.airO.forEach((o, k) => o.frequency.setTargetAtTime(hz(ch.air[k >> 2]!), t, 0.25));
  }
  /** Soft glass, a little vibrato, mostly hall. */
  lead(m: number, t: number, len: number, vol = 1) {
    const g = this.c.createGain(); this.send(g, 1.1); g.gain.value = vol;
    const o = this.voice("triangle", hz(m), t, 0.22, len * 0.85, 2.4, 0.05, g, -4), v = this.c.createOscillator(), vg = this.c.createGain();
    v.frequency.value = 4.7; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(9, t + 1); v.connect(vg).connect(o.detune); v.start(t); v.stop(t + len + 3);
    this.voice("sine", hz(m + 12), t, 0.3, len * 0.8, 2, 0.011, g, 4);
  }
  /** FM pluck: links, runs, sparks. */
  pluck(m: number, t: number, vol = 0.05, decay = 0.5, bright = 1.2, pan = 0, wet = 0.5) {
    const { c } = this, o = c.createOscillator(), mo = c.createOscillator(), mi = c.createGain(), g = c.createGain(), p = c.createStereoPanner(), f = hz(m);
    o.frequency.value = f; mo.frequency.value = f * 2; mi.gain.setValueAtTime(f * bright, t); mi.gain.exponentialRampToValueAtTime(f * 0.02, t + decay * 0.45);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + decay); p.pan.value = pan;
    mo.connect(mi).connect(o.frequency); o.connect(g).connect(p); this.send(p, wet); o.start(t); mo.start(t); o.stop(t + decay + 0.05); mo.stop(t + decay + 0.05);
  }
  run(notes: number[], t: number, gap = 0.085, vol = 0.035) { notes.forEach((m, i) => this.pluck(m, t + i * gap, vol * (1 - i * 0.07), 1.1, 0.5, (i / notes.length - 0.5) * 0.9, 0.9)); }
  /** A deep, soft footfall. */
  deep(t: number, vol = 0.3, from = 62, to = 41) { const o = this.voice("sine", from, t, 0.012, 0.05, 1.5, vol, this.dry); o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + 0.16); }
  /** How much is moving, 0 … 1, and where, -1 … 1. */
  air(level: number, pan: number, t: number, glide = 0.09) {
    const up = Math.min(1, level);
    this.airG.gain.setTargetAtTime(0.11 * Math.sqrt(up), t, up > 0.02 ? glide : 0.45); this.airF.frequency.setTargetAtTime(450 + 4200 * up, t, glide * 1.4);
    this.airI.forEach((g) => g.gain.setTargetAtTime(60 + 1300 * up * up, t, glide * 1.4)); this.airP.pan.setTargetAtTime(pan * 0.8, t, 0.12);
  }
}

export class NightSound {
  on = false;
  private s?: Score; private ctx?: AudioContext; private timer = 0; private bar = 0; private next = 0; private speed = 0; private px = 0; private lastX = 0; private lastY = 0; private lastT = 0;
  private zone = ""; private hovered: Element | null = null; private hoverAt = 0; private raf = 0; private scroll = 0;
  toggle() { this.on ? this.stop() : this.start(); return this.on; }
  private start() {
    this.on = true;
    if (!this.ctx) { this.ctx = new AudioContext(); this.s = new Score(this.ctx); this.listen(); }
    const c = this.ctx, s = this.s!; void c.resume();
    const t = c.currentTime + 0.06;
    s.out.gain.cancelScheduledValues(t); s.out.gain.setTargetAtTime(0.9, t, 0.7);
    s.run([64, 71, 76, 78, 83], t + 0.05, 0.11, 0.04); // it answers at once, then the bed swells in under it
    if (this.next < t) { this.bar = 0; this.next = t; }
    this.zone = ""; this.tick(); this.timer = window.setInterval(() => this.tick(), 300);
    cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this.feel);
  }
  private stop() {
    this.on = false; clearInterval(this.timer); cancelAnimationFrame(this.raf);
    const c = this.ctx!; this.s!.out.gain.setTargetAtTime(0, c.currentTime, 0.22);
    window.setTimeout(() => { if (!this.on) void c.suspend(); }, 1600);
  }
  /** Writes the next bars just ahead of time. */
  private tick() {
    const c = this.ctx!, s = this.s!;
    while (this.next < c.currentTime + 1.2) {
      const b = this.bar % 8, t = this.next;
      if (b % 2 === 0) s.chord(b / 2, t, BAR * 2);
      if (this.bar > 1) for (const [at, beat, m, len] of LEAD) if (at === b) s.lead(m, t + beat * (BAR / 4) + Math.random() * 0.025, len * (BAR / 4), this.zone === "deep" ? 0.55 : 1);
      this.bar++; this.next += BAR;
    }
  }
  private feel = (now: number) => {
    this.raf = requestAnimationFrame(this.feel);
    const c = this.ctx!, s = this.s!, dt = Math.min(0.1, (now - this.lastT) / 1000) || 0.016; this.lastT = now;
    const y = window.scrollY, glide = Math.min(1, Math.abs(y - this.scroll) / dt / 7000); this.scroll = y;
    this.speed += (0 - this.speed) * (1 - Math.exp(-dt * 3.2));
    const zone = y < innerHeight * 0.45 ? "top" : y > document.documentElement.scrollHeight - innerHeight * 1.7 ? "end" : "deep", t = c.currentTime;
    if (zone !== this.zone) { // under the page the music steps back and darkens, like going indoors
      if (this.zone) { if (zone === "deep") s.run([76, 79, 83, 88, 91], t); else s.run([88, 83, 79, 76], t, 0.1, 0.03); }
      this.zone = zone; s.tone.frequency.setTargetAtTime(zone === "deep" ? 3400 : 11000, t, 0.6); s.out.gain.setTargetAtTime(zone === "deep" ? 0.62 : 0.9, t, 0.9);
    }
    s.air(Math.min(1, this.speed + glide * 0.45) * (zone === "deep" ? 0.75 : 1), this.px, t);
    const rate = (zone === "deep" ? 0 : 0.5) + this.speed * 7;
    if (Math.random() < rate * dt) s.pluck(PENTA[(Math.random() * PENTA.length) | 0]! + 12, t, 0.006 + Math.random() * 0.01, 0.5 + Math.random() * 0.9, 0.25, Math.max(-1, Math.min(1, this.px + (Math.random() - 0.5) * 1.2)), 0.9);
  };
  private listen() {
    addEventListener("pointermove", (e) => {
      const dt = Math.max(8, e.timeStamp - (this.lastT0 || 0)); this.lastT0 = e.timeStamp;
      const v = Math.hypot(e.clientX - this.lastX, e.clientY - this.lastY) / dt; this.lastX = e.clientX; this.lastY = e.clientY; this.px = (e.clientX / innerWidth) * 2 - 1;
      if (dt < 200) this.speed = Math.min(1, this.speed + Math.max(0, v / 2.6 - this.speed) * 0.25);
    }, { passive: true });
    addEventListener("pointerover", (e) => {
      const n = (e.target as Element).closest?.("a,button,[data-dot]") ?? null; if (n === this.hovered) return; this.hovered = n;
      if (!n || !this.on || e.pointerType === "touch" || performance.now() - this.hoverAt < 90) return; this.hoverAt = performance.now();
      this.s!.pluck(PENTA[2 + ((Math.random() * 6) | 0)]!, this.ctx!.currentTime, 0.032, 0.32, 1, this.px * 0.7);
    }, { passive: true });
    addEventListener("click", (e) => { if (this.on && (e.target as Element).closest?.("a,button")) { const t = this.ctx!.currentTime; this.s!.pluck(76, t, 0.05, 0.6, 1); this.s!.pluck(83, t + 0.11, 0.05, 0.9, 1); } });
    document.addEventListener("visibilitychange", () => { if (!this.ctx || !this.on) return; if (document.hidden) void this.ctx.suspend(); else void this.ctx.resume(); });
  }
  private lastT0 = 0;
  bell(f: number, vol = 0.05) { if (this.on && this.s) this.s.pluck(69 + 12 * Math.log2(f / 440), this.ctx!.currentTime, vol, 1.4, 0.5); }
}

/** One score for the whole visit, so it keeps playing from page to page. */
export const nightSound = new NightSound();
