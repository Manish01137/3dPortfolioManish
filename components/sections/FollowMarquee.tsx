"use client";
import { useEffect, useState } from "react";
import { Marquee } from "../ui/Marquee";
import { site } from "@/content/site";

const Row = () => (
  <>
    <span className="mx-[0.25em]">Follow me</span>
    <span className="text-accent" aria-hidden>/</span>
    {site.socials.map((s) => (
      <span key={s.label} className="flex items-center">
        <a href={s.href} target="_blank" rel="noopener noreferrer" data-cursor="OPEN" className="mx-[0.25em] transition-colors hover:text-sig-ink">{s.label}</a>
        <span className="text-accent" aria-hidden>/</span>
      </span>
    ))}
  </>
);

// The social links are in the page HTML once. The extra copies the marquee needs to loop seamlessly
// (and the mirrored second row) are decorative and only added in the browser.
export function FollowMarquee() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  const cls = "t-mono-xl text-[clamp(3rem,9vw,8.5rem)] leading-[1]";
  return (
    <section aria-label="Follow me" className="space-y-1 overflow-hidden border-y border-line py-8">
      <Marquee duration={30} pausable cloneOnClient className={cls}><Row />{mounted && <span className="flex items-center" aria-hidden inert><Row /></span>}</Marquee>
      {/* height is reserved up front (one line: .t-mono-xl's 0.85 line-height), so adding the row causes no layout shift */}
      <div aria-hidden inert className={`${cls} min-h-[0.85em]`}>{mounted && <Marquee duration={30} reverse pausable className={`${cls} text-muted`}><Row /><Row /></Marquee>}</div>
    </section>
  );
}
