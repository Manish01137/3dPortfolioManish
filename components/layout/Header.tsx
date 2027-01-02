"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Mark } from "../night/Mark";

const NAV = [["Work", "/work"], ["About", "/about"], ["Services", "/services"], ["Contact", "/contact"]] as const;

/** Same bar as the home page. It steps aside while you scroll down and returns, on glass, when you scroll up. */
export function Header() {
  const path = usePathname();
  const [state, setState] = useState("");
  const last = useRef(0);
  useEffect(() => {
    const on = () => { const y = scrollY; setState(y < 80 ? "" : y > last.current + 2 ? "gone" : y < last.current - 2 ? "glass" : state); last.current = y; };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, [state]);
  return (
    <header className="nt-head nh" data-state={state || undefined}>
      <Link href="/" className="nt-logo" aria-label="Manish Beniwal, home" data-cursor="HOME"><Mark /><span>Manish Beniwal</span></Link>
      <nav aria-label="Main">{NAV.map(([l, h]) => <Link key={h} href={h} aria-current={path === h || path.startsWith(h + "/") ? "page" : undefined}>{l}</Link>)}</nav>
    </header>
  );
}
