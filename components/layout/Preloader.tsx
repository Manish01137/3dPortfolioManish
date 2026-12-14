"use client";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { setReady } from "@/lib/ready";

// 0–9 then 0 again, so each strip ends on "0" (→ "100")
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, i) => <span key={i}>{d}</span>);

/**
 * First-visit intro. The whole animation is CSS (globals.css → .preloader / .pre-*), so it starts at first
 * paint and always clears ~1s later, however long JavaScript takes to arrive. JS only waits for the wipe to
 * finish (or notices it already has), remembers the visit and releases the page's intro animations.
 * Returning visitors and reduced-motion users never see it (hidden by CSS before paint).
 */
export function Preloader() {
  const [show, setShow] = useState(true);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let seen = false;
    try { seen = !!localStorage.getItem("mb-pre"); } catch {}
    const done = () => { try { localStorage.setItem("mb-pre", "1"); } catch {} setShow(false); setReady(); };
    if (seen || prefersReducedMotion()) { setShow(false); setReady(); return; }
    const wipe = root.current?.getAnimations().find((a) => (a as CSSAnimation).animationName === "pre-wipe");
    if (!wipe) return done(); // no CSS animation support: nothing to wait for
    let alive = true;
    wipe.finished.then(() => { if (alive) done(); }).catch(() => { if (alive) done(); });
    return () => { alive = false; };
  }, []);

  if (!show) return null;
  const word = "Manish Beniwal";
  return (
    <div ref={root} className="preloader fixed inset-0 z-[300] bg-bg" aria-hidden>
      <div className="pre-word absolute inset-0 grid place-items-center">
        <p className="font-display flex text-[clamp(2.2rem,8vw,7rem)] font-medium tracking-[-0.05em]">
          {word.split("").map((c, i) => (
            <span key={i} className="overflow-hidden"><span className="pre-letter inline-block" style={{ ["--i" as string]: i }}>{c === " " ? " " : c}</span></span>
          ))}
        </p>
      </div>
      <p className="mono absolute bottom-6 right-[var(--pad)] text-muted">
        {/* the 000→100 count is a CSS odometer: three digit strips stepping upward (see .pre-digit in globals.css) */}
        <span className="pre-count font-display text-[clamp(2rem,6vw,4rem)] normal-case text-fg tabular-nums">
          <span className="pre-digit pre-hundreds"><span><span>0</span><span>1</span></span></span>
          <span className="pre-digit pre-tens"><span>{DIGITS}</span></span>
          <span className="pre-digit pre-ones"><span>{DIGITS}</span></span>
        </span>%
      </p>
    </div>
  );
}
