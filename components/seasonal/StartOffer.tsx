"use client";
import { site } from "@/content/site";
import { JAN_2027_END, useBefore } from "@/lib/season";
import { startOffer } from "@/content/services";
import { useEffect, useState } from "react";

/** Live countdown to the end of the offer, ticking each second. */
function Countdown({ end }: { end: number }) {
  const [left, setLeft] = useState(() => Math.max(0, end - Date.now()));
  useEffect(() => {
    const id = setInterval(() => setLeft(Math.max(0, end - Date.now())), 1000);
    return () => clearInterval(id);
  }, [end]);
  const s = Math.floor(left / 1000);
  const parts = [
    { v: Math.floor(s / 86400), l: "days" },
    { v: Math.floor((s % 86400) / 3600), l: "hrs" },
    { v: Math.floor((s % 3600) / 60), l: "min" },
    { v: s % 60, l: "sec" },
  ];
  return (
    <div className="mt-4 flex gap-2" role="timer" aria-label={`Offer ends in ${parts[0].v} days and ${parts[1].v} hours`}>
      {parts.map((p) => (
        <div key={p.l} className="min-w-[3.6rem] rounded-xl border border-line bg-bg px-2 py-2 text-center">
          <p className="font-display text-2xl font-semibold leading-none tabular-nums" aria-hidden>{String(p.v).padStart(2, "0")}</p>
          <p className="mono mt-1 text-[0.65rem] text-muted" aria-hidden>{p.l}</p>
        </div>
      ))}
    </div>
  );
}

/** The "Start 2027" offer above the pricing cards. Shows until Jan 31 2027 (IST), then disappears by itself. */
export function StartOffer() {
  const on = useBefore(JAN_2027_END);
  if (!on) return null;
  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Manish, I'd like to claim the Start 2027 offer from your website.")}`;
  return (
    <div className="ny-check mt-10 rounded-2xl p-px">
      <div className="flex flex-col gap-5 rounded-2xl bg-elev p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mono text-sig-ink">{startOffer.label}</p>
          <p className="font-display mt-2 text-xl font-semibold tracking-tight">{startOffer.headline}</p>
          <p className="mt-1 text-sm text-muted">{startOffer.terms}</p>
          <Countdown end={JAN_2027_END} />
        </div>
        <a href={wa} target="_blank" rel="noopener noreferrer" data-cursor="CHAT" className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full bg-sig px-5 text-sm font-semibold text-sig-fg sm:self-auto">
          Claim on WhatsApp →<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}
