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

export const metadata = pageMeta({ title: "Services & pricing", description: "Custom websites, Shopify stores, WordPress, web apps and AI tools, ads and branding, with clear starting prices and a fixed quote before work begins.", path: "/services" });

export default function ServicesPage() {
  return (
    <>
      <PageIntro eyebrow="Services" title={<>Built to<br />grow.</>} lead={site.positioning} />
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
