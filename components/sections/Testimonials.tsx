"use client";
import Link from "next/link";
import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { gsap, useGSAP, prefersReducedMotion, SCRUB } from "@/lib/gsap";
import { Eyebrow } from "../ui/Eyebrow";
import { approvedTestimonials as quotes, byline } from "@/content/testimonials";
import { TestimonialAvatar } from "../ui/TestimonialAvatar";
import { getProject } from "@/content/projects";
import { pad } from "@/lib/utils";

const clamp = gsap.utils.clamp(0, 1);

/**
 * "What clients say" as a deck of cards. The section holds while you scroll: the front card's quote lights up
 * word by word, then the card is tossed aside and the next one steps forward. Same on phones and desktop.
 * Reduced motion: a plain list. Only approved quotes render; the page skips the section below two.
 */
export function Testimonials({ n }: { n?: string }) {
  const root = useRef<HTMLElement>(null);
  const jump = useRef<(i: number) => void>(() => {});
  const current = useRef(0);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const section = root.current!, last = quotes.length - 1;
    const cards = gsap.utils.toArray<HTMLElement>(".t-card", section);
    const words = cards.map((c) => [...c.querySelectorAll<HTMLElement>(".q-word")]);
    const lit = cards.map(() => -1);
    const count = section.querySelector<HTMLElement>(".t-count")!, bar = section.querySelector<HTMLElement>(".t-bar")!;
    const ease = gsap.parseEase("power2.inOut");
    const state = { p: 0 }; // 0 → quotes.length; the whole part is the front card

    gsap.set(cards, { transformOrigin: "50% 100%" }); // waiting cards peek out below the front one

    const render = () => {
      const k = Math.min(last, Math.floor(state.p)), f = state.p - k;
      const away = k === last ? 0 : ease(clamp((f - 0.62) / 0.38)); // read for 62% of each step, then toss
      const front = k + away;
      cards.forEach((c, i) => {
        const d = i - front, side = i % 2 ? 1 : -1;
        if (d <= 0) {
          const t = Math.min(1, -d);
          c.style.transform = `translate3d(${side * t * 125}%, ${t * -6}%, 0) rotate(${side * t * 16}deg)`;
          c.style.visibility = t >= 1 ? "hidden" : "visible";
        } else {
          c.style.transform = `translate3d(0, ${Math.min(d, 3) * 22}px, 0) scale(${1 - Math.min(d, 3) * 0.055})`;
          c.style.visibility = d > 2.99 ? "hidden" : "visible";
        }
        const on = Math.round((i < k ? 1 : i === k ? clamp(f / 0.5) : 0) * words[i].length);
        if (on !== lit[i]) { lit[i] = on; words[i].forEach((w, j) => w.classList.toggle("is-lit", j < on)); }
      });
      bar.style.transform = `scaleX(${clamp(state.p / quotes.length)})`;
      const now = Math.round(front);
      if (now !== current.current || !count.textContent) { current.current = now; count.textContent = pad(now + 1); }
    };
    render();
    const tween = gsap.to(state, {
      p: quotes.length, ease: "none", onUpdate: render,
      scrollTrigger: { trigger: section, start: "top top", end: () => `+=${innerHeight * quotes.length * 0.55}`, pin: true, anticipatePin: 1, scrub: SCRUB(), invalidateOnRefresh: true },
    });
    gsap.from(".t-deck", { y: 120, rotation: 3, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: section, start: "top 55%", once: true } });

    jump.current = (i) => {
      const st = tween.scrollTrigger!;
      const y = st.start + ((gsap.utils.clamp(0, last, i) + 0.55) / quotes.length) * (st.end - st.start);
      if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: "smooth" });
    };
    // keyboard: tabbing to a link on a card further down the deck brings that card to the front
    const onFocus = (e: FocusEvent) => {
      const i = cards.indexOf((e.target as HTMLElement).closest<HTMLElement>(".t-card")!);
      if (i >= 0 && i !== current.current && (e.target as HTMLElement).matches(":focus-visible")) jump.current(i);
    };
    section.addEventListener("focusin", onFocus);
    return () => section.removeEventListener("focusin", onFocus);
  }, { scope: root });

  if (quotes.length < 2) return null;
  const arrow = "grid h-12 w-12 place-items-center rounded-full border border-line transition-colors hover:border-fg hover:bg-fg hover:text-bg";
  return (
    <div>
    <section id="testimonials" ref={root} className="relative flex scroll-mt-20 flex-col overflow-hidden py-[var(--section)] motion-safe:h-[100svh] motion-safe:pb-24 motion-safe:pt-[clamp(1.5rem,5svh,4rem)] lg:motion-safe:pb-[clamp(3rem,9svh,6rem)] lg:motion-safe:pt-24" aria-labelledby="testimonials-title">
      <div className="container-x grid w-full min-h-0 flex-1 gap-5 max-lg:grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-between lg:col-span-4">
          <div>
            <Eyebrow n={n}>What clients say</Eyebrow>
            <h2 id="testimonials-title" className="t-h2 mt-4 lg:mt-6">In their own words.</h2>
          </div>
          <div className="hidden motion-safe:lg:block">
            <p aria-hidden className="flex items-end gap-3"><span className="t-count font-display text-[clamp(4rem,7vw,7rem)] font-medium leading-[0.8] tracking-[-0.06em] tabular-nums">01</span><span className="mono text-muted">/ {pad(quotes.length)}</span></p>
            <div aria-hidden className="relative mt-8 h-px max-w-xs bg-[var(--line)]"><span className="t-bar absolute -top-px h-[3px] w-full origin-left scale-x-0 rounded-full bg-sig" /></div>
            <div className="mt-8 flex gap-2">
              <button type="button" className={arrow} aria-label="Previous review" onClick={() => jump.current(current.current - 1)}><ArrowLeft size={18} /></button>
              <button type="button" className={arrow} aria-label="Next review" onClick={() => jump.current(current.current + 1)}><ArrowRight size={18} /></button>
            </div>
          </div>
        </div>

        <ul className="t-deck relative min-h-0 flex-1 space-y-4 motion-safe:space-y-0 lg:col-span-8">
          {quotes.map((t, i) => {
            const p = getProject(t.project);
            return (
              <li key={t.name} className="t-card motion-safe:absolute motion-safe:inset-0 motion-safe:will-change-transform" style={{ zIndex: quotes.length - i }}>
                <figure
                  className="relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-[1.25rem] p-5 min-[380px]:p-6 text-white shadow-[0_-10px_50px_-20px_rgba(0,0,0,.45)] ring-1 ring-inset ring-white/10 sm:p-10 lg:p-12"
                  style={{ backgroundColor: p?.brand.base ?? "#141414", backgroundImage: p && `radial-gradient(70% 90% at 100% 0%, ${p.brand.glow}80, transparent 72%)` }}
                >
                  <span aria-hidden className="pointer-events-none absolute -top-[0.06em] right-6 font-display text-[clamp(9rem,24vw,20rem)] font-semibold leading-none text-white/[0.09] sm:right-10">”</span>
                  <p className="mono relative text-white/70">{pad(i + 1)} — {p?.title ?? t.company}</p>
                  <blockquote className="relative max-w-3xl font-display text-[clamp(1.02rem,min(5.3vw,2.85svh),1.7rem)] lg:text-[clamp(1.25rem,min(2.5vw,4svh),2.35rem)] font-medium leading-[1.24] tracking-[-0.03em]">
                    <p>{t.quote.split(" ").map((w, j) => <span key={j} className="q-word">{w} </span>)}</p>
                  </blockquote>
                  <figcaption className="relative flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-white/15 pt-4 sm:pt-5">
                    <div className="flex items-center gap-4">
                      <TestimonialAvatar t={t} />
                      <div>
                        <p className="font-medium">{t.name}</p>
                        <p className="mono text-white/70">{byline(t)}</p>
                      </div>
                    </div>
                    <div className="mono flex flex-wrap gap-x-6">
                      {p && <Link href={`/work/${p.slug}`} className="inline-flex min-h-11 items-center hover:text-sig">View case study →</Link>}
                      {t.linkedin && <a href={t.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-white/70 hover:text-sig">LinkedIn ↗<span className="sr-only"> ({t.name}, opens in a new tab)</span></a>}
                    </div>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
    </div>
  );
}
