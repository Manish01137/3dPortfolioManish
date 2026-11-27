import { Eyebrow } from "../ui/Eyebrow";
import { faqs } from "@/content/services";
import { jsonLdScript } from "@/lib/seo";

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

/**
 * Accordion built on <details>/<summary>: keyboard (Enter/Space), focus and expanded state
 * come from the browser, and it works without JavaScript. Emits FAQPage JSON-LD for the page it's on.
 */
export function FAQ({ n }: { n?: string }) {
  return (
    <section id="faq" className="section container-x grid scroll-mt-20 gap-12 lg:grid-cols-12" aria-labelledby="faq-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(faqLd)} />
      <div className="lg:col-span-4">
        <Eyebrow n={n}>FAQ</Eyebrow>
        <h2 id="faq-title" className="t-h2 mt-6">Good questions.</h2>
      </div>
      <div className="border-t border-line lg:col-span-7 lg:col-start-6">
        {faqs.map((f) => (
          <details key={f.q} className="group border-b border-line">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-6 text-xl font-medium transition-colors hover:text-accent [&::-webkit-details-marker]:hidden">
              {f.q}
              <span aria-hidden className="mono shrink-0 text-2xl transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none">+</span>
            </summary>
            <p className="max-w-2xl pb-6 text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
