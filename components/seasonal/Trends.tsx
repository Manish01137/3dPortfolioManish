import { Eyebrow } from "../ui/Eyebrow";

/** "5 website trends for 2027": swipeable cards (native scroll-snap), plain HTML so search engines read them. */
const TRENDS = [
  { t: "Phone first, always", d: "Most small-business visitors arrive on a phone. Big tap targets, short pages and fast loading matter more than a fancy desktop layout." },
  { t: "WhatsApp as the front desk", d: "A one-tap WhatsApp button with a ready message turns curious visitors into conversations far more often than a contact form." },
  { t: "AI answers on your site", d: "Small AI assistants now answer common questions about prices, timings and services at any hour, then hand warm leads to you." },
  { t: "Local search wins", d: "A complete Google Business Profile, local pages like 'dentist in Indiranagar' and real reviews bring nearby customers who are ready to buy." },
  { t: "Show, don't tell", d: "Short videos, before-and-after photos and real numbers build trust faster than long paragraphs about quality." },
];

export function Trends() {
  return (
    <section aria-labelledby="trends-title" className="border-t border-line">
      <div className="container-x py-20">
        <Eyebrow>Look ahead</Eyebrow>
        <h2 id="trends-title" className="t-h2 mt-6 max-w-3xl">5 website trends for 2027</h2>
        <ol className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]">
          {TRENDS.map((x, i) => (
            <li key={x.t} className="flex w-[min(20rem,82vw)] shrink-0 snap-start flex-col rounded-2xl border border-line bg-elev p-6">
              <p className="font-display text-5xl font-semibold text-sig-ink">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="font-display mt-6 text-xl font-semibold tracking-tight">{x.t}</h3>
              <p className="mt-2 text-muted">{x.d}</p>
            </li>
          ))}
        </ol>
        <p className="mono mt-2 text-muted">Swipe for more →</p>
      </div>
    </section>
  );
}
