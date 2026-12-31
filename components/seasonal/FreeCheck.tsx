"use client";
import { site } from "@/content/site";
import { JAN_2027_END, useBefore } from "@/lib/season";

const msg = "Hi Manish, I'd like the free 2027 website check. My website is: ";

/** "Book a free 2027 website check": opens WhatsApp with the message ready. Shows until Jan 31 2027 (IST). */
export function FreeCheckButton({ className = "" }: { className?: string }) {
  const on = useBefore(JAN_2027_END);
  if (!on) return null;
  return (
    <a
      href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="CHAT"
      className={`ny-check group inline-flex min-h-12 shrink-0 items-center gap-3 self-start rounded-full p-px lg:self-auto ${className}`}
    >
      <span className="inline-flex min-h-12 items-center gap-3 rounded-full bg-fg px-6 text-sm font-semibold text-bg">
        <span aria-hidden className="ny-gold-text">✦</span>
        Book a free 2027 website check
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">→</span>
        <span className="sr-only"> (opens WhatsApp in a new tab)</span>
      </span>
    </a>
  );
}
