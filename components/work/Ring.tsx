"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import { projects } from "@/content/projects";

const STEP = 360 / projects.length;

/** Every project on one 3D ring. Scrolling turns it, the pointer leans it, and the one in front is named below. */
export function Ring() {
  const root = useRef<HTMLElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0);
  useEffect(() => {
    const el = root.current!, r = ring.current!, still = prefersReducedMotion(), cards = [...r.children] as HTMLElement[];
    let raf = 0, turn = 0, lean = 0, px = 0, py = 0, near = false, now = -1;
    const io = new IntersectionObserver(([e]) => { near = e!.isIntersecting; if (near && !raf) raf = requestAnimationFrame(loop); }, { rootMargin: "20%" });
    const move = (e: PointerEvent) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; };
    const loop = () => {
      raf = near ? requestAnimationFrame(loop) : 0;
      const b = el.getBoundingClientRect(), p = Math.min(1, Math.max(0, -b.top / (b.height - innerHeight)));
      const goal = p * (360 - STEP), k = still ? 1 : 0.09;
      turn += (goal - turn) * k; lean += (py - lean) * 0.05;
      const enter = still ? 1 : Math.min(1, Math.max(0, 1 - b.top / innerHeight));
      r.style.transform = `translateZ(calc(var(--r) * ${-1 - (1 - enter) * 0.9})) rotateX(${(-7 - lean * 8 - (1 - enter) * 24).toFixed(2)}deg) rotateY(${(-turn + px * 7 + (1 - enter) * 70).toFixed(2)}deg)`;
      cards.forEach((c, i) => { const a = Math.cos(((i * STEP - turn) * Math.PI) / 180); c.style.filter = `brightness(${(0.16 + 0.84 * Math.max(0, a) ** 3).toFixed(2)})`; });
      const n = Math.round(turn / STEP) % projects.length;
      if (n !== now) { now = n; setFront(n); }
    };
    io.observe(el); window.addEventListener("pointermove", move);
    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); };
  }, []);
  const p = projects[front]!;
  return (
    <section ref={root} className="nx-ring" aria-label="All projects on a ring">
      <div>
        <div className="nx-orbit" aria-hidden><div ref={ring}>{projects.map((x, i) => <span key={x.slug} style={{ transform: `rotateY(${i * STEP}deg) translateZ(var(--r))` }}><img src={x.scene} alt="" decoding="async" /></span>)}</div></div>
        <Link href={`/work/${p.slug}`} className="nx-front" data-dot="+"><span key={p.slug} className="nx-title">{p.title}</span><small>{p.headline}</small></Link>
      </div>
    </section>
  );
}
