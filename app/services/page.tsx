import { PageIntro } from "@/components/work/PageIntro";
import { StartOffer } from "@/components/seasonal/StartOffer";
import { ServicesList } from "@/components/sections/ServicesList";
import { Process } from "@/components/sections/Process";
import { CTA } from "@/components/sections/CTA";
import { Button } from "@/components/ui/Button";
import { services, packages, packagesNote, carePlan, pricingFaqs } from "@/content/services";
import { Expand } from "@/components/night/Expand";
import { FAQ, Questions } from "@/components/sections/FAQ";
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
      <ServicesList />
      <div className="nx-marq" aria-hidden><p>Websites, Stores, AI tools, Growth, Websites, Stores, AI tools, Growth,</p><p>Design, Build, Launch, Support, Design, Build, Launch, Support,</p></div>
      <section id="pricing" className="nx-night nx-plans scroll-mt-10" data-night="0" data-dim="0.62" aria-labelledby="packages-title">
        <h2 id="packages-title" className="nx-title" data-lines>Pick a starting point</h2>
        <StartOffer />
        <ul className="mt-12 grid gap-4 lg:grid-cols-3">
          {packages.map((p) => {
            const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi Manish, I'm interested in the ${p.name} package (${p.price}) from your website.`)}`;
            return (
              <li
                key={p.name}
                data-rise
                data-tilt
                className={`relative flex flex-col justify-between gap-10 glass p-8 sm:p-10 ${p.popular ? "glass-hot" : ""}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="nt-m">{p.name}</h3>
                    {p.popular && <span className="mono rounded-full bg-sig px-3 py-1 text-xs text-sig-fg">Most popular</span>}
                  </div>
                  <p className="nx-price">{p.price}</p>
                  <p className="nt-desc mt-4">{p.forWho}</p>
                  <ul className="mt-8 space-y-2.5 leading-snug">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-3"><i aria-hidden className="mt-[.5em] h-1 w-1 shrink-0 rounded-full bg-accent" /><span>{f}</span></li>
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
        <p className="nt-desc mt-10 !max-w-none !text-white" data-in>{carePlan}</p>
        <p className="nt-desc mt-2 !max-w-none" data-in>{packagesNote}</p>
      </section>
      <section className="nt-block nt-right" aria-label="Questions about packages"><Questions items={pricingFaqs} /></section>
      <Expand photo="store">A site that works while you run the business.</Expand>
      <PriceEstimator />
      <Process />
      <FAQ />
      <CTA />
    </>
  );
}
