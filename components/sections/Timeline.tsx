"use client";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, SCRUB } from "@/lib/gsap";
import { Eyebrow } from "../ui/Eyebrow";
import { BrowserShot } from "../ui/BrowserShot";
import { projects, type Project } from "@/content/projects";
import { pad } from "@/lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const when = (p: Project) => (p.month ? `${MONTHS[p.month - 1]} ${p.year}` : String(p.year));

// Oldest → newest. Within a year, projects with a month go in month order; the rest keep data-file order.
const ordered = [...projects].sort((a, b) => a.year - b.year || (a.month ?? 0) - (b.month ?? 0));
const years = [...new Set(ordered.map((p) => p.year))];
const perYear = years.map((y) => `${ordered.filter((p) => p.year === y).length} in ${y}`).join(", ");

/**
 * Every project in launch order, as a row of brand-coloured cards.
 * The section pins, the row glides sideways with the scroll, and the year + counter follow along.
 * Reduced motion: the same row as a native swipe carousel.
 */
export function Timeline({ n }: { n?: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const section = root.current!;
      const q = <T extends HTMLElement>(s: string) => section.querySelector<T>(s)!;
      const viewport = q(".tl-viewport"), track = q(".tl-track"), bar = q(".tl-bar"), year = q(".tl-year"), count = q(".tl-count");
      const items = gsap.utils.toArray<HTMLElement>(".tl-item", section);
      const dist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      // clip (not hidden): a clipped box can't be scrolled by the browser when a card inside it gets focus
      gsap.set(viewport, { overflow: "clip" });
      viewport.scrollLeft = 0;

      let shown = -1;
      const follow = (progress: number) => {
        gsap.set(bar, { scaleX: progress });
        const i = Math.min(ordered.length - 1, Math.round(progress * (ordered.length - 1)));
        if (i === shown) return;
        shown = i;
        count.textContent = pad(i + 1);
        const y = String(ordered[i].year);
        if (year.textContent !== y) {
          year.textContent = y;
          gsap.fromTo(year, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: "power3.out", overwrite: true });
        }
      };
      const slide = gsap.to(track, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: () => `+=${dist() * (innerWidth < 1024 ? 0.5 : 0.6)}`, pin: true, anticipatePin: 1, scrub: SCRUB(), invalidateOnRefresh: true, onUpdate: (s) => follow(s.progress) },
      });
      gsap.from(items.slice(0, 5), { y: 90, opacity: 0, duration: 1.1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: section, start: "top 60%", once: true } });

      // Keyboard: tabbing to a card that's off to the side scrolls the page so the card slides into view.
      const onFocus = (e: FocusEvent) => {
        const item = (e.target as HTMLElement).closest<HTMLElement>(".tl-item"), st = slide.scrollTrigger;
        if (!item || !st || dist() === 0 || !(e.target as HTMLElement).matches(":focus-visible")) return;
        const y = st.start + gsap.utils.clamp(0, 1, (item.offsetLeft - viewport.clientWidth * 0.35) / dist()) * (st.end - st.start);
        if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
      };
      track.addEventListener("focusin", onFocus);
      return () => track.removeEventListener("focusin", onFocus);
    });
    return () => mm.revert();
  }, { scope: root });

  const card = "tl-item w-[80vw] max-w-[26rem] shrink-0 snap-start lg:w-[27rem] lg:max-w-none";
  return (
    <section id="timeline" ref={root} className="relative scroll-mt-20 overflow-hidden border-y border-line py-[var(--section)] motion-safe:flex motion-safe:h-[100svh] motion-safe:flex-col motion-safe:justify-center motion-safe:gap-[4svh] motion-safe:py-0 motion-safe:pb-20 lg:gap-[5svh] lg:motion-safe:pb-0 lg:motion-safe:pt-16" aria-labelledby="timeline-title">
      <div className="container-x flex w-full flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <Eyebrow n={n}>Timeline</Eyebrow>
          <h2 id="timeline-title" className="t-h2 mt-6">Launch by launch.</h2>
          <p className="mt-4 text-muted">Every project here, in the order it shipped: {perYear}.</p>
        </div>
        {/* follows the scroll */}
        <div aria-hidden className="hidden items-end gap-8 motion-safe:flex max-lg:w-full max-lg:flex-row-reverse max-lg:justify-between">
          <p className="mono pb-2 text-muted"><span className="tl-count text-fg">01</span> / {pad(ordered.length)}</p>
          <p className="overflow-hidden font-display text-[clamp(3.25rem,7.5vw,7.5rem)] font-medium leading-[0.95] tracking-[-0.06em] tabular-nums"><span className="tl-year block">{years[0]}</span></p>
        </div>
      </div>

      <div className="tl-viewport mt-10 w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-px-[var(--pad)] pb-2 [scrollbar-width:none] motion-safe:mt-0 motion-safe:snap-none">
        <ol className="tl-track relative flex w-max gap-4 px-[var(--pad)] lg:gap-6">
          {ordered.map((p, i) => (
            <li key={p.slug} className={card}>
              <Link href={`/work/${p.slug}`} data-cursor="VIEW" className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] lg:aspect-auto lg:h-[min(40svh,24rem)]" style={{ backgroundColor: p.brand.base, backgroundImage: `radial-gradient(90% 80% at 70% 10%, ${p.brand.glow}66, transparent 75%)` }}>
                  <BrowserShot src={p.cover} alt="" sizes="(min-width:1024px) 440px, 85vw" className="absolute left-[9%] top-[17%] w-[104%] transition-transform duration-700 ease-out motion-safe:group-hover:-translate-x-2 motion-safe:group-hover:-translate-y-2" />
                  <p className="mono absolute inset-x-[9%] top-[6.5%] flex justify-between text-[0.64rem] text-white/80"><span>{pad(i + 1)}</span><span>{when(p)}</span></p>
                </div>
                <h3 className="font-display mt-5 text-2xl font-medium leading-tight tracking-[-0.035em] transition-colors group-hover:text-sig-ink">{p.title}</h3>
                <p className="mt-1 text-sm text-muted">{p.category}</p>
              </Link>
            </li>
          ))}
          <li className={card}>
            <Link href="/contact" className="group flex aspect-[4/3] flex-col justify-between rounded-[1.25rem] bg-sig p-7 text-sig-fg lg:aspect-auto lg:h-[min(40svh,24rem)] lg:p-9">
              <p className="mono">Next</p>
              <p className="font-display text-[clamp(1.9rem,2.8vw,2.7rem)] font-medium leading-[1.02] tracking-[-0.045em]">Your project could be here <span aria-hidden className="inline-block transition-transform duration-500 group-hover:translate-x-2">→</span></p>
            </Link>
          </li>
        </ol>
      </div>

      <div aria-hidden className="container-x hidden w-full motion-safe:block">
        <div className="relative h-px bg-[var(--line)]"><span className="tl-bar absolute -top-px h-[3px] w-full origin-left scale-x-0 rounded-full bg-fg" /></div>
      </div>
    </section>
  );
}
