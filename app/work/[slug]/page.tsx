import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects, getProject, nextProjectOf } from "@/content/projects";
import { testimonialFor, byline } from "@/content/testimonials";
import { Button } from "@/components/ui/Button";
import { Frame } from "@/components/night/Case";
import { CaseHero } from "@/components/work/CaseHero";
import { NextProject } from "@/components/work/NextProject";
import { BeforeAfter } from "@/components/work/BeforeAfter";
import { pageMeta, projectSeo } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { site } from "@/content/site";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const seo = projectSeo(p);
  return pageMeta({ title: seo.title, description: seo.description, absoluteTitle: true, path: `/work/${p.slug}`, image: { url: `/work/${p.slug}/opengraph-image`, alt: `${p.title} case study by ${site.name}` } });
}

const Block = ({ label, right, children }: { label: string; right?: boolean; children: React.ReactNode }) => (
  <section className={`nt-block ${right ? "nt-right" : ""}`} aria-label={label}>
    <h2 className="nt-eye" data-in>{label}</h2>
    {children}
  </section>
);

/**
 * Every case study uses the same order, driven entirely by content/projects.ts:
 * hero → summary → desktop + phone screens → problem → what I built → role and stack → results (in the valley, lit in the
 * brand's colour) → testimonial → CTA → next. A block whose data is missing is skipped.
 */
export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const next = nextProjectOf(p.slug);
  const quote = testimonialFor(p.slug);

  const allClient = p.results.length > 0 && p.results.every((r) => r.kind === "client");
  const mixed = p.results.some((r) => r.kind === "client") && p.results.some((r) => r.kind === "result");
  const resultsLabel = allClient ? "Client context" : mixed ? "Results & client context" : "Results";

  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.title,
    headline: p.headline,
    description: p.summary,
    url: `${site.siteUrl}/work/${p.slug}`,
    image: `${site.siteUrl}${p.scene}`,
    dateCreated: String(p.year),
    keywords: p.tags.join(", "),
    creator: { "@type": "Person", "@id": `${site.siteUrl}/#person`, name: site.name, url: site.siteUrl },
    ...(p.url ? { sameAs: p.url } : {}),
  };

  return (
    <article>
      <JsonLd data={ld} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site.siteUrl },
          { "@type": "ListItem", position: 2, name: "Work", item: `${site.siteUrl}/work` },
          { "@type": "ListItem", position: 3, name: p.title, item: `${site.siteUrl}/work/${p.slug}` },
        ],
      }} />

      {/* 1 — hero: the 3D photo, then the facts */}
      <CaseHero p={p} />
      <section className="nx-open nx-brief" aria-label="Summary">
        <p className="nt-l" data-lines>{p.summary}</p>
        <div data-in>
          <dl>{[["Year", String(p.year)], ["Client", p.client], ["Country", p.country]].map(([k, v]) => <div key={k}><dt className="nt-eye">{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="nt-btns">{p.url && <Button href={p.url} external variant="solid">Visit live site ↗</Button>}<Button href="/work">All work</Button></div>
        </div>
      </section>

      {/* 2 — the screens: real captures on desktop and phone (designed covers show as one phone photo) */}
      {p.screenshots ? (
        <div className="nx-screens">
          <Frame src={p.cover} alt={`${p.title} ${p.what} homepage on a desktop screen`} caption="Desktop" />
          <Frame src={p.mobile} alt={`${p.title} ${p.what} homepage on a phone`} ratio={390 / 844} caption="Phone" />
        </div>
      ) : (
        <div className="nx-screens"><span /><Frame src={p.tall} alt={`${p.title} ${p.what}`} ratio={0.75} /></div>
      )}

      {/* 3 — the problem */}
      {p.challenge && <Block label="The problem"><p className="nt-l" data-lines data-fill>{p.challenge}</p></Block>}

      {/* 4 — what I built */}
      {(p.solution || p.highlights.length > 0) && (
        <Block label="What I built" right>
          {p.solution && <p className="nt-l" data-lines data-fill>{p.solution}</p>}
          {p.highlights.length > 0 && <ul className="nx-points nt-m">{p.highlights.map((h) => <li key={h} data-in>{h}</li>)}</ul>}
        </Block>
      )}

      {/* 5 — role and stack */}
      <section className="nt-block nx-facts" aria-label="Role and stack">
        {p.role && <div data-in><h2 className="nt-eye">My role</h2><p className="nt-m">{p.role}</p></div>}
        {p.services.length > 0 && <div data-in><h2 className="nt-eye">Services</h2><p className="nt-m">{p.services.join(", ")}</p></div>}
        {p.stack.length > 0 && <div data-in><h2 className="nt-eye">Stack</h2><p className="nt-m">{p.stack.join(", ")}</p></div>}
      </section>

      {/* 6 — results / client context, each number labelled */}
      {p.results.length > 0 && (
        <section className="nx-night" data-night="2.7" aria-label={resultsLabel}>
          <h2 className="nt-eye nt-bullet" data-in>{resultsLabel}</h2>
          <ul className="nx-results">{p.results.map((r) => <li key={r.label} data-in><strong>{r.value}</strong><span className="nt-m">{r.label}</span>{mixed && <small className="nt-eye">{r.kind === "result" ? "Result" : "Client"}</small>}</li>)}</ul>
          {p.results.some((r) => r.kind === "client") && <p className="nt-desc !text-white/70" data-in>{allClient ? "These" : "“Client”"} figures describe the client&apos;s business, not outcomes of this project.</p>}
        </section>
      )}

      {/* before / after comparison (only when both images are set in the data) */}
      {p.beforeImage && p.afterImage && <Block label="Before & after"><BeforeAfter before={p.beforeImage} after={p.afterImage} title={p.title} /></Block>}

      {/* 7 — testimonial (approved only) */}
      {quote && (
        <Block label="What the client said" right>
          <blockquote>
            <p className="nt-l" data-lines data-fill>{quote.quote}</p>
            <footer className="nt-desc mt-8" data-in>{quote.name} — {byline(quote)}</footer>
          </blockquote>
        </Block>
      )}

      {/* 8 — CTA + next project */}
      <section className="nx-cta" aria-label="Start a project">
        <h2 className="nx-title" data-lines>Want something like this for your brand?</h2>
        <div><div className="nt-btns !mt-0" data-in><Button href="/contact" variant="solid">Start a project</Button>{site.calLink && <Button href={site.calLink} external>Book a 15-min call ↗</Button>}</div></div>
      </section>
      <NextProject p={next.slug === p.slug ? projects[0]! : next} />
    </article>
  );
}
