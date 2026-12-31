"use client";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { JAN_2027_END, useBefore } from "@/lib/season";

/**
 * The golden ticket: one small gold ticket tucked into the About page (until Jan 31 2027).
 * Whoever spots and taps it gets a "You found it!" card with a WhatsApp button and the code GOLD27.
 */
export const TICKET = {
  code: "GOLD27",
  title: "You found the golden ticket!",
  text: "It's worth a free 2027 website check for your business. Send Manish the code on WhatsApp to claim it.",
};

export function GoldenTicket({ className = "" }: { className?: string }) {
  const on = useBefore(JAN_2027_END);
  const [open, setOpen] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  if (!on) return null;
  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi Manish, I found the golden ticket on your website! Code: ${TICKET.code}. I'd like my free 2027 website check.`)}`;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="A golden ticket. Open it"
        data-cursor="OPEN"
        className={`ny-ticket inline-grid h-11 w-16 place-items-center rounded-md ${className}`}
      >
        <svg viewBox="0 0 64 40" width="44" height="28" aria-hidden>
          <defs><linearGradient id="gt-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe29a" /><stop offset=".5" stopColor="#e8a317" /><stop offset="1" stopColor="#a86d00" /></linearGradient></defs>
          <path d="M4 4h56v10a6 6 0 0 0 0 12v10H4V26a6 6 0 0 0 0-12Z" fill="url(#gt-g)" />
          <path d="M22 6v28" stroke="#7a4f00" strokeDasharray="2 3" strokeWidth="1.2" />
          <text x="42" y="24" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5a3a00">2027</text>
        </svg>
      </button>
      <dialog
        ref={dlg}
        onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === dlg.current) setOpen(false); }}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-3xl border-0 bg-transparent p-0 text-fg backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div className="ny-check rounded-3xl p-px">
          <div className="rounded-3xl bg-elev p-7 text-center">
            <p aria-hidden className="text-5xl">🎟️</p>
            <h2 className="font-display mt-4 text-2xl font-semibold tracking-tight">{TICKET.title}</h2>
            <p className="mt-3 text-muted">{TICKET.text}</p>
            <p className="mono mt-5 inline-block rounded-full border border-dashed border-sig-ink px-4 py-2 text-lg text-sig-ink">{TICKET.code}</p>
            <div className="mt-6 flex flex-col gap-2">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full bg-sig px-6 text-sm font-semibold text-sig-fg">
                Claim on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <button onClick={() => setOpen(false)} className="min-h-11 text-sm text-muted hover:text-fg">Close</button>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
