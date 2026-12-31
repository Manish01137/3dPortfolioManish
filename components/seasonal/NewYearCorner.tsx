"use client";
import Link from "next/link";
import { JAN_2027_END, NY_WEEK_END, useBefore } from "@/lib/season";

/** Home page band right under the hero that sends people to /2027. Shows until Jan 31; lantern and scratch links only in New Year week. */
export function NewYearCorner() {
  const month = useBefore(JAN_2027_END);
  const week = useBefore(NY_WEEK_END);
  if (!month) return null;
  const items = [
    { href: "/2027#card", label: "Make your free 2027 card", icon: "✦", show: true },
    { href: "/2027#scratch", label: "Scratch and win", icon: "🎁", show: week },
    { href: "/2027#lantern", label: "Release a wish lantern", icon: "🏮", show: week },
  ].filter((i) => i.show);
  return (
    <section aria-label="New Year corner" className="ny-strip border-b border-line">
      <div className="container-x flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-display text-lg font-semibold tracking-tight">Happy <span className="ny-gold-text">2027</span>! Try something fun:</p>
        <div className="flex flex-wrap gap-2">
          {items.map((i, k) => (
            <Link key={i.href} href={i.href} className={k === 0 ? "ny-check inline-flex rounded-full p-px" : "inline-flex rounded-full border border-line hover:border-accent"}>
              <span className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold ${k === 0 ? "bg-fg text-bg" : ""}`}>
                <span aria-hidden>{i.icon}</span>{i.label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
