"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { whenReady } from "@/lib/ready";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * New Year 2027 note. Shows only between midnight Jan 1 and the end of Jan 7 (IST), then switches itself off,
 * so it can stay in the code with no follow-up deploy. Client-only (renders nothing on the server), so the
 * date check never causes a hydration mismatch. Dismissal is remembered; the confetti plays once per visitor.
 */
const START = Date.UTC(2026, 11, 31, 18, 30); // Jan 1 2027, 00:00 IST
const END = Date.UTC(2027, 0, 7, 18, 30); // Jan 8 2027, 00:00 IST
const KEY = "mb-ny27";
const CONFETTI_KEY = "mb-ny27-fx";

const isOn = () => {
  const now = Date.now();
  return now >= START && now < END;
};

export function NewYearGreeting() {
  const [state, setState] = useState<"off" | "in" | "out">("off");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!isOn()) return;
    try { if (localStorage.getItem(KEY)) return; } catch {}
    setMounted(true);
    let t: ReturnType<typeof setTimeout>;
    // wait for the first-visit preloader, then give the hero a moment before the note slides in
    const stop = whenReady(() => { t = setTimeout(() => setState("in"), 1200); });
    // if the tab stays open past the end of Jan 7, take the note down
    const end = setTimeout(() => setState("out"), Math.min(END - Date.now(), 2 ** 31 - 1));
    return () => { stop(); clearTimeout(t); clearTimeout(end); };
  }, []);

  const close = () => {
    try { localStorage.setItem(KEY, "1"); } catch {}
    setState("out");
  };

  if (!mounted) return null;
  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Manish, I saw your New Year note. I'd like to start 2027 with a new website.")}`;

  return (
    <>
      {state === "in" && <Confetti />}
      <aside
        aria-label="New Year greeting"
        aria-hidden={state !== "in"}
        className={`fixed inset-x-4 z-[85] mx-auto max-w-[22rem] overflow-hidden rounded-2xl border border-line bg-elev text-fg shadow-[0_24px_60px_-20px_rgba(0,0,0,.45)] transition-[opacity,transform] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none md:inset-x-auto md:left-6 md:mx-0 md:bottom-6 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] ${state === "in" ? "" : "pointer-events-none translate-y-6 opacity-0"}`}
      >
        {/* thin gold shimmer line on top */}
        <span aria-hidden className="ny-shimmer absolute inset-x-0 top-0 h-[2px]" />
        <div className="relative p-5 pr-12">
          <p className="mono flex items-center gap-2 text-sig-ink">
            <Spark /> Hello 2027
          </p>
          <p className="font-display mt-2 text-[1.35rem] font-semibold leading-tight tracking-[-0.03em]">
            Happy New Year<span className="text-sig-ink">.</span>
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Wishing you a great 2027, from Shape 360 by Manish Beniwal.
          </p>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={state === "in" ? 0 : -1}
            data-cursor="CHAT"
            className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-sig px-4 text-sm font-semibold text-sig-fg transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none"
          >
            Start 2027 with a new website
            <span aria-hidden>→</span>
            <span className="sr-only"> (opens WhatsApp in a new tab)</span>
          </a>
        </div>
        <button
          onClick={close}
          tabIndex={state === "in" ? 0 : -1}
          aria-label="Close New Year greeting"
          className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-muted transition-colors hover:text-fg"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </aside>
    </>
  );
}

const Spark = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden fill="currentColor" className="ny-spark">
    <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" />
  </svg>
);

/** One short burst of gold/blue confetti from the top, drawn on a canvas, once per visitor. Skipped for reduced motion. */
function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return setDone(true);
    try { if (localStorage.getItem(CONFETTI_KEY)) return setDone(true); localStorage.setItem(CONFETTI_KEY, "1"); } catch {}
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return setDone(true);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    c.width = w * dpr; c.height = h * dpr; ctx.scale(dpr, dpr);
    const colors = ["#e8a317", "#f5c451", "#002bba", "#819ffe", "#f4f2ee"];
    const n = w < 640 ? 70 : 120;
    const parts = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: -20 - Math.random() * h * 0.4,
      vx: (Math.random() - 0.5) * 2, vy: 2 + Math.random() * 3,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.2,
      s: 5 + Math.random() * 6, col: colors[(Math.random() * colors.length) | 0],
    }));
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const life = (t - t0) / 3200;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, life - 0.6) / 0.4);
      for (const p of parts) {
        p.x += p.vx + Math.sin((t + p.s * 100) / 400) * 0.6; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.col; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        ctx.restore();
      }
      if (life < 1) raf = requestAnimationFrame(tick); else setDone(true);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (done) return null;
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[84] h-full w-full" />;
}
