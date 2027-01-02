"use client";
import { useState } from "react";
import { Button } from "../ui/Button";
import { estimator, estimate, inr } from "@/content/estimator";
import { site } from "@/content/site";

const box = "nx-opt";
const tick = "sr-only";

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
    <section id="estimate" className="nt-block scroll-mt-10" aria-labelledby="estimate-title">
      <h2 id="estimate-title" className="nx-title" data-lines>What would my site cost?</h2>
      <div className="mt-[max(3.5rem,7vw)] grid gap-16 lg:grid-cols-12">
        <form className="space-y-10 lg:col-span-5" onSubmit={(e) => e.preventDefault()}>
          <fieldset>
            <legend className="nt-eye">Size</legend>
            <div className="flex flex-wrap gap-2">
              {estimator.pages.map((p) => (
                <label key={p.id} className={box}>
                  <input type="radio" name="pages" value={p.id} checked={pages === p.id} onChange={() => setPages(p.id)} className={tick} />
                  <span>{p.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="nt-eye">Extras</legend>
            <div className="flex flex-wrap gap-2">
              {estimator.addons.map((a) => (
                <label key={a.id} className={box}>
                  <input type="checkbox" checked={addons.includes(a.id)} onChange={() => toggle(a.id)} className={tick} />
                  <span>{a.label}{"note" in a && <span className="block text-xs opacity-60">{a.note}</span>}</span>
                </label>
              ))}
              <label className={`${box}`}>
                <input type="checkbox" checked={care} onChange={() => setCare(!care)} className={tick} />
                <span>{estimator.carePlan.label} <span className="opacity-60">· {inr(estimator.carePlan.monthly)}/month</span></span>
              </label>
            </div>
          </fieldset>
        </form>

        <div className="lg:col-span-6 lg:col-start-7" data-in>
          <p className="nt-eye">Estimated from</p>
          <p className="nx-sum" aria-live="polite">{inr(oneOff)}</p>
          {monthly > 0 && <p className="nt-m mt-4 text-muted">+ {inr(monthly)}/month care plan</p>}
          <p className="nt-desc mt-8">This is an estimate, not a quote. You get a fixed quote after a short call about your project. 50% advance, 50% at launch.</p>
          <div className="nt-btns"><Button href={wa} external variant="solid">Send this on WhatsApp ↗</Button></div>
        </div>
      </div>
    </section>
  );
}
