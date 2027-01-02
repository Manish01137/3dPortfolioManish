"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, isFinePointer, prefersReducedMotion } from "@/lib/gsap";
import { disciplines, projects, type Discipline } from "@/content/projects";
import { Case, slotFor } from "../night/Case";

export function WorkExplorer() {
  const [f, setF] = useState<"all" | Discipline>("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [hover, setHover] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const peek = useRef<HTMLDivElement>(null);
  const matches = (k: "all" | Discipline) => projects.filter((p) => k === "all" || p.disciplines.includes(k));
  const list = matches(f);
  // A filter only shows when at least one project is tagged with it, so none ever leads to an empty page.
  const filters = [{ key: "all" as const, label: "All" }, ...disciplines.filter((d) => matches(d.key).length > 0)];

  useEffect(() => { window.dispatchEvent(new Event("night:scan")); ScrollTrigger.refresh(); }, [f, view]); // new images for the cloth canvas

  useGSAP(() => {
    if (prefersReducedMotion() || view === "grid") return; // the cloth brings the grid in by itself
    gsap.from(".nx-index li", { y: 60, autoAlpha: 0, duration: 1.1, stagger: 0.05, ease: "power3.out" });
  }, { dependencies: [f, view], scope: root, revertOnUpdate: true });

  useGSAP(() => {
    if (!isFinePointer()) return;
    const x = gsap.quickTo(peek.current, "x", { duration: 0.7, ease: "power3" }), y = gsap.quickTo(peek.current, "y", { duration: 0.7, ease: "power3" });
    const m = (e: MouseEvent) => { x(e.clientX); y(e.clientY); };
    window.addEventListener("mousemove", m);
    return () => window.removeEventListener("mousemove", m);
  }, { scope: root });

  return (
    <div ref={root} className="nx-work">
      <div className="nx-bar" data-in>
        <div role="group" aria-label="Filter projects">
          {filters.map((x) => <button type="button" key={x.key} className={`nt-pill ${f === x.key ? "nt-solid" : ""}`} aria-pressed={f === x.key} onClick={() => setF(x.key)}>{x.label} <sup>{matches(x.key).length}</sup></button>)}
        </div>
        <div role="group" aria-label="View">
          {(["grid", "list"] as const).map((v) => <button type="button" key={v} className={`nt-pill ${view === v ? "nt-solid" : ""}`} aria-pressed={view === v} onClick={() => setView(v)}>{v === "grid" ? "Images" : "Index"}</button>)}
        </div>
        <p className="sr-only" aria-live="polite">{`Showing ${list.length} project${list.length === 1 ? "" : "s"}`}</p>
      </div>
      {view === "grid"
        ? <div className="nt-grid">{list.map((p, i) => <Case key={p.slug} p={p} slot={slotFor(i)} as="h2" />)}</div>
        : (
          <ul className="nx-index" data-hover={hover ? "1" : undefined}>
            {list.map((p) => (
              <li key={p.slug} onMouseEnter={() => setHover(p.slug)} onMouseLeave={() => setHover(null)}>
                <Link href={`/work/${p.slug}`} data-dot="+"><span>{p.title}</span><small>{p.category}, {p.year}</small></Link>
              </li>
            ))}
          </ul>
        )}
      <div ref={peek} className="nt-peek" aria-hidden>{view === "list" && list.map((p) => <img key={p.slug} src={p.scene} alt="" loading="lazy" data-on={hover === p.slug ? "1" : ""} />)}</div>
    </div>
  );
}
