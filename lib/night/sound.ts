/** A small generative score: a slow pad, a low drone and soft bells. Made in the browser, so there is no audio file to load. */
export class NightSound {
  private ctx?: AudioContext; private master?: GainNode; private echo?: DelayNode; private timer = 0; private step = 0;
  on = false;
  toggle() { this.on ? this.stop() : this.start(); return this.on; }
  private build() {
    const c = (this.ctx = new AudioContext());
    const m = (this.master = c.createGain()); m.gain.value = 0; m.connect(c.destination);
    const d = (this.echo = c.createDelay(2)); d.delayTime.value = 0.62;
    const fb = c.createGain(); fb.gain.value = 0.45; const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1700;
    d.connect(lp).connect(fb).connect(d); lp.connect(m);
    // pure, slightly detuned sines that swell one after another. No noise source and no filter sweep, so nothing hisses or "breathes".
    [[55, 0.1], [110, 0.075], [164.8, 0.05], [220, 0.036], [277.2, 0.022], [329.6, 0.018]].forEach(([hz, g], i) => [-3, 3].forEach((det) => {
      const o = c.createOscillator(), og = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      o.frequency.value = hz!; o.detune.value = det; og.gain.value = g!; l.frequency.value = 0.03 + i * 0.011; lg.gain.value = g! * 0.4;
      l.connect(lg).connect(og.gain); o.connect(og).connect(m); o.start(); l.start();
    }));
  }
  private start() {
    this.on = true;
    if (!this.ctx) this.build();
    void this.ctx!.resume();
    this.master!.gain.setTargetAtTime(0.55, this.ctx!.currentTime, 0.9);
    const notes = [440, 659.3, 493.9, 987.8, 740, 659.3, 880, 554.4];
    const tick = () => { if (this.on) { this.bell(notes[(this.step = (this.step * 5 + 3) % 8)]!, 0.045); this.timer = window.setTimeout(tick, 1900 + Math.random() * 2400); } };
    this.timer = window.setTimeout(tick, 900);
  }
  private stop() { this.on = false; clearTimeout(this.timer); this.master?.gain.setTargetAtTime(0, this.ctx!.currentTime, 0.25); }
  bell(hz: number, vol = 0.05) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = "sine"; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(g); g.connect(this.master!); g.connect(this.echo!); o.start(); o.stop(t + 2.3);
  }
  dispose() { clearTimeout(this.timer); void this.ctx?.close(); this.ctx = undefined; this.on = false; }
}

/** One score for the whole visit, so it keeps playing from page to page. */
export const nightSound = new NightSound();
