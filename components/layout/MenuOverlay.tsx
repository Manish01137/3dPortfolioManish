"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useMenu } from "@/lib/menu";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { site } from "@/content/site";
import { Scramble } from "../ui/Scramble";
import { projects } from "@/content/projects";
import { pad } from "@/lib/utils";

const thumbs = ["joinetra", "veloura-jewels", "mershiltech", "zevolution", "indicolas"].map((s) => projects.find((p) => p.slug === s)!);

export function MenuOverlay() {
  const { open, setOpen } = useMenu();
  const path = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const first = useRef(true);

  // close on route change
  useEffect(() => { setOpen(false); }, [path, setOpen]);

  // One timeline, played to open and reversed to close, so it can be interrupted at any point.
  // A marigold circle grows out of the menu button, the dark panel follows it, then the letters rise.
  const tl = useRef<gsap.core.Timeline | null>(null);
  useGSAP(() => {
    const el = root.current!;
    tl.current = gsap.timeline({ paused: true, onReverseComplete: () => { el.style.visibility = "hidden"; } })
      .fromTo(".menu-wipe", { "--r": "0%" }, { "--r": "150%", duration: 1.05, ease: "power3.inOut" }, 0)
      .fromTo(".menu-panel", { "--r": "0%" }, { "--r": "150%", duration: 1.05, ease: "power3.inOut" }, 0.13)
      .fromTo(".menu-char", { yPercent: 115, rotation: 7 }, { yPercent: 0, rotation: 0, duration: 0.85, ease: "power4.out", stagger: { amount: 0.32 } }, 0.6)
      .fromTo(".menu-no", { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.05 }, 0.8)
      .fromTo(".menu-preview", { clipPath: "inset(100% 0% 0% 0% round 20px)", y: 40 }, { clipPath: "inset(0% 0% 0% 0% round 20px)", y: 0, duration: 0.9, ease: "power4.out" }, 0.75)
      .fromTo(".menu-foot", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0.95);
  }, { scope: root });

  useEffect(() => {
    const el = root.current!, t = tl.current!, reduce = prefersReducedMotion();
    if (open) {
      const b = document.querySelector("[aria-controls='menu-overlay']")!.getBoundingClientRect();
      el.style.setProperty("--cx", `${b.left + b.width / 2}px`);
      el.style.setProperty("--cy", `${b.top + b.height / 2}px`);
      el.style.visibility = "visible";
      window.__lenis?.stop();
      document.body.style.overflow = "hidden";
      if (reduce) t.progress(1); else t.timeScale(1).play();
      el.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    } else if (!first.current) {
      window.__lenis?.start();
      document.body.style.overflow = "";
      setHover(null);
      if (reduce) { t.progress(0); el.style.visibility = "hidden"; } else t.timeScale(1.7).reverse();
    }
    first.current = false;
  }, [open]);

  // Esc + focus trap
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); (document.querySelector("[aria-controls='menu-overlay']") as HTMLElement)?.focus(); }
      if (e.key !== "Tab") return;
      const f = [...(root.current?.querySelectorAll<HTMLElement>("a[href], button")) ?? [], document.querySelector<HTMLElement>("[aria-controls='menu-overlay']")!].filter(Boolean);
      const idx = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && idx <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && idx === f.length - 1) { e.preventDefault(); f[0].focus(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, setOpen]);

  const circle = { clipPath: "circle(var(--r, 0%) at var(--cx, 90%) var(--cy, 40px))" };
  const shot = hover === null ? 0 : hover % thumbs.length;
  return (
    <div
      id="menu-overlay"
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
      data-theme="dark"
      style={{ visibility: "hidden" }}
      className="fixed inset-0 z-50 text-fg"
    >
      <div aria-hidden className="menu-wipe absolute inset-0 bg-sig" style={circle} />
      <div className="menu-panel absolute inset-0 overflow-y-auto bg-bg" style={circle}>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_100%_0%,rgba(232,163,23,.16),transparent_70%)]" />
      <div className="container-x relative flex min-h-full flex-col justify-between gap-8 pb-8 pt-24">
        <nav aria-label="Primary" className="my-auto">
          <ul className="group/nav" onMouseLeave={() => setHover(null)}>
            {site.nav.map((l, i) => (
              <li key={l.href} onMouseEnter={() => setHover(i)}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-label={l.label}
                  aria-current={path === l.href ? "page" : undefined}
                  className="group flex w-fit items-baseline gap-4 font-display text-[clamp(2.6rem,min(12vw,11.5svh),7.5rem)] font-medium leading-[1.02] tracking-[-0.05em] transition-[color,opacity] duration-300 hover:text-sig-ink group-has-[a:hover]/nav:[&:not(:hover)]:opacity-35 sm:gap-6"
                >
                  <span aria-hidden className="menu-no mono w-8 text-xs tracking-normal text-muted sm:text-sm">{pad(i + 1)}</span>
                  <span aria-hidden className="-mb-[0.14em] flex overflow-hidden pb-[0.14em] transition-transform duration-500 ease-out motion-safe:group-hover:translate-x-4">
                    {[...l.label].map((c, k) => <span key={k} className="menu-char inline-block origin-bottom-left">{c}</span>)}
                  </span>
                  {path === l.href && <span className="h-2.5 w-2.5 self-center rounded-full bg-sig" aria-hidden />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div aria-hidden className="menu-preview pointer-events-none absolute right-[var(--pad)] top-[46%] hidden aspect-[16/10] w-[34vw] max-w-xl -translate-y-1/2 overflow-hidden rounded-[1.25rem] lg:block">
          {thumbs.map((p, i) => (
            <Image key={p.slug} src={p.cover} alt="" fill sizes="34vw" className={`object-cover object-top transition-[opacity,transform] duration-700 ease-out ${shot === i ? "scale-100 opacity-100" : "scale-110 opacity-0"}`} />
          ))}
        </div>
        <div className="menu-foot grid gap-6 border-t border-line pt-6 sm:grid-cols-3">
          <div>
            <p className="mono text-muted">Say hello</p>
            <a href={`mailto:${site.email}`} className="hover:text-sig-ink">{site.email}</a><br />
            <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="hover:text-sig-ink">{site.phone}</a>
          </div>
          <div>
            <p className="mono text-muted">Social</p>
            <p className="flex flex-wrap gap-x-4">
              {site.socials.map((s) => <a key={s.label} href={s.href} className="mono hover:text-sig-ink" target="_blank" rel="noopener noreferrer"><Scramble text={`${s.label} ↗`} /></a>)}
            </p>
          </div>
          <p className="max-w-xs text-muted sm:text-right sm:ml-auto">{site.menuTagline}</p>
        </div>
      </div>
      </div>
    </div>
  );
}
