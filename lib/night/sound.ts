/** A small generative score: a slow pad, a low drone and soft bells. Made in the browser, so there is no audio file to load. */
export class NightSound {
  private ctx?: AudioContext; private master?: GainNode; private echo?: DelayNode; private timer = 0; private step = 0;
  on = false;
  toggle() { this.on ? this.stop() : this.start(); return this.on; }
  private build() {
    const c = (this.ctx = new AudioContext());
    const m = (this.master = c.createGain()); m.gain.value = 0; m.connect(c.destination);
    const d = (this.echo = c.createDelay(2)); d.delayTime.value = 0.62;
    const fb = c.createGain(); fb.gain.value = 0.52; const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1700;
    d.connect(lp).connect(fb).connect(d); lp.connect(m);
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 420; f.Q.value = 0.6; f.connect(m);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.06; lg.gain.value = 190; lfo.connect(lg).connect(f.frequency); lfo.start();
    for (const [hz, g] of [[55, 0.1], [110, 0.06], [164.8, 0.045], [220.6, 0.03], [246.9, 0.022]]) for (const det of [-5, 5]) {
      const o = c.createOscillator(), og = c.createGain(); o.type = hz < 100 ? "sine" : "sawtooth"; o.frequency.value = hz; o.detune.value = det; og.gain.value = g; o.connect(og).connect(f); o.start();
    }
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
