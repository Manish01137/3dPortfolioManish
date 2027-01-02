"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useMenu } from "@/lib/menu";
import { site } from "@/content/site";
import { messageFor } from "./WhatsAppButton";

/**
 * Phones only (< 768px): sticky WhatsApp + Call bar. Hidden while the contact form is on screen
 * (it would duplicate it) and while the menu is open. The footer has bottom padding so nothing sits under it.
 */
export function MobileActionBar() {
  const path = usePathname();
  const { open: menuOpen } = useMenu();
  const [formInView, setFormInView] = useState(false);

  useEffect(() => {
    setFormInView(false);
    const form = document.querySelector("#contact form, #contact [role='status']");
    if (!form) return;
    const io = new IntersectionObserver(([e]) => setFormInView(e.isIntersecting), { rootMargin: "0px 0px -10% 0px" });
    io.observe(form);
    return () => io.disconnect();
  }, [path]);

  // the first screen has its own buttons, so the bar waits until the visitor scrolls
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.4);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [path]);

  const hidden = !scrolled || formInView || menuOpen;
  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(messageFor(path))}`;
  const btn = "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full text-[0.95rem] font-medium";

  return (
    <div
      aria-hidden={hidden}
      className={`fixed inset-x-0 bottom-0 z-[80] bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/85 to-transparent px-4 pt-8 transition-transform duration-300 motion-reduce:transition-none md:hidden ${hidden ? "pointer-events-none translate-y-full" : ""}`}
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <nav aria-label="Quick contact" className="flex gap-3">
        <a href={wa} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : 0} className={`${btn} nt-pill !text-[12px] text-white`}>
          <svg viewBox="0 0 32 32" width="18" height="18" aria-hidden fill="currentColor"><path d="M16.04 3C9.05 3 3.38 8.66 3.38 15.65c0 2.23.58 4.4 1.69 6.32L3.27 28.6l6.81-1.78a12.6 12.6 0 0 0 5.96 1.51h.01c6.98 0 12.66-5.67 12.66-12.66A12.6 12.6 0 0 0 16.04 3Zm5.77 16.29c-.32-.16-1.87-.92-2.16-1.03-.29-.1-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.18.21-.37.24-.68.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.88-1.76-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.37.47-.55.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.63 0 1.55 1.13 3.05 1.29 3.26.16.21 2.22 3.4 5.38 4.76.75.32 1.34.52 1.8.66.76.24 1.44.2 1.98.12.6-.09 1.87-.76 2.13-1.5.26-.73.26-1.36.18-1.5-.08-.13-.29-.21-.6-.37Z" /></svg>
          WhatsApp<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href={`tel:${site.phone.replace(/\s/g, "")}`} tabIndex={hidden ? -1 : 0} className={`${btn} nt-pill !text-[12px] text-white`}>
          <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z" /></svg>
          Call
        </a>
      </nav>
    </div>
  );
}
