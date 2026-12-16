"use client";
import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion, SCRUB } from "@/lib/gsap";
import { Button } from "../ui/Button";
import { BrowserShot } from "../ui/BrowserShot";
import { Marquee } from "../ui/Marquee";
import { site } from "@/content/site";
import { getProject } from "@/content/projects";

// Real screenshots, fanned out around the middle one (rot in degrees, y = drop in % of the card's height)
const fan = [
  { slug: "veloura-jewels", rot: -9, y: 30, z: 1, cls: "hidden md:block" },
  { slug: "mershiltech", rot: -4.5, y: 10, z: 2, cls: "" },
  { slug: "joinetra", rot: 0, y: 0, z: 3, cls: "" },
  { slug: "go-everywhere-trips", rot: 4.5, y: 10, z: 2, cls: "" },
  { slug: "indicolas", rot: 9, y: 30, z: 1, cls: "hidden md:block" },
].map((f) => ({ ...f, p: getProject(f.slug)! }));

/** Dark closing call to action: one clear message and two buttons above a fan of real project screenshots. */
export function CTA() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.from(".cta-line", { yPercent: 115, duration: 1.2, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    gsap.from(".cta-in", { y: 30, opacity: 0, duration: 1, stagger: 0.1, delay: 0.25, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    // the fan opens from a closed deck as it scrolls in
    gsap.utils.toArray<HTMLElement>(".fan-card").forEach((c, i) => {
      const off = i - (fan.length - 1) / 2;
      gsap.fromTo(c, { xPercent: off * -62, yPercent: 45, rotation: 0 }, { xPercent: 0, yPercent: fan[i].y, rotation: fan[i].rot, ease: "none", scrollTrigger: { trigger: ".fan", start: "top 100%", end: "top 45%", scrub: SCRUB() } });
    });
  }, { scope: root });

  return (
    <section ref={root} aria-label="Start a project" className="theme-dark relative overflow-hidden pt-[var(--section)]">
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[75%] bg-[radial-gradient(60%_75%_at_50%_100%,rgba(232,163,23,.34),rgba(232,163,23,.08)_55%,transparent_78%)]" />
      <div className="container-x relative text-center">
        <p className="mono text-muted"><span aria-hidden>[ </span>Next step<span aria-hidden> ]</span></p>
        <h2 className="mt-6 font-display text-[clamp(2.8rem,8vw,8.5rem)] font-medium leading-[0.95] tracking-[-0.055em]">
          <span className="-mb-[0.18em] block overflow-hidden pb-[0.18em]"><span className="cta-line block">Let&apos;s talk about</span></span>{" "}
          <span className="-mb-[0.18em] block overflow-hidden pb-[0.18em]"><span className="cta-line block">your <em className="font-normal text-sig-ink">project</em></span></span>
        </h2>
        <p className="cta-in mx-auto mt-8 max-w-lg text-lg text-muted">Tell me what you need. You get a reply within 24 hours and a fixed quote before any work starts.</p>
        <div className="cta-in mt-9 flex flex-wrap justify-center gap-3">
          <Button href="/contact" variant="solid">Start a project ↗</Button>
          <Button href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Manish, I saw your portfolio and I'd like to talk about a project.")}`} external>WhatsApp me</Button>
        </div>
      </div>

      <div className="fan relative mx-auto mt-16 flex h-[clamp(170px,25vw,400px)] justify-center lg:mt-20">
        {fan.map(({ p, rot, y, z, cls }) => (
          <div key={p.slug} className={`fan-card relative -mx-[5vw] w-[46vw] shrink-0 md:-mx-[2.4vw] md:w-[26vw] ${cls}`} style={{ zIndex: z, transform: `translateY(${y}%) rotate(${rot}deg)` }}>
            <Link href={`/work/${p.slug}`} data-cursor="OPEN" aria-label={`${p.title} case study`} className="block transition-transform duration-500 ease-out motion-safe:hover:-translate-y-5">
              <BrowserShot src={p.cover} alt="" sizes="(min-width:768px) 28vw, 48vw" className="ring-1 ring-white/15" />
            </Link>
          </div>
        ))}
      </div>

      <div className="relative z-10 border-y border-line bg-bg py-6">
        <Marquee duration={45} className="mono text-sm text-muted sm:text-base">
          {site.serviceMarquee.map((s) => (
            <span key={s} className="flex items-center"><span className="mx-6">{s}</span><span className="text-sig" aria-hidden>✦</span></span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
