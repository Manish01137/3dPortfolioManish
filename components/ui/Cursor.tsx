"use client";
import { useEffect, useRef } from "react";
import { gsap, isFinePointer } from "@/lib/gsap";

/** The home page's white dot. It shrinks over links and opens to a "+" over cases (data-dot or data-cursor). */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isFinePointer()) return;
    const el = dot.current!;
    document.body.classList.add("has-cursor");
    const x = gsap.quickTo(el, "x", { duration: 0.16, ease: "power3" }), y = gsap.quickTo(el, "y", { duration: 0.16, ease: "power3" });
    const move = (e: PointerEvent) => {
      x(e.clientX); y(e.clientY);
      const t = e.target as HTMLElement, field = t.closest("input:not([type=radio]):not([type=checkbox]):not([type=range]),textarea,select");
      el.dataset.on = field ? "" : "1"; // text fields keep the normal caret
      const host = t.closest<HTMLElement>("[data-dot],[data-cursor],a,button,label,summary"), c = host?.dataset.cursor;
      const label = host?.dataset.dot ?? (c === "COPY" ? "copy" : c && /VIEW|OPEN|NEXT/.test(c) ? "+" : "");
      if (el.dataset.label !== label) { el.dataset.label = label; el.firstElementChild!.textContent = label; }
      el.dataset.small = host && !label ? "1" : "";
    };
    const out = () => { el.dataset.on = ""; };
    window.addEventListener("pointermove", move); document.documentElement.addEventListener("mouseleave", out);
    return () => { document.body.classList.remove("has-cursor"); window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("mouseleave", out); };
  }, []);
  return <div ref={dot} className="nt-dot" style={{ zIndex: 400 }} aria-hidden><b /></div>;
}
