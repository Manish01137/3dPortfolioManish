import { projects } from "@/content/projects";
import Link from "next/link";
import { FreeCheckButton } from "./FreeCheck";

/**
 * "2026 in numbers": a short look back, built only from content/projects.ts so every figure is real
 * and stays in step with the portfolio. The free-check button beside it shows only until Jan 31 2027.
 */
const YEAR = 2026;

export function YearInNumbers() {
  const done = projects.filter((p) => p.year === YEAR);
  const countries = [...new Set(done.map((p) => p.country))];
  const best = done.flatMap((p) => p.results.filter((r) => r.kind === "result").map((r) => ({ ...r, who: p.title })))[0];
  const items = [
    { value: String(done.length), label: `launches in ${YEAR}` },
    { value: String(countries.length), label: countries.join(", ") },
    best && { value: best.value, label: `${best.label}, ${best.who}` },
  ].filter(Boolean) as { value: string; label: string }[];

  return (
    <section aria-label={`${YEAR} in numbers`} className="ny-strip relative overflow-hidden border-b border-line">
      <div className="container-x flex flex-col gap-8 py-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
          <p className="mono text-sig-ink lg:w-32">{YEAR} in numbers</p>
          {items.map((it) => (
            <div key={it.label} className="min-w-0">
              <p className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-none tracking-tight">{it.value}</p>
              <p className="mono mt-2 max-w-[18rem] text-muted">{it.label}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/2027" className="mono inline-flex min-h-11 items-center underline-offset-4 hover:text-sig-ink hover:underline">Make your 2027 card →</Link>
          <FreeCheckButton />
        </div>
      </div>
    </section>
  );
}
