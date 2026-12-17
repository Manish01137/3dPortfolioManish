"use client";
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { whenReady } from "@/lib/ready";
import { cn } from "@/lib/utils";

/**
 * Studio portrait: the frame opens upward while the photo settles back, then it drifts slightly while scrolling.
 * `priority` = above the fold (plays after the preloader); otherwise it plays when scrolled to.
 */
export function Portrait({ className, priority, sizes = "(min-width:1024px) 40vw, 92vw" }: { className?: string; priority?: boolean; sizes?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP((_ctx, contextSafe) => {
    if (prefersReducedMotion()) return;
    const el = ref.current!;
    const tl = gsap.timeline({ paused: true })
      .fromTo(el.querySelector(".pt-frame"), { clipPath: "inset(100% 0% 0% 0% round 20px)" }, { clipPath: "inset(0% 0% 0% 0% round 20px)", duration: 1.4, ease: "expo.inOut" }, 0)
      .fromTo(el.querySelector(".pt-photo"), { scale: 1.3 }, { scale: 1, duration: 1.9, ease: "expo.out" }, 0.25)
      .fromTo(el.querySelector(".pt-chip"), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, 1.15);
    // the photo is 6% taller than its frame, which gives it room to drift
    gsap.fromTo(el.querySelector(".pt-drift"), { yPercent: -5.5 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    if (priority) return whenReady(contextSafe!(() => { tl.play(); }));
    gsap.timeline({ scrollTrigger: { trigger: el, start: "top 80%", once: true, onEnter: () => tl.play() } });
  }, { scope: ref });
  return (
    <div ref={ref} className={cn("relative aspect-[4/5]", className)}>
      <div className="pt-frame absolute inset-0 overflow-hidden rounded-[1.25rem] bg-[#6d7984]">
        <div className="pt-drift absolute inset-x-0 top-0 h-[106%]">
          <div className="pt-photo absolute inset-0 origin-[50%_40%]">
            <Image src="/me-portrait.webp" alt="Portrait of Manish Beniwal, web developer in Bengaluru" fill priority={priority} sizes={sizes} className="object-cover object-bottom" />
          </div>
        </div>
      </div>
      <p className="pt-chip mono absolute bottom-5 left-5 flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-[#121212]">
        <span aria-hidden className="h-2 w-2 rounded-full bg-sig" />Bangalore, IN
      </p>
    </div>
  );
}
