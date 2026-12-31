"use client";
import { useEffect, useRef } from "react";

/**
 * Site-wide New Year touches, mounted by NewYearGreeting only inside the Jan 1-7 window:
 *  - a tap or click anywhere sets off a small cracker burst (canvas, no DOM nodes), with a soft pop + crackle
 *  - a mouse leaves a faint gold sparkler trail everywhere, a little fuller over links and buttons
 *  - html.ny27 turns the scroll bar and text selection gold (globals.css)
 * One fixed canvas; its animation loop only runs while sparks are alive. Off for reduced motion.
 * Sound is made with Web Audio (no files to download) and only starts after the visitor's own tap,
 * as browsers require. NewYearGreeting's pill holds the mute switch.
 */
export const MUTE_KEY = "mb-ny27-mute";
export const isMuted = () => { try { return localStorage.getItem(MUTE_KEY) === "1"; } catch { return false; } };

let audio: AudioContext | null = null;
let noise: AudioBuffer | null = null;
function sound(big: boolean) {
  if (isMuted()) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    audio ??= new AC();
    if (audio.state === "suspended") audio.resume();
    const ac = audio;
    if (!noise) {
      noise = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const out = ac.createGain();
    out.gain.value = 0.12; // quiet by default
    out.connect(ac.destination);
    const hit = (at: number, freq: number, len: number, vol: number) => {
      const src = ac.createBufferSource();
      src.buffer = noise;
      const f = ac.createBiquadFilter();
      f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.9;
      const g = ac.createGain();
      g.gain.setValueAtTime(vol, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + len);
      src.connect(f).connect(g).connect(out);
      src.start(at, Math.random() * 0.2, len + 0.02);
    };
    const t = ac.currentTime;
    hit(t, big ? 700 : 1100, big ? 0.22 : 0.12, 1); // the pop
    const n = big ? 9 : 5; // the crackle that follows
    for (let i = 0; i < n; i++) hit(t + 0.06 + Math.random() * (big ? 0.5 : 0.3), 2500 + Math.random() * 3500, 0.03, 0.35 + Math.random() * 0.4);
  } catch {}
}

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; col: string; s: number; trail: boolean };
const COLORS = ["#e8a317", "#f5c451", "#ffe29a", "#819ffe", "#ff7a59", "#ffffff"];

export function NewYearFx() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("ny27");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => html.classList.remove("ny27");
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return () => html.classList.remove("ny27");

    let w = 0, h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = () => { w = window.innerWidth; h = window.innerHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const ps: P[] = [];
    let raf = 0;
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.vx *= 0.96; p.vy = p.vy * 0.96 + (p.trail ? 0.02 : 0.08); p.x += p.vx; p.y += p.vy; p.life++;
        const a = 1 - p.life / p.max;
        if (a <= 0) { ps.splice(i, 1); continue; }
        ctx.globalAlpha = a;
        ctx.fillStyle = p.col;
        if (p.trail) { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * a, 0, Math.PI * 2); ctx.fill(); }
        else { ctx.fillRect(p.x, p.y, p.s, p.s); ctx.globalAlpha = a * 0.35; ctx.fillRect(p.x - p.vx * 2, p.y - p.vy * 2, p.s * 0.8, p.s * 0.8); }
      }
      ctx.globalAlpha = 1;
      raf = ps.length ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const cap = 400;

    const burst = (x: number, y: number, big: boolean) => {
      const n = big ? 46 : 28;
      for (let i = 0; i < n && ps.length < cap; i++) {
        const a = Math.random() * Math.PI * 2, v = (big ? 6 : 4) * (0.35 + Math.random() * 0.65);
        ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 0, max: 34 + Math.random() * 26, col: COLORS[(Math.random() * COLORS.length) | 0], s: 1.5 + Math.random() * 2, trail: false });
      }
      kick();
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable], .ny-intro, [data-ny-quiet]")) return;
      const big = !!t.closest("a, button");
      burst(e.clientX, e.clientY, big);
      sound(big);
    };

    let lastSpark = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - lastSpark < 40) return;
      const onLink = !!(e.target as HTMLElement).closest?.("a, button");
      if (!onLink && now - lastSpark < 70) return; // sparkler cursor: a lighter trail everywhere else
      lastSpark = now;
      for (let i = 0; i < (onLink ? 2 : 1) && ps.length < cap; i++) {
        ps.push({ x: e.clientX + (Math.random() - 0.5) * 8, y: e.clientY + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 0.8, vy: -0.4 - Math.random() * 0.6, life: 0, max: 26 + Math.random() * 14, col: COLORS[(Math.random() * 3) | 0], s: 1 + Math.random() * 1.4, trail: true });
      }
      kick();
    };

    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", size);
    return () => {
      html.classList.remove("ny27");
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", size);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[90] h-full w-full" />;
}
