"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { Eyebrow } from "../ui/Eyebrow";
import { SplitHeading } from "../ui/SplitHeading";
import { approvedTestimonials, initialsOf, type Testimonial } from "@/content/testimonials";
import { getProject } from "@/content/projects";

/** Avatar image when provided, otherwise initials on the accent colour. */
export function TestimonialAvatar({ t, size = 48 }: { t: Testimonial; size?: number }) {
  return t.avatar ? (
    <Image src={t.avatar} alt="" aria-hidden width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span aria-hidden className="mono grid shrink-0 place-items-center rounded-full bg-accent text-[var(--accent-fg)]" style={{ width: size, height: size, fontSize: size * 0.3 }}>
      {initialsOf(t.name)}
    </span>
  );
}

export const byline = (t: Testimonial) => [t.role, t.company].filter(Boolean).join(", ");

function Card({ t }: { t: Testimonial }) {
  const p = getProject(t.project);
  return (
    <figure className="t-card flex h-full flex-col justify-between gap-10 border border-line bg-elev p-7 transition-colors duration-300 hover:border-accent sm:p-9">
      <div>
        <span aria-hidden className="font-display block text-6xl leading-[0.6] text-accent">“</span>
        <blockquote className="mt-4 text-lg leading-relaxed">{t.quote}</blockquote>
      </div>
      <figcaption className="flex flex-col gap-5 border-t border-line pt-6">
        <div className="flex items-center gap-4">
          <TestimonialAvatar t={t} />
          <div>
            <p className="font-medium">{t.name}</p>
            <p className="mono text-muted">{byline(t)}</p>
          </div>
        </div>
        <div className="mono flex flex-wrap gap-x-6">
          {p && <Link href={`/work/${p.slug}`} className="inline-flex min-h-11 items-center hover:text-accent sm:min-h-0">{p.title} case study →</Link>}
          {t.linkedin && <a href={t.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-muted hover:text-accent sm:min-h-0">LinkedIn ↗<span className="sr-only"> ({t.name}, opens in a new tab)</span></a>}
        </div>
      </figcaption>
    </figure>
  );
}

/** "What clients say": only approved quotes; the page renders this only when 2+ are approved. */
export function Testimonials({ n }: { n?: string }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.set(".t-card", { opacity: 0, y: 60 });
    ScrollTrigger.batch(".t-card", { start: "top 90%", once: true, onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: 0.1, ease: "expo.out" }) });
  }, { scope: root });

  if (approvedTestimonials.length < 2) return null;
  return (
    <section id="testimonials" ref={root} className="section container-x scroll-mt-20" aria-labelledby="testimonials-title">
      <Eyebrow n={n}>What clients say</Eyebrow>
      <SplitHeading as="h2" id="testimonials-title" className="t-h2 mt-6 max-w-4xl">In their own words.</SplitHeading>
      {/* phones: swipeable row with snap points; tablet/desktop: grid. No auto-play, so nothing moves on its own. */}
      <ul className="-mx-[var(--pad)] mt-14 flex snap-x snap-mandatory scroll-px-[var(--pad)] gap-4 overflow-x-auto px-[var(--pad)] pb-4 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-3">
        {approvedTestimonials.map((t) => (
          <li key={t.name} className="w-[86%] shrink-0 snap-start md:w-auto">
            <Card t={t} />
          </li>
        ))}
      </ul>
    </section>
  );
}
