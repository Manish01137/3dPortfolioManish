"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { whenReady } from "@/lib/ready";
import { prefersReducedMotion } from "@/lib/gsap";
import { NewYearFx, MUTE_KEY, isMuted } from "./NewYearFx";

/**
 * New Year 2027 moment. Live only from midnight Jan 1 to the end of Jan 7 (IST), then it switches itself off,
 * so it can stay in the code with no follow-up deploy.
 *  1. First visit: a short full-screen intro. "2026" rolls to "2027" like the preloader's odometer, a light
 *     sweeps across it, gold fireworks burst, the greeting fades in, then the screen wipes up. Skippable
 *     (button, click, Esc) and shown once per visitor. Skipped entirely for reduced motion.
 *  2. After it: a slim glass pill with a slowly turning gold edge, a WhatsApp CTA and a sound switch.
 *     Closing it is remembered; the sound switch then stays as a small round button.
 *  3. NewYearFx: crackers on tap, sparks on hover, soft sounds, gold accents across the site.
 * Client-only (renders nothing on the server), so the date check never causes a hydration mismatch.
 */
const START = Date.UTC(2026, 11, 31, 18, 30); // Jan 1 2027, 00:00 IST
const END = Date.UTC(2027, 0, 7, 18, 30); // Jan 8 2027, 00:00 IST
const PILL_KEY = "mb-ny27";
const INTRO_KEY = "mb-ny27-intro";

const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return "1"; } },
  set: (k: string) => { try { localStorage.setItem(k, "1"); } catch {} },
};

type Phase = "off" | "intro" | "pill" | "closed";

export function NewYearGreeting() {
  const [live, setLive] = useState(false);
  const [phase, setPhase] = useState<Phase>("off");
  const [pillIn, setPillIn] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const now = Date.now();
    if (now < START || now >= END) return;
    setLive(true);
    setMuted(isMuted());
    const introSeen = !!store.get(INTRO_KEY) || prefersReducedMotion();
    const pillClosed = !!store.get(PILL_KEY);
    let t: ReturnType<typeof setTimeout>;
    const stop = whenReady(() => {
      if (!introSeen) setPhase("intro");
      else if (pillClosed) setPhase("closed");
      else t = setTimeout(() => setPhase("pill"), 1400);
    });
    // if the tab stays open past the end of Jan 7, take everything down
    const end = setTimeout(() => setLive(false), Math.min(END - now, 2 ** 31 - 1));
    return () => { stop(); clearTimeout(t); clearTimeout(end); };
  }, []);

  useEffect(() => {
    if (phase !== "pill") return;
    if (store.get(PILL_KEY)) return setPhase("closed");
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setPillIn(true)));
    return () => cancelAnimationFrame(r);
  }, [phase]);

  const introDone = useCallback(() => { store.set(INTRO_KEY); setPhase(store.get(PILL_KEY) ? "closed" : "pill"); }, []);
  const closePill = () => { store.set(PILL_KEY); setPillIn(false); setTimeout(() => setPhase("closed"), 600); };
  const toggleSound = () => {
    const m = !muted;
    setMuted(m);
    try { localStorage.setItem(MUTE_KEY, m ? "1" : "0"); } catch {}
  };

  if (!live) return null;
  if (phase === "intro") return <Intro onDone={introDone} />;

  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Manish, I saw your New Year note. I'd like to start 2027 with a new website.")}`;
  const soundBtn = (
    <button
      onClick={toggleSound}
      data-ny-quiet
      aria-pressed={!muted}
      aria-label={muted ? "Turn New Year sounds on" : "Turn New Year sounds off"}
      title={muted ? "Sounds off" : "Sounds on"}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-fg/5 hover:text-fg"
    >
      <SpeakerIcon off={muted} />
    </button>
  );

  return (
    <>
      <NewYearFx />
      {phase === "closed" && (
        <div className="ny-pill fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-3 z-[85] rounded-full p-px md:bottom-6 md:left-6">
          <div className="rounded-full bg-bg/70 backdrop-blur-xl">{soundBtn}</div>
        </div>
      )}
      {phase === "pill" && (
        <aside
          aria-label="New Year greeting"
          className={`ny-pill fixed inset-x-3 z-[85] mx-auto w-fit max-w-[calc(100vw-1.5rem)] rounded-full p-px transition-[opacity,transform] duration-700 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none md:inset-x-auto md:left-6 md:bottom-6 md:mx-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] ${pillIn ? "" : "pointer-events-none translate-y-6 opacity-0"}`}
        >
          <div className="flex items-center gap-1 rounded-full bg-bg/70 py-1.5 pl-4 pr-1.5 text-fg backdrop-blur-xl">
            <span aria-hidden className="ny-spark text-sig-ink"><Spark /></span>
            <p className="font-display ml-1.5 whitespace-nowrap text-sm font-semibold tracking-[-0.02em]">
              Happy <span className="ny-gold-text">2027</span>
            </p>
            <span aria-hidden className="mx-2 h-4 w-px bg-line" />
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={pillIn ? 0 : -1}
              data-cursor="CHAT"
              className="group inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-sm text-muted transition-colors hover:text-fg"
            >
              <span className="hidden sm:inline">Start the year with a new website</span>
              <span className="sm:hidden">New site for 2027</span>
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none">→</span>
              <span className="sr-only"> (opens WhatsApp in a new tab)</span>
            </a>
            {soundBtn}
            <button
              onClick={closePill}
              data-ny-quiet
              tabIndex={pillIn ? 0 : -1}
              aria-label="Close New Year greeting"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-fg/5 hover:text-fg"
            >
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </aside>
      )}
    </>
  );
}

