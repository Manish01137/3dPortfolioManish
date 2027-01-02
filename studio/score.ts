// The showreel's score, played by the site's own instruments and cut to the picture. render() → stereo 48 kHz samples.
import { Score } from "@/lib/night/sound";
const T0 = 4.8, STEP = 2.4, WALL = 21.6, END = 25.2, LEN = 30;
const render = async () => {
  const c = new OfflineAudioContext(2, LEN * 48000, 48000), s = new Score(c);
  s.out.gain.setValueAtTime(0, 0); s.out.gain.linearRampToValueAtTime(0.95, 0.5); s.out.gain.setValueAtTime(0.95, LEN - 2); s.out.gain.linearRampToValueAtTime(0, LEN - 0.05);
  s.tone.frequency.setValueAtTime(900, 0); s.tone.frequency.exponentialRampToValueAtTime(12000, 2.2);
  const move = (t: number, peak: number, pan: number, up = 0.5, down = 0.5) => { s.air(peak, pan, t, up / 3); s.air(0.05, -pan * 0.4, t + up, down / 2); };
  // the mark comes together
  s.chord(0, 0.05, T0 - 0.2, 1.05, 1.5); move(0.5, 0.8, -0.5, 1.5, 1.2); s.deep(2, 0.34); s.run([64, 71, 76, 78, 83, 88], 1.95, 0.1, 0.045); s.lead(83, 2.9, 1.6, 1.1);
  // one bar of three per project; each one arrives on its own little run
  const order = [1, 2, 3, 0, 1, 2, 3], tune = [79, 76, 78, 83, 79, 81, 78];
  const runs = [[67, 71, 76, 79], [69, 72, 76, 81], [69, 74, 78, 81], [71, 76, 78, 83], [67, 72, 76, 79], [69, 76, 79, 84], [69, 74, 78, 86]];
  order.forEach((ch, i) => {
    const t = T0 + i * STEP, side = i % 2 ? 0.6 : -0.6;
    s.chord(ch, t - 0.12, STEP, 1, 0.45); s.deep(t, 0.26); move(t - 0.5, 0.75, side, 0.45, 0.6); s.run(runs[i]!, t - 0.02, 0.075, 0.046); s.lead(tune[i]!, t + 0.85, 1.35, 1);
    for (const b of [0.8, 1.6]) s.pluck(tune[i]! - 12, t + b, 0.02, 0.5, 0.5, side * 0.5);
  });
  // every project at once, then home
  s.chord(0, WALL - 0.1, END - WALL, 1.25, 0.35); s.deep(WALL, 0.38); move(WALL - 0.7, 1, 0.3, 0.7, 2.6); s.run([64, 67, 71, 76, 79, 83, 88, 91], WALL, 0.085, 0.05); s.lead(88, WALL + 1, 2, 1.1);
  s.chord(1, END - 0.1, 1.9, 1, 0.4); s.deep(END, 0.3); move(END - 0.4, 0.6, -0.4, 0.5, 1); s.run([88, 83, 79, 76, 71], END, 0.11, 0.04); s.chord(0, END + 1.8, 2.4, 1, 0.5); s.lead(76, END + 1.9, 2, 1);
  for (let i = 0, r = 5; i < 70; i++) { r = (r * 16807) % 2147483647; const a = r / 2147483647; s.pluck([88, 91, 93, 95, 98, 100][i % 6]!, 1 + (i * 27.5) / 70 + a * 0.3, 0.005 + a * 0.008, 0.9, 0.25, a * 2 - 1, 0.9); }
  const b = await c.startRendering(); return [b.getChannelData(0), b.getChannelData(1)];
};
(window as any).render = render;
