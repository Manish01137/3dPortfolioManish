import { PageIntro } from "@/components/work/PageIntro";
import { ServicesList } from "@/components/sections/ServicesList";
import { Process } from "@/components/sections/Process";
import { CTA } from "@/components/sections/CTA";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Button } from "@/components/ui/Button";
import { services } from "@/content/services";
import { FAQ } from "@/components/sections/FAQ";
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
      <Process />
      <FAQ />
      <CTA />
    </>
  );
}