const SpeakerIcon = ({ off }: { off: boolean }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 5 6 9H3v6h3l5 4V5Z" />
    {off ? <path d="m16 9 5 6m0-6-5 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
  </svg>
);

const Spark = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden fill="currentColor">
    <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0Z" />
  </svg>
);

/** The first-visit intro. Timing lives in CSS (globals.css → .ny-intro*); JS runs the fireworks and the exit. */
function Intro({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const digit = useRef<HTMLSpanElement>(null);
  const [leaving, setLeaving] = useState(false);
  const left = useRef(false);

  const leave = useCallback(() => {
    if (left.current) return;
    left.current = true;
    setLeaving(true);
    setTimeout(onDone, 850);
  }, [onDone]);

  useEffect(() => {
    root.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    window.addEventListener("keydown", onKey);
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    let stopFx = () => {};
    const fx = setTimeout(() => {
      const c = canvas.current, d = digit.current;
      if (!c || !d) return;
      const r = d.getBoundingClientRect();
      stopFx = fireworks(c, r.left + r.width / 2, r.top + r.height / 2);
    }, 1500);
    const auto = setTimeout(leave, 4600);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prev;
      clearTimeout(fx); clearTimeout(auto); stopFx();
    };
  }, [leave]);

  return (
    <div
      ref={root}
      role="dialog"
      aria-label="Happy New Year 2027"
      tabIndex={-1}
      onClick={leave}
      className={`ny-intro fixed inset-0 z-[310] grid cursor-pointer place-items-center overflow-hidden bg-[#09090b] text-[#f4f2ee] outline-none ${leaving ? "ny-leave" : ""}`}
    >
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className="relative text-center">
        <p className="ny-intro-kicker mono text-[#8e93a1]">Bangalore — 00:00 IST</p>
        <p aria-hidden className="ny-year font-display relative mt-4 flex justify-center text-[clamp(5.5rem,24vw,19rem)] font-semibold leading-[0.85] tracking-[-0.06em] tabular-nums">
          <span>202</span>
          <span ref={digit} className="ny-roll relative inline-block h-[0.85em] overflow-hidden">
            <span className="ny-roll-strip flex flex-col"><span className="text-[#5a5d66]">6</span><span className="ny-gold-text">7</span></span>
          </span>
          <span className="ny-sweep pointer-events-none absolute inset-0" />
        </p>
        <p className="ny-intro-line font-display mt-6 text-[clamp(1.4rem,3.4vw,2.6rem)] font-medium tracking-[-0.03em]">Happy New Year</p>
        <p className="ny-intro-sub mt-2 text-sm text-[#8e93a1] sm:text-base">from Shape 360 by Manish Beniwal</p>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); leave(); }}
        className="mono absolute bottom-6 right-[var(--pad)] min-h-11 rounded-full border border-white/15 px-5 text-[#8e93a1] transition-colors hover:border-white/40 hover:text-white"
      >
        Skip
      </button>
    </div>
  );
}

/** Gold fireworks: a few bursts with gravity and fading trails, about 3 seconds. Returns a stop function. */
function fireworks(c: HTMLCanvasElement, ox: number, oy: number) {
  const ctx = c.getContext("2d");
  if (!ctx) return () => {};
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth, h = window.innerHeight;
  c.width = w * dpr; c.height = h * dpr; ctx.scale(dpr, dpr);
  const small = w < 640;
  const colors = ["#e8a317", "#f5c451", "#ffe29a", "#819ffe", "#ffffff"];
  type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; col: string; s: number };
  const ps: P[] = [];
  const burst = (x: number, y: number, n: number, speed: number) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.2, v = speed * (0.55 + Math.random() * 0.45);
      ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 70 + Math.random() * 40, col: colors[(Math.random() * colors.length) | 0], s: 1.2 + Math.random() * 1.6 });
    }
  };
  const plan = [
    { t: 0, x: ox, y: oy, n: small ? 70 : 110, v: small ? 5 : 7 },
    { t: 380, x: w * 0.2, y: h * 0.28, n: small ? 45 : 70, v: small ? 3.6 : 5 },
    { t: 700, x: w * 0.8, y: h * 0.24, n: small ? 45 : 70, v: small ? 3.6 : 5 },
    { t: 1050, x: w * 0.62, y: h * 0.7, n: small ? 35 : 55, v: small ? 3 : 4.2 },
  ];
  let raf = 0, k = 0;
  const t0 = performance.now();
  const tick = (t: number) => {
    const el = t - t0;
    while (k < plan.length && el >= plan[k].t) { const b = plan[k++]; burst(b.x, b.y, b.n, b.v); }
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,0.22)"; // fade previous frame = trails
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.06; p.x += p.vx; p.y += p.vy; p.life++;
      const a = 1 - p.life / p.max;
      if (a <= 0) { ps.splice(i, 1); continue; }
      ctx.globalAlpha = a;
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (el < 3200 || ps.length) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
