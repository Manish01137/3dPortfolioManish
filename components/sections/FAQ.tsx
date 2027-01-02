import { faqs } from "@/content/services";
import { JsonLd } from "@/components/seo/JsonLd";

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

/** <details> accordion: keyboard, focus and expanded state come from the browser, and it works without JavaScript. */
export const Questions = ({ items }: { items: { q: string; a: string }[] }) => (
  <div className="nx-faq">
    {items.map((f) => (
      <details key={f.q} name="faq" data-in>
        <summary className="nt-m">{f.q}<span aria-hidden>+</span></summary>
        <p className="nt-desc">{f.a}</p>
      </details>
    ))}
  </div>
);

/** Emits FAQPage JSON-LD for the page it's on. */
export function FAQ() {
  return (
    <section id="faq" className="nx-stick scroll-mt-20" aria-labelledby="faq-title">
      <JsonLd data={faqLd} />
      <div className="nx-hold"><h2 id="faq-title" className="nx-title" data-lines>Good questions</h2></div>
      <Questions items={faqs} />
    </section>
  );
}
