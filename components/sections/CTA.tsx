"use client";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { Button } from "../ui/Button";
import { site } from "@/content/site";

/** One clear message and two buttons. The footer's night scene rises right after it. */
export function CTA() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.from(".cta-line", { yPercent: 115, duration: 1.2, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    gsap.from(".cta-in", { y: 30, opacity: 0, duration: 1, stagger: 0.1, delay: 0.25, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
  }, { scope: root });
  return (
    <section ref={root} aria-label="Start a project" className="section container-x">
      <h2 className="font-display text-[clamp(2.8rem,9vw,9.5rem)] font-normal leading-[0.95] tracking-[-0.055em]">
        {["Let’s talk about", "your project"].map((l) => <span key={l} className="-mb-[0.18em] block overflow-hidden pb-[0.18em]"><span className="cta-line block">{l} </span></span>)}
      </h2>
      <div className="mt-12 grid gap-8 md:grid-cols-12">
        <p className="cta-in text-[clamp(1.25rem,2vw,1.75rem)] font-medium leading-tight tracking-[-0.04em] md:col-span-6 md:col-start-6">Tell me what you need. You get a reply within 24 hours and a fixed quote before any work starts.</p>
        <div className="cta-in flex flex-wrap gap-3 md:col-span-6 md:col-start-6">
          <Button href="/contact" variant="solid">Start a project</Button>
          <Button href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Manish, I saw your portfolio and I'd like to talk about a project.")}`} external>WhatsApp me</Button>
        </div>
      </div>
    </section>
  );
}
