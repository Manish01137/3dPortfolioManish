import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { projects, getProject, nextProjectOf } from "@/content/projects";
import { testimonialFor, byline } from "@/content/testimonials";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { ParallaxCover } from "@/components/work/ProjectHero";
import { NextProject } from "@/components/work/NextProject";
import { BeforeAfter } from "@/components/work/BeforeAfter";
import { TestimonialAvatar } from "@/components/ui/TestimonialAvatar";
import { pageMeta, projectSeo } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { site } from "@/content/site";
import { pad } from "@/lib/utils";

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

const Block = ({ n, label, children }: { n: string; label: string; children: React.ReactNode }) => (
  <section className="container-x grid gap-6 border-t border-line py-[clamp(3.5rem,8vw,7rem)] lg:grid-cols-12" aria-label={label}>
    <Eyebrow as="h2" n={n} className="lg:col-span-3">{label}</Eyebrow>
    <div className="lg:col-span-8 lg:col-start-5">{children}</div>
  </section>
);

/**
 * Every case study uses the same order, driven entirely by content/projects.ts:
 * hero → problem → what I built → role → stack → results/client context → screenshots → testimonial → next + CTA.
 * A block whose data is missing is skipped (and the numbering closes up).
 */
export default async function ProjectPage({ params }: Params) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const next = nextProjectOf(p.slug);
  const quote = testimonialFor(p.slug);
  let i = 0;
  const n = () => pad(++i);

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
    image: `${site.siteUrl}${p.cover}`,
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

      {/* 1 — hero */}
      <header className="container-x pb-12 pt-36 sm:pt-44">
        <Link href="/work" className="mono inline-flex min-h-11 items-center text-muted hover:text-sig-ink">← All work</Link>
        <Eyebrow className="mt-8">{p.category}</Eyebrow>
        <SplitHeading as="h1" trigger="ready" className="h-hero mt-6 !text-[clamp(3rem,10vw,10rem)]">{p.title}</SplitHeading>
        <p className="mt-8 max-w-2xl text-xl text-muted">{p.summary}</p>
        {p.tags.length > 0 && <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">{p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}</ul>}
        <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6 border-y border-line py-5">
          <dl className="mono flex flex-wrap gap-x-10 gap-y-3">
            {[["Year", String(p.year)], ["Client", p.client], ["Country", p.country]].map(([k, v]) => (
              <div key={k} className="flex gap-3"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          {p.url && <div className="sm:ml-auto"><Button href={p.url} external variant="solid">Visit live site ↗</Button></div>}
        </div>
      </header>

      <div className="mb-[clamp(2rem,5vw,4rem)]"><ParallaxCover src={p.cover} alt={p.screenshots ? `Homepage of the ${p.title} website` : `Cover artwork for ${p.title}`} /></div>

      {/* 2 — the problem */}
      {p.challenge && (
        <Block n={n()} label="The problem">
          <p className="font-display text-[clamp(1.5rem,3vw,2.6rem)] font-medium leading-tight tracking-tight">{p.challenge}</p>
        </Block>
      )}

      {/* 3 — what I built */}
      {(p.solution || p.highlights.length > 0) && (
        <Block n={n()} label="What I built">
          {p.solution && <p className="text-xl leading-relaxed">{p.solution}</p>}
          {p.highlights.length > 0 && (
            <ul className={`${p.solution ? "mt-10" : ""} border-t border-line`}>
              {p.highlights.map((h) => (
                <li key={h} className="flex items-start gap-4 border-b border-line py-4"><Check className="mt-1 shrink-0 text-accent" size={18} aria-hidden />{h}</li>
              ))}
            </ul>
          )}
        </Block>
      )}

      {/* 4 — my role */}
      {p.role && (
        <Block n={n()} label="My role">
          <p className="font-display text-[clamp(1.4rem,2.6vw,2.2rem)] font-medium leading-tight tracking-tight">{p.role}</p>
          {p.services.length > 0 && <p className="mono mt-4 text-muted">{p.services.join(" · ")}</p>}
        </Block>
      )}

      {/* 5 — stack */}
      {p.stack.length > 0 && (
        <Block n={n()} label="Stack">
          <ul className="flex flex-wrap gap-2">{p.stack.map((s) => <li key={s}><Tag>{s}</Tag></li>)}</ul>
        </Block>
      )}

      {/* 6 — results / client context, each number labelled */}
      {p.results.length > 0 && (
        <Block n={n()} label={resultsLabel}>
          <ul className="grid gap-10 sm:grid-cols-2">
            {p.results.map((r) => (
              <li key={r.label}>
                <p className={`mono inline-block rounded-full border px-3 py-1 text-[0.62rem] ${r.kind === "result" ? "border-accent text-accent" : "border-line text-muted"}`}>{r.kind === "result" ? "Result" : "Client"}</p>
                <p className="font-display mt-4 text-[clamp(3.5rem,8vw,7rem)] font-semibold leading-none tracking-tight text-accent">{r.value}</p>
                <p className="mono mt-3 text-muted">{r.label}</p>
              </li>
            ))}
          </ul>
          {p.results.some((r) => r.kind === "client") && <p className="mt-8 text-sm text-muted">“Client” figures describe the client&apos;s business, not outcomes of this project.</p>}
        </Block>
      )}

      {/* before / after comparison (only when both images are set in the data) */}
      {p.beforeImage && p.afterImage && (
        <Block n={n()} label="Before & after">
          <BeforeAfter before={p.beforeImage} after={p.afterImage} title={p.title} />
        </Block>
      )}

      {/* 7 — screenshots (only real captures) */}
      {p.screenshots && (
        <Block n={n()} label="Screenshots">
          <div className="grid gap-6 md:grid-cols-12">
            <div className="relative aspect-[16/10] overflow-hidden bg-elev md:col-span-8">
              <Image src={p.cover} alt={`Homepage of the ${p.title} website on a desktop screen`} fill sizes="(min-width:1024px) 45vw, (min-width:768px) 60vw, 92vw" className="object-cover object-top" />
            </div>
            <div className="relative mx-auto aspect-[390/844] w-2/3 overflow-hidden bg-elev md:col-span-4 md:w-full">
              <Image src={p.mobile} alt={`Homepage of the ${p.title} website on a phone`} fill sizes="(min-width:1024px) 22vw, (min-width:768px) 30vw, 60vw" className="object-cover object-top" />
            </div>
          </div>
        </Block>
      )}

      {/* 8 — testimonial (approved only) */}
      {quote && (
        <Block n={n()} label="What the client said">
          <figure>
            <blockquote className="font-display text-[clamp(1.5rem,3vw,2.6rem)] font-medium leading-tight tracking-tight">“{quote.quote}”</blockquote>
            <figcaption className="mt-8 flex items-center gap-4">
              <TestimonialAvatar t={quote} />
              <div><p className="font-medium">{quote.name}</p><p className="mono text-muted">{byline(quote)}</p></div>
            </figcaption>
          </figure>
        </Block>
      )}

      {/* 9 — CTA + next project */}
      <section className="container-x flex flex-wrap items-end justify-between gap-8 border-t border-line py-[clamp(3.5rem,8vw,7rem)]" aria-label="Start a project">
        <p className="font-display max-w-2xl text-[clamp(2rem,4.5vw,4rem)] font-medium leading-[1] tracking-[-0.04em]">Want something like this for your brand?</p>
        <div className="flex flex-wrap gap-3"><Button href="/contact" variant="solid">Start a project</Button>{site.calLink && <Button href={site.calLink} external>Book a 15-min call ↗</Button>}</div>
      </section>
      <NextProject p={next.slug === p.slug ? projects[0] : next} />
    </article>
  );
}
