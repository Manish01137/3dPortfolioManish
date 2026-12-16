"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useMenu } from "@/lib/menu";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "../ui/Button";
import { site } from "@/content/site";

export const Brand = ({ className = "" }: { className?: string }) => (
  <span className={`font-display text-lg font-semibold tracking-[-0.03em] sm:text-xl ${className}`}>
    Manish Beniwal
  </span>
);

export function Header() {
  const { open, setOpen } = useMenu();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [time, setTime] = useState("");
  const [onDark, setOnDark] = useState(false); // a dark section is behind the header
  const last = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 80);
      setHidden(y > last.current && y > 200);
      last.current = y;
      setOnDark([...document.querySelectorAll("main .theme-dark")].some((s) => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; }));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const fmt = () => setTime(new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: site.timezone }).format(new Date()).toUpperCase());
    fmt();
    const id = setInterval(fmt, 20_000);
    return () => clearInterval(id);
  }, []);

  return (
    <header
      data-theme={open || onDark ? "dark" : undefined}
      className={`fixed inset-x-0 top-0 z-[60] text-fg transition-[transform,background-color,color] duration-500 ${hidden && !open ? "-translate-y-full" : ""} ${solid && !open ? "bg-bg/75 backdrop-blur-md" : ""}`}
    >
      <div className="container-x flex h-20 items-center justify-between">
        <Link href="/" aria-label="Manish Beniwal — home" onClick={() => setOpen(false)} data-cursor="HOME"><Brand /></Link>
        <p className={`mono hidden text-muted transition-opacity duration-300 lg:block ${time ? "opacity-100" : "opacity-0"}`} aria-hidden={!time}>
          Bangalore — <span className="tabular-nums">{time || "00:00 AM"}</span> IST
        </p>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {site.calLink && <div className="hidden xl:block"><Button href={site.calLink} external magnetic={false} className="!min-h-11 !py-2">Book a 15-min call</Button></div>}
          <div className="hidden sm:block"><Button href="/contact" magnetic={false} className="!min-h-11 !py-2">Let&apos;s talk</Button></div>
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="menu-overlay"
            onClick={() => setOpen(!open)}
            className="group flex h-11 items-center gap-3 rounded-full border border-line pl-5 pr-4 transition-colors hover:border-accent"
          >
            {/* label rolls from Menu to Close; the two bars spin into a cross */}
            <span className="mono hidden h-[1.4em] overflow-hidden leading-[1.4] sm:block" aria-hidden>
              <span className={`flex flex-col transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)] motion-reduce:transition-none ${open ? "-translate-y-1/2" : ""}`}><span>Menu</span><span>Close</span></span>
            </span>
            <span className="relative block h-3 w-6" aria-hidden>
              {[0, 1].map((k) => (
                <span key={k} className={`absolute left-0 top-1/2 h-[1.5px] w-full bg-current transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)] motion-reduce:transition-none ${open ? (k ? "-rotate-[135deg]" : "rotate-[135deg] scale-x-100") : k ? "translate-y-[4px] group-hover:translate-x-1" : "-translate-y-[4px] group-hover:-translate-x-1"}`} />
              ))}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
