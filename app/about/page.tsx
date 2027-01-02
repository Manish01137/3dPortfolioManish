import Link from "next/link";
import { PageIntro } from "@/components/work/PageIntro";
import { Journey } from "@/components/sections/Journey";
import { Stats } from "@/components/sections/Stats";
import { Button } from "@/components/ui/Button";
import { CTA } from "@/components/sections/CTA";
import { Expand } from "@/components/night/Expand";
import { Frame } from "@/components/night/Case";
import { getProject } from "@/content/projects";
import { values } from "@/content/resume";
import { site } from "@/content/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "About Manish Beniwal | Web Developer in Bengaluru, India", description: "Manish Beniwal is a freelance web developer in Bengaluru, India, building websites, Shopify stores and web apps, and a B.Tech IT student at Alliance University.", path: "/about", absoluteTitle: true });

export default function About() {
  const own = getProject("joinetra")!;
  return (
    <>
      <PageIntro eyebrow="About" title={<>Developer.{" "}<br />Founder.</>} lead={`${site.role} — ${site.tagline}.`} />

      <section className="nx-open" aria-label="The story">
        <p className="nt-l" data-lines>{`I started building for clients in ${site.since} with a simple idea: websites should be judged by what they do for a business, not just how they look.`}</p>
      </section>
      <section className="nx-pair">
        <Frame src="/me-portrait.webp" alt="Portrait of Manish Beniwal, web developer in Bengaluru" ratio={0.8} gray caption={`${site.name} — ${site.location}`} />
        <div>
          <p className="nt-m" data-lines>Today I lead a team of 6+ specialists building websites, Shopify stores, SaaS products and AI tools for brands across India, UAE, Australia, the US and UK.</p>
          <p className="nt-desc mt-10" data-in>I lead every project personally, from the first strategy call to launch day, while studying Information Technology at Alliance University in Bengaluru.</p>
          <div className="nt-btns" data-in>{site.cvUrl && <Button href={site.cvUrl} download variant="solid">Download CV</Button>}<Button href="/contact">Get in touch</Button></div>
        </div>
      </section>

      <Stats />

      <Expand photo="city">Built in Bengaluru. Live in {site.countries.length} countries.</Expand>

      <section className="nx-big" aria-labelledby="values-title">
        <h2 id="values-title" className="nt-eye nt-bullet" data-in>How I work</h2>
        <ul>
          {values.map((v, i) => (
            <li key={v.title}>
              <h3 data-drift={i % 2 ? -1 : 1}>{v.title}</h3>
              <p className="nt-m" data-in>{v.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="nx-pair nx-flip">
        <Frame src={own.scene} alt={`${own.title} ${own.what}`} href="/work/joinetra" caption={`${own.title} — ${own.headline}`} />
        <div>
          <h2 className="nt-eye" data-in>My own product</h2>
          <p className="nt-m" data-lines>I also build my own products. <Link href="/work/joinetra" className="nt-u">Joinetra</Link>, a multi-tenant CRM for travel agencies, is one of them.</p>
        </div>
      </section>

      <Journey />
      <CTA />
    </>
  );
}
