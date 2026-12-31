import { PageIntro } from "@/components/work/PageIntro";
import { Journey } from "@/components/sections/Journey";
import { Stats } from "@/components/sections/Stats";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { RevealText } from "@/components/ui/RevealText";
import { Button } from "@/components/ui/Button";
import { Portrait } from "@/components/ui/Portrait";
import { CTA } from "@/components/sections/CTA";
import { values } from "@/content/resume";
import { site } from "@/content/site";
import { pad } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";
import { GoldenTicket } from "@/components/seasonal/GoldenTicket";

export const metadata = pageMeta({ title: "About Manish Beniwal | Web Developer in Bengaluru, India", description: "Manish Beniwal is a freelance web developer in Bengaluru, India, building websites, Shopify stores and web apps, and a B.Tech IT student at Alliance University.", path: "/about", absoluteTitle: true });

export default function About() {
  return (
    <>
      <PageIntro eyebrow="About" title={<>Developer.{" "}<br />Founder.</>} lead={`${site.role} — ${site.tagline}.`} />
      <section className="container-x grid gap-12 pb-[var(--section)] lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Portrait priority />
          <p className="mono mt-4 flex justify-between text-muted"><span>{site.name}</span><span>{site.location}</span></p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Eyebrow>The story</Eyebrow>
          <RevealText className="font-display mt-8 text-[clamp(1.5rem,2.8vw,2.6rem)] font-medium leading-tight tracking-tight">
            {`I started building for clients in ${site.since} with a simple idea: websites should be judged by what they do for a business, not just how they look. Today I lead a team of 6+ specialists building websites, Shopify stores, SaaS products and AI tools for brands across India, UAE, Australia, the US and UK.`}
          </RevealText>
          <p className="mt-8 text-lg text-muted">
            I lead every project personally, from the first strategy call to launch day, while studying Information Technology at Alliance University in Bengaluru. I also build my own products — Joinetra, a multi-tenant CRM for travel agencies, is one of them.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">{site.cvUrl && <Button href={site.cvUrl} download variant="solid">Download CV</Button>}<Button href="/contact">Get in touch</Button></div>
        </div>
      </section>
      <Stats />
      <section className="section container-x relative" aria-label="Values">
        <Eyebrow>Approach &amp; philosophy</Eyebrow>
        {/* hidden New Year easter egg, until Jan 31 2027 */}
        <GoldenTicket className="absolute right-[var(--pad)] top-[calc(var(--section)-0.5rem)] rotate-[8deg] opacity-80 hover:opacity-100" />
        <ul className="mt-12 grid gap-px border border-line bg-[var(--line)] sm:grid-cols-2">
          {values.map((v, i) => (
            <li key={v.title} className="bg-bg p-8 sm:p-10">
              <p className="mono text-accent">[{pad(i + 1)}]</p>
              <h2 className="font-display mt-6 text-3xl font-medium tracking-[-0.03em]">{v.title}</h2>
              <p className="mt-3 text-muted">{v.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <Journey eyebrow={false} />
      <CTA />
    </>
  );
}
