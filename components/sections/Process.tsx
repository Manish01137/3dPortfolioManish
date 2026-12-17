"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion, SCRUB } from "@/lib/gsap";
import { Eyebrow } from "../ui/Eyebrow";
import { SplitHeading } from "../ui/SplitHeading";
import { process } from "@/content/stats";

/** Three step cards joined by a line that draws with the scroll. Cards animate in once and then stay put. */
export function Process({ n }: { n?: string }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.set(".step", { y: 70, opacity: 0 });
    ScrollTrigger.batch(".step", { start: "top 92%", once: true, onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: "expo.out" }) });
    gsap.fromTo(".step-line", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".steps", start: "top 75%", end: "top 25%", scrub: SCRUB() } });
  }, { scope: root });
  return (
    <section ref={root} id="process" aria-label="Process" className="section container-x scroll-mt-20">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Eyebrow n={n}>Process</Eyebrow>
          <SplitHeading className="t-h2 mt-6">Three steps. Two to four weeks.</SplitHeading>
        </div>
        <p className="max-w-md self-end text-muted lg:col-span-4 lg:col-start-9">From first call to launch in 2–4 weeks, with a clear owner and a weekly update at every step.</p>
      </div>
      <div className="steps mt-14 lg:mt-20">
        <div aria-hidden className="relative mb-8 hidden h-px bg-[var(--line)] lg:block"><span className="step-line absolute -top-px h-[3px] w-full origin-left rounded-full bg-sig" /></div>
        <ol className="grid gap-4 lg:grid-cols-3 lg:gap-6">
          {process.map((p) => (
            <li key={p.n} className="step flex flex-col justify-between gap-12 rounded-[1.25rem] border border-line bg-elev p-7 sm:p-9 lg:min-h-[26rem]">
              <div className="flex items-start justify-between gap-4">
                <span className="font-display text-[clamp(4rem,6.5vw,6.5rem)] font-medium leading-[0.8] tracking-[-0.06em] text-accent">{Number(p.n)}</span>
                <span className="mono rounded-full border border-line px-4 py-2">{p.time}</span>
              </div>
              <div>
                <h3 className="font-display text-[clamp(1.6rem,2.2vw,2.2rem)] font-medium leading-tight tracking-[-0.04em]">{p.title}</h3>
                <p className="mt-3 text-muted">{p.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
