"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { Mark } from "../night/Mark";

const NAV = [["Work", "/work"], ["About", "/about"], ["Services", "/services"], ["Contact", "/contact"]] as const;

/** Same bar as the home page: scrolling down leaves only the availability pill; scrolling up brings the menu back. */
export function Header() {
  const path = usePathname();
  const [state, setState] = useState("");
  useEffect(() => {
    let last = scrollY;
    const on = () => { const y = scrollY; if (y < innerHeight * 0.35) setState(""); else if (y > last + 2) setState("past"); else if (y < last - 2) setState("glass"); last = y; };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header className="nt-head nh" data-state={state || undefined}>
      <Link href="/" className="nt-logo" aria-label="Manish Beniwal, home"><Mark /><span>Manish Beniwal</span></Link>
      <nav aria-label="Main">{NAV.map(([l, h]) => <Link key={h} href={h} aria-current={path === h || path.startsWith(h + "/") ? "page" : undefined}>{l}</Link>)}</nav>
      {path !== "/contact" && <Link href="/contact" className="nt-pill nt-avail" tabIndex={state === "past" ? 0 : -1}><i aria-hidden />{site.availability.split(" — ")[0]}</Link>}
    </header>
  );
}
