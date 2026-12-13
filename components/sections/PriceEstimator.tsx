"use client";
import { useState } from "react";
import { Eyebrow } from "../ui/Eyebrow";
import { Button } from "../ui/Button";
import { estimator, estimate, inr } from "@/content/estimator";
import { site } from "@/content/site";

const box = "flex min-h-11 cursor-pointer items-center gap-3 border border-line bg-elev px-4 py-3 transition-colors hover:border-fg has-[:checked]:border-sig-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--accent)]";
const tick = "h-4 w-4 shrink-0 accent-[var(--sig-ink)]";

/** Live "Estimated from ₹…" calculator. Prices come from content/estimator.ts. */
export function PriceEstimator() {
  const [pages, setPages] = useState<string>(estimator.pages[0].id);
  const [addons, setAddons] = useState<string[]>([]);
  const [care, setCare] = useState(false);
  const { oneOff, monthly } = estimate({ pages, addons, care });

  const toggle = (id: string) => setAddons((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  const picked = [
    estimator.pages.find((p) => p.id === pages)!.label,
    ...estimator.addons.filter((a) => addons.includes(a.id)).map((a) => a.label),
    ...(care ? [`Care plan (${inr(estimator.carePlan.monthly)}/month)`] : []),
  ];
  const message = `Hi Manish, I used the price estimator on your site.\n\nSelected: ${picked.join(", ")}\nEstimate: from ${inr(oneOff)}${monthly ? ` + ${inr(monthly)}/month` : ""}\n\nCan we talk about my project?`;
  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;

  return (
    <section id="estimate" className="section container-x scroll-mt-24" aria-labelledby="estimate-title">
      <Eyebrow>Price estimator</Eyebrow>
      <h2 id="estimate-title" className="t-h2 mt-6">What would my site cost?</h2>
      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <form className="space-y-8 lg:col-span-7" onSubmit={(e) => e.preventDefault()}>
          <fieldset>
            <legend className="mono mb-4 text-muted">Size</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {estimator.pages.map((p) => (
                <label key={p.id} className={box}>
                  <input type="radio" name="pages" value={p.id} checked={pages === p.id} onChange={() => setPages(p.id)} className={tick} />
                  <span>{p.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mono mb-4 text-muted">Extras</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {estimator.addons.map((a) => (
                <label key={a.id} className={box}>
                  <input type="checkbox" checked={addons.includes(a.id)} onChange={() => toggle(a.id)} className={tick} />
                  <span>{a.label}{"note" in a && <span className="block text-xs text-muted">{a.note}</span>}</span>
                </label>
              ))}
              <label className={`${box} sm:col-span-2`}>
                <input type="checkbox" checked={care} onChange={() => setCare(!care)} className={tick} />
                <span>{estimator.carePlan.label} <span className="text-muted">· {inr(estimator.carePlan.monthly)}/month</span></span>
              </label>
            </div>
          </fieldset>
        </form>

        <div className="flex flex-col justify-between gap-8 border border-line bg-elev p-8 lg:col-span-5">
          <div>
            <p className="mono text-muted">Estimate</p>
            <p className="font-display mt-4 text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-none tracking-tight" aria-live="polite">
              <span className="block text-base font-medium text-muted">Estimated from</span>
              {inr(oneOff)}
              {monthly > 0 && <span className="mt-2 block text-xl text-muted">+ {inr(monthly)}/month care plan</span>}
            </p>
            <p className="mt-6 text-sm text-muted">This is an estimate, not a quote. You get a fixed quote after a short call about your project. 50% advance, 50% at launch.</p>
          </div>
          <Button href={wa} external variant="solid">Send this on WhatsApp ↗</Button>
        </div>
      </div>
    </section>
  );
}
