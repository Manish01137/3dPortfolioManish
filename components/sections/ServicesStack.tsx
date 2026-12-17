"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { Eyebrow } from "../ui/Eyebrow";
import { SplitHeading } from "../ui/SplitHeading";
import { Scramble } from "../ui/Scramble";
import { Button } from "../ui/Button";
import { Tag } from "../ui/Tag";
import { services } from "@/content/services";
import { getProject } from "@/content/projects";
import { site } from "@/content/site";

/**
 * Services as a stack of cards: text on one side, a crisp screenshot in a browser window on the other (never text over
 * a photo). Cards stick and the next slides over while the previous eases back, on phones too.
 */
export function ServicesStack({ n }: { n?: string }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".svc-card", root.current);
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        const st = { trigger: next, start: "top bottom", end: "top 20%", scrub: true as const };
        if (next) gsap.to(card.querySelector(".svc-inner"), { scale: 0.94, transformOrigin: "50% 0%", ease: "none", scrollTrigger: st });
        // the browser window glides up into place as its card arrives
        gsap.from(card.querySelector(".svc-window"), { yPercent: 14, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "top 20%", scrub: true } });
      });
    });
    return () => mm.revert();
  }, { scope: root });

  return (
    <section id="services" ref={root} className="scroll-mt-20 pt-[var(--section)]">
      <div className="container-x mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16">
        <div>
          <Eyebrow n={n}>Services</Eyebrow>
          <SplitHeading className="t-h2 mt-6 max-w-4xl">Where design meets engineering.</SplitHeading>
        </div>
        <Link href="/services" className="mono inline-flex min-h-11 items-center gap-2 hover:text-sig-ink"><Scramble text="Pricing & FAQ" /> →</Link>
      </div>
      <div className="container-x space-y-5 motion-safe:space-y-[10svh]">
        {services.map((s, i) => {
          const p = getProject(s.image);
          return (
            <article key={s.n} className="svc-card motion-safe:sticky max-lg:[--top:3svh] max-lg:[--step:7px] [--step:12px] [--top:13svh] lg:[@media(max-height:760px)]:[--top:6svh] lg:[@media(max-height:760px)]:[--step:8px]" style={{ top: `calc(var(--top) + ${i} * var(--step))` }} aria-labelledby={`svc-t-${i}`}>
              <div className="svc-inner flex flex-col overflow-hidden max-lg:motion-safe:h-[max(32rem,78svh)] max-lg:motion-safe:max-h-[40rem] lg:grid rounded-[1.25rem] border border-line bg-elev lg:h-[max(29rem,min(70svh,660px))] lg:grid-cols-12 shadow-[0_-12px_40px_-24px_rgba(0,0,0,.3)]">
                <div className="order-2 flex flex-col justify-between gap-5 p-5 sm:p-9 lg:order-1 lg:gap-8 lg:col-span-5 lg:p-12 lg:[@media(max-height:760px)]:gap-5 lg:[@media(max-height:760px)]:p-8">
                  <p className="mono text-muted">{s.n} / {String(services.length).padStart(2, "0")}</p>
                  <div>
                    <h3 id={`svc-t-${i}`} className="font-display text-[clamp(1.9rem,3.3vw,3.4rem)] font-medium leading-[1.02] tracking-[-0.045em]">{s.title}</h3>
                    <p className="mt-3 max-w-md text-muted max-lg:text-[0.95rem] lg:mt-5 lg:text-lg">{s.description}</p>
                    <ul className="mt-4 flex flex-wrap gap-2 [@media(max-height:700px)]:hidden lg:mt-6">{s.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}</ul>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-5 border-t border-line pt-4 lg:pt-6">
                    <p className="font-display max-w-[16rem] text-xl font-medium leading-snug tracking-[-0.03em]">{s.from}</p>
                    <Button href="/contact" magnetic={false}>Get a quote</Button>
                  </div>
                </div>
                {p && (
                  <div className="relative order-1 min-h-24 flex-1 overflow-hidden motion-reduce:aspect-[4/3] lg:order-2 lg:col-span-7 lg:aspect-auto" style={{ backgroundColor: p.brand.base, backgroundImage: `radial-gradient(80% 70% at 70% 20%, ${p.brand.glow}66, transparent 75%)` }}>
                    <div className="svc-window absolute left-[9%] top-[14%] w-[112%] overflow-hidden rounded-xl bg-[#f4f2ef] shadow-[0_40px_80px_-30px_rgba(0,0,0,.7)]">
                      <div aria-hidden className="flex h-6 items-center gap-1.5 px-3 sm:h-8 sm:px-4">
                        {[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 rounded-full bg-black/15 sm:h-2.5 sm:w-2.5" />)}
                      </div>
                      <div className="relative aspect-[16/10]">
                        <Image src={p.cover} alt={`${p.title} ${p.what} homepage`} fill sizes="(min-width:1024px) 65vw, 105vw" className="object-cover object-top" />
                      </div>
                    </div>
                    <p className="mono absolute left-[9%] top-[5.5%] text-[0.62rem] text-white/75">{p.title}</p>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <p className="container-x mono mt-10 text-muted">{site.paymentsNote}</p>
    </section>
  );
}
