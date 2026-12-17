"use client";
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { whenReady } from "@/lib/ready";
import { cn } from "@/lib/utils";

/**
 * Cut-out portrait standing in a marigold frame, head rising just above its top edge.
 * The frame opens, he rises into it, then he drifts slightly against the frame while scrolling.
 * `priority` = above the fold (plays after the preloader); otherwise it plays when scrolled to.
 */
export function Portrait({ className, priority, sizes = "(min-width:1024px) 46vw, 110vw" }: { className?: string; priority?: boolean; sizes?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP((_ctx, contextSafe) => {
    if (prefersReducedMotion()) return;
    const el = ref.current!;
    const frame = el.querySelector(".pt-frame"), rise = el.querySelector(".pt-rise"), drift = el.querySelector(".pt-drift"), chip = el.querySelector(".pt-chip");
    const tl = gsap.timeline({ paused: true })
      .fromTo(frame, { clipPath: "inset(100% 0% 0% 0% round 20px)" }, { clipPath: "inset(0% 0% 0% 0% round 20px)", duration: 1.2, ease: "expo.inOut" }, 0)
      .fromTo(rise, { yPercent: 105 }, { yPercent: 0, duration: 1.4, ease: "expo.out" }, 0.55)
      .fromTo(chip, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }, 1.25);
    gsap.fromTo(drift, { yPercent: 5 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: true } });
    if (priority) return whenReady(contextSafe!(() => { tl.play(); }));
    gsap.timeline({ scrollTrigger: { trigger: el, start: "top 80%", once: true, onEnter: () => tl.play() } });
  }, { scope: ref });
  return (
    <div ref={ref} className={cn("relative aspect-[4/5]", className)}>
      <div aria-hidden className="pt-frame absolute inset-x-0 bottom-0 top-[21%] rounded-[1.25rem] bg-[radial-gradient(90%_75%_at_50%_30%,#f8cf78,#e8a317_62%,#cf8608)]" />
      {/* open at the top (he rises past the frame), clipped to the frame's rounded corners below */}
      <div className="absolute inset-0 [clip-path:inset(-10%_0_0_0_round_0_0_1.25rem_1.25rem)]">
        <div className="pt-drift absolute inset-x-0 bottom-0 h-[86%]">
          <div className="pt-rise absolute inset-0">
            <Image src="/me-cutout.webp" alt="Portrait of Manish Beniwal, web developer in Bengaluru" fill priority={priority} sizes={sizes} className="object-cover object-bottom" />
          </div>
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/35 to-transparent" />
      </div>
      <p className="pt-chip mono absolute bottom-5 left-5 flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-[#121212]">
        <span aria-hidden className="h-2 w-2 rounded-full bg-sig" />Bangalore, IN
      </p>
    </div>
  );
}
