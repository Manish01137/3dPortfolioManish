"use client";
import { useEffect, useRef } from "react";

/**
 * Midnight sky behind the home hero (New Year week only, see Hero.tsx): twinkling stars and a slow gold
 * firework every few seconds. Light on phones (fewer stars, rarer bursts), paused when the hero is off
 * screen or the tab is hidden, and a still starfield for reduced motion.
 */
export function NightSky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, small = false;
    type Star = { x: number; y: number; r: number; p: number };
    type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; col: string };
    let stars: Star[] = [];
    const sparks: Spark[] = [];
    const size = () => {
      w = c.clientWidth; h = c.clientHeight; small = w < 768;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: small ? 60 : 130 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 0.4 + Math.random() * 1.3, p: Math.random() * Math.PI * 2 }));
    };
    size();
    const cols = ["#e8a317", "#f5c451", "#ffe29a", "#ffffff"];
    const burst = () => {
      const x = w * (0.12 + Math.random() * 0.76), y = h * (0.12 + Math.random() * 0.35), n = small ? 36 : 60;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, v = 1.2 + Math.random() * 1.6;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 80 + Math.random() * 40, col: cols[(Math.random() * cols.length) | 0] });
      }
    };
    const paint = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        ctx.globalAlpha = still ? 0.6 : 0.35 + 0.45 * Math.sin(t / 900 + s.p) ** 2;
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.015; p.x += p.vx; p.y += p.vy; p.life++;
        const a = 1 - p.life / p.max;
        if (a <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    if (still) { paint(0); return; }

    let raf = 0, visible = true, last = 0;
    const every = small ? 4200 : 2600;
    const loop = (t: number) => {
      if (t - last > every) { burst(); last = t; }
      paint(t);
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(c);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("resize", size);
    start();
    return () => { stop(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); window.removeEventListener("resize", size); };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background: "radial-gradient(120% 80% at 50% 110%, #1a1206 0%, #0b0b14 55%, #05050a 100%)" }}>
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}
