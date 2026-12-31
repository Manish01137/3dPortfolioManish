import { PageIntro } from "@/components/work/PageIntro";
import { StartOffer } from "@/components/seasonal/StartOffer";
import { ServicesList } from "@/components/sections/ServicesList";
import { Process } from "@/components/sections/Process";
import { CTA } from "@/components/sections/CTA";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Button } from "@/components/ui/Button";
import { services, packages, packagesNote, carePlan, pricingFaqs } from "@/content/services";
import { FAQ } from "@/components/sections/FAQ";
import { PriceEstimator } from "@/components/sections/PriceEstimator";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

// Same service data the page renders, as an OfferCatalog offered by the site-wide ProfessionalService.
const servicesLd = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "Website development services",
  url: `${site.siteUrl}/services`,
  itemListElement: services.map((s, i) => ({
    "@type": "Offer",
    position: i + 1,
    description: s.from,
    itemOffered: {
      "@type": "Service",
      name: s.title,
      description: s.description,
      serviceType: s.title,
      areaServed: { "@type": "Country", name: "India" },
      provider: { "@id": `${site.siteUrl}/#business` },
    },
  })),
};

export const metadata = pageMeta({ title: "Website Development Services & Pricing | Manish Beniwal", description: "Website development services from a Bengaluru web developer: custom sites, Shopify stores, WordPress and web apps, with clear prices and a fixed quote.", path: "/services", absoluteTitle: true });

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={servicesLd} />
      <PageIntro eyebrow="Website development services" labelInHeading title={<>Built to{" "}<br />grow.</>} lead={site.positioning} />
      <ServicesList withHeading={false} />
      <section className="section container-x" aria-label="Pricing">
        <Eyebrow>Pricing</Eyebrow>
        <h2 className="t-h2 mt-6">Clear starting points.</h2>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.n} className="flex flex-col justify-between gap-10 border border-line bg-elev p-8 transition-colors hover:border-accent">
              <div>
                <p className="mono text-muted">[{s.n}]</p>
                <h3 className="font-display mt-4 text-2xl font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-3 text-sm text-muted">{s.description}</p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-accent">{s.from}</p>
                <div className="mt-6"><Button href="/contact" magnetic={false}>Get a quote</Button></div>
              </div>
            </li>
          ))}
        </ul>
        <p className="mono mt-6 text-muted">{site.paymentsNote}</p>
      </section>
      <section id="pricing" className="section container-x scroll-mt-20 pt-0" aria-labelledby="packages-title">
        <Eyebrow>Packages</Eyebrow>
        <h2 id="packages-title" className="t-h2 mt-6">Pick a starting point.</h2>
        <StartOffer />
        <ul className="mt-12 grid gap-4 lg:grid-cols-3">
          {packages.map((p) => {
            const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi Manish, I'm interested in the ${p.name} package (${p.price}) from your website.`)}`;
            return (
              <li
                key={p.name}
                className={`relative flex flex-col justify-between gap-10 border bg-elev p-8 transition-colors hover:border-accent ${p.popular ? "border-accent" : "border-line"}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-2xl font-semibold tracking-tight">{p.name}</h3>
                    {p.popular && <span className="mono rounded-full bg-sig px-3 py-1 text-xs text-sig-fg">Most popular</span>}
                  </div>
                  <p className="font-display mt-3 text-3xl font-semibold text-accent">{p.price}</p>
                  <p className="mt-2 text-sm text-muted">{p.forWho}</p>
                  <ul className="mt-6 space-y-2 border-t border-line pt-6 text-sm">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3"><span aria-hidden className="text-accent">✓</span><span>{f}</span></li>
                    ))}
                  </ul>
                </div>
                <div>
                  <Button href={wa} external magnetic={false} variant={p.popular ? "solid" : "outline"} aria-label={`Get started with the ${p.name} package on WhatsApp (opens in a new tab)`}>
                    Get started ↗
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-sm">{carePlan}</p>
        <p className="mono mt-2 text-muted">{packagesNote}</p>
        <div className="mt-12 max-w-3xl border-t border-line">
          {pricingFaqs.map((f) => (
            <details key={f.q} className="group border-b border-line">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium transition-colors hover:text-sig-ink [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="mono shrink-0 text-2xl transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none">+</span>
              </summary>
              <p className="max-w-2xl pb-5 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <PriceEstimator />
      <Process />
      <FAQ />
      <CTA />
    </>
  );
}
