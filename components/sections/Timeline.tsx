"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, SCRUB } from "@/lib/gsap";
import { Eyebrow } from "../ui/Eyebrow";
import { projects, type Project } from "@/content/projects";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const when = (p: Project) => (p.month ? `${MONTHS[p.month - 1]} ${p.year}` : String(p.year));

// Oldest → newest. Within a year, projects with a month go in month order; the rest keep data-file order.
const ordered = [...projects].sort((a, b) => a.year - b.year || (a.month ?? 0) - (b.month ?? 0));
const years = [...new Set(ordered.map((p) => p.year))].map((year) => ({ year, items: ordered.filter((p) => p.year === year) }));

/**
 * Every project in launch order.
 * Desktop (and motion allowed): the section pins and the row scrolls sideways as you scroll down; cards pop in as they arrive.
 * Phones / reduced motion: a plain vertical timeline (or a native horizontal scroller on wide screens). Same markup either way.
 */
export function Timeline({ n }: { n?: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const section = root.current!;
      const viewport = section.querySelector<HTMLElement>(".tl-viewport")!;
      const track = section.querySelector<HTMLElement>(".tl-track")!;
      const bar = section.querySelector<HTMLElement>(".tl-bar")!;
      const dist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
      // clip (not hidden): a clipped box can't be scrolled by the browser when a card inside it gets focus
      gsap.set(viewport, { overflow: "clip" });

      const slide = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: section, start: "top top", end: () => `+=${dist() * 0.65}`, pin: true, anticipatePin: 1, scrub: SCRUB(), invalidateOnRefresh: true,
          onUpdate: (s) => gsap.set(bar, { scaleX: s.progress }),
        },
      });

      // Cards already on screen when the section arrives rise in together; the rest pop in as they slide into view.
      const pops = gsap.utils.toArray<HTMLElement>(".tl-pop", section);
      const firstScreen = pops.filter((el) => el.offsetLeft < viewport.clientWidth * 0.9);
      gsap.from(firstScreen, { y: 70, opacity: 0, rotate: 2, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 70%", toggleActions: "play none none reverse" } });
      pops.filter((el) => !firstScreen.includes(el)).forEach((el) => {
        gsap.from(el, { y: 70, opacity: 0, rotate: 2, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, containerAnimation: slide, start: "left 92%", toggleActions: "play none none reverse" } });
      });

      // Keyboard: tabbing to a card that's off to the side scrolls the page so the card slides into view.
      const onFocus = (e: FocusEvent) => {
        const item = (e.target as HTMLElement).closest<HTMLElement>(".tl-item");
        const st = slide.scrollTrigger;
        viewport.scrollLeft = 0; // older browsers without overflow:clip may still have scrolled it
        if (!item || !st || dist() === 0) return;
        const p = gsap.utils.clamp(0, 1, (item.offsetLeft - viewport.clientWidth * 0.35) / dist());
        const y = st.start + p * (st.end - st.start);
        if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true }); else window.scrollTo(0, y);
      };
      track.addEventListener("focusin", onFocus);
      return () => track.removeEventListener("focusin", onFocus);
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section id="timeline" ref={root} className="relative scroll-mt-20 border-y border-line lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:overflow-hidden" aria-labelledby="timeline-title">
      {/* w-full: in the desktop flex column, container-x's auto margins would otherwise shrink these to their content */}
      <div className="container-x w-full pt-[var(--section)] lg:pt-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow n={n}>Timeline</Eyebrow>
            <h2 id="timeline-title" className="t-h2 mt-6">Launch by launch.</h2>
          </div>
          <p className="max-w-sm text-muted">Every project here, in the order it shipped: {years.map((y) => `${y.items.length} in ${y.year}`).join(", ")}.</p>
        </div>
      </div>

      <div className="tl-viewport container-x mt-12 w-full pb-[var(--section)] lg:mt-14 lg:max-w-none lg:overflow-x-auto lg:pb-10">
        <ol className="tl-track relative border-l border-line pl-6 lg:flex lg:w-max lg:items-stretch lg:gap-6 lg:border-l-0 lg:pl-0 lg:pr-[var(--pad)]">
          {years.map(({ year, items }) => (
            <li key={year} className="contents">
              {/* year marker */}
              <div className="tl-pop relative mb-8 lg:mb-0 lg:flex lg:w-[18rem] lg:shrink-0 lg:flex-col lg:justify-between lg:border-l lg:border-line lg:pl-6">
                <span aria-hidden className="absolute -left-[1.85rem] top-3 h-3 w-3 rounded-full bg-accent lg:hidden" />
                <p className="t-mono-xl text-[clamp(3.5rem,8vw,6.5rem)] leading-none text-accent">{year}</p>
                <p className="mono mt-3 text-muted">{items.length} launch{items.length === 1 ? "" : "es"}</p>
              </div>
              <ol className="contents">
                {items.map((p) => (
                  <li key={p.slug} className="tl-item tl-pop relative mb-8 lg:mb-0 lg:w-[20rem] lg:shrink-0">
                    <span aria-hidden className="absolute -left-[1.75rem] top-8 h-2 w-2 rounded-full bg-fg lg:hidden" />
                    <Link href={`/work/${p.slug}`} data-cursor="VIEW" className="group flex gap-4 lg:block">
                      <div className="relative aspect-[16/10] w-28 shrink-0 overflow-hidden bg-elev sm:w-40 lg:w-full">
                        <Image src={p.cover} alt="" aria-hidden fill sizes="(min-width:1024px) 320px, 160px" className="object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      <div className="lg:mt-4">
                        <p className="mono text-accent">{when(p)}</p>
                        <h3 className="font-display mt-1 text-xl font-medium leading-tight tracking-[-0.03em] transition-colors group-hover:text-sig-ink lg:text-2xl">{p.title}</h3>
                        <p className="mt-1 text-sm text-muted">{p.category}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            </li>
          ))}
          {/* the open end */}
          <li className="tl-item tl-pop relative lg:flex lg:w-[20rem] lg:shrink-0">
            <span aria-hidden className="absolute -left-[1.85rem] top-3 h-3 w-3 rounded-full border-2 border-accent bg-bg lg:hidden" />
            <Link href="/contact" className="group flex w-full flex-col justify-between gap-6 border border-dashed border-accent p-6 transition-colors hover:bg-accent hover:text-[var(--accent-fg)]">
              <p className="mono">Next</p>
              <p className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]">Your project could be here →</p>
            </Link>
          </li>
        </ol>
      </div>

      {/* scroll progress along the timeline (desktop pinned mode only) */}
      <div aria-hidden className="container-x hidden w-full pb-8 lg:block">
        <div className="mono flex items-center gap-4 text-muted">
          <span>{years[0]?.year}</span>
          <span className="relative h-px flex-1 bg-[var(--line)]"><span className="tl-bar absolute inset-0 origin-left scale-x-0 bg-accent" /></span>
          <span>Today</span>
        </div>
      </div>
    </section>
  );
}
