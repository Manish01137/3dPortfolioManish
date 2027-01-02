import { markPath } from "@/lib/night/mark";
/** The MB mark, flat (header, loader, footer). */
export const Mark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 169 100" className={className} aria-hidden focusable="false"><path d={markPath} fill="currentColor" /></svg>
);
