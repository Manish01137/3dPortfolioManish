import { markPath } from "@/lib/night/mark";
/** The MB mark as flat line art (header, loader). */
export const Mark = ({ className }: { className?: string }) => (
  <svg viewBox="-0.25 -0.25 3.3 2.5" className={className} aria-hidden focusable="false">
    <path d={markPath} fill="none" stroke="currentColor" strokeWidth=".4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
