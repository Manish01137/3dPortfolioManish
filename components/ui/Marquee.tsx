"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** `cloneOnClient`: the loop copy is only added in the browser, so the page HTML contains the content once. */
export function Marquee({ children, duration = 40, reverse, pausable, className, cloneOnClient = false }: { children: React.ReactNode; duration?: number; reverse?: boolean; pausable?: boolean; className?: string; cloneOnClient?: boolean }) {
  const [mounted, setMounted] = useState(!cloneOnClient);
  useEffect(() => { setMounted(true); }, []);
  const ref = useRef<HTMLDivElement>(null);
  // Pause while off screen so idle marquees don't cost a style pass every frame (see .marquee-wrap[data-off] in globals.css).
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-off", !e.isIntersecting), { rootMargin: "100px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("marquee-wrap overflow-hidden", className)}>
      <div className={cn("marquee-track", reverse && "rev", pausable && "pausable")} style={{ ["--dur" as string]: `${duration}s` }}>
        <div className="flex shrink-0 items-center">{children}</div>
        {mounted && <div className="flex shrink-0 items-center" aria-hidden inert>{children}</div>}
      </div>
    </div>
  );
}
