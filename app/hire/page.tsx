import Link from "next/link";
import { PageIntro } from "@/components/work/PageIntro";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { engineeringProjects, skillGroups } from "@/content/engineering";
import { education } from "@/content/resume";
import { site } from "@/content/site";
import { pad } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Hire Manish Beniwal | Web Developer, Bengaluru, India",
  description: `Web developer in Bengaluru, India and final-year B.Tech IT student graduating in 2027, with ${site.projectsShipped} shipped client projects. Open to full-time engineering roles.`,
  path: "/hire",
  absoluteTitle: true,
});

const certifications = education.filter((e) => e.range === "Certification");
const linkedin = site.socials.find((s) => s.label === "LinkedIn")?.href;
const github = site.socials.find((s) => s.label === "GitHub")?.href;

/** A plain page for hiring managers: no pricing, no agency pitch. */
export default function HirePage() {
  return (
    <>
      <PageIntro
        eyebrow="For recruiters"
        title={<>Graduating{" "}<br />2027.</>}
        lead={`Final-year B.Tech IT student at Alliance University (CGPA 8.1), graduating 2027. I've shipped ${site.projectsShipped} real projects for clients while studying. Open to full-time software engineering roles from 2027.`}
      />

      <div className="container-x -mt-4 flex flex-wrap gap-3 pb-[clamp(3rem,7vw,6rem)]">
        {site.cvUrl && <Button href={site.cvUrl} download variant="solid">Download CV</Button>}
        {github && <Button href={github} external>GitHub ↗</Button>}
        {linkedin && <Button href={linkedin} external>LinkedIn ↗</Button>}
        <Button href={`mailto:${site.email}`}>Email me</Button>
      </div>

      <section className="container-x border-t border-line py-[clamp(3.5rem,8vw,7rem)]" aria-labelledby="eng-title">
        <Eyebrow n="01">Engineering projects</Eyebrow>
        <h2 id="eng-title" className="t-h2 mt-6 max-w-4xl">Built at university and hackathons.</h2>
        <ul className="mt-12 border-t border-line">
          {engineeringProjects.map((p, i) => (
            <li key={p.title} className="grid gap-4 border-b border-line py-8 md:grid-cols-12 md:items-baseline">
              <span className="mono text-accent md:col-span-1">{pad(i + 1)}</span>
              <div className="md:col-span-6">
                <h3 className="font-display text-[clamp(1.6rem,3vw,2.4rem)] font-medium leading-tight tracking-[-0.03em]">{p.title}</h3>
                <p className="mono mt-2 text-muted">{p.context}</p>
                {p.description && <p className="mt-4 max-w-xl text-muted">{p.description}</p>}
              </div>
              <div className="flex flex-col gap-4 md:col-span-5 md:items-end">
                {p.tags && p.tags.length > 0 && <ul className="flex flex-wrap gap-2 md:justify-end" aria-label={`${p.title} tags`}>{p.tags.map((t) => <li key={t}><Tag>{t}</Tag></li>)}</ul>}
                {(p.github || p.demo) && (
                  <p className="mono flex gap-6">
                    {p.github && <a href={p.github} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center hover:text-sig-ink">Code ↗<span className="sr-only"> for {p.title}</span></a>}
                    {p.demo && <a href={p.demo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center hover:text-sig-ink">Demo ↗<span className="sr-only"> of {p.title}</span></a>}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x border-t border-line py-[clamp(3.5rem,8vw,7rem)]" aria-labelledby="skills-title">
        <Eyebrow n="02">Skills</Eyebrow>
        <h2 id="skills-title" className="sr-only">Skills</h2>
        <div className="mt-12 grid gap-px border border-line bg-[var(--line)] sm:grid-cols-2 lg:grid-cols-4">
          {skillGroups.filter((g) => g.items.length > 0).map((g) => (
            <div key={g.label} className="bg-bg p-8">
              <h3 className="font-display text-2xl font-medium tracking-[-0.03em]">{g.label}</h3>
              <ul className="mt-5 space-y-2 text-muted">{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x border-t border-line py-[clamp(3.5rem,8vw,7rem)]" aria-labelledby="certs-title">
        <Eyebrow n="03">Certifications</Eyebrow>
        <h2 id="certs-title" className="sr-only">Certifications</h2>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2">
          {certifications.map((c) => (
            <li key={c.title} className="border border-line bg-elev p-8">
              <p className="font-display text-2xl font-medium tracking-[-0.03em]">{c.title}</p>
              <p className="mono mt-3 text-muted">{c.org}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x border-t border-line py-[clamp(3.5rem,8vw,7rem)]" aria-labelledby="client-title">
        <Eyebrow n="04">Real-world experience</Eyebrow>
        <h2 id="client-title" className="t-h2 mt-6 max-w-4xl">{site.projectsShipped} projects shipped for real clients since {site.since}.</h2>
        <p className="mt-6 max-w-2xl text-lg text-muted">Websites, Shopify stores and a multi-tenant SaaS, each taken from brief to launch. Every case study lists the problem, what I built and the stack.</p>
        <div className="mt-10"><Link href="/work" className="mono inline-flex min-h-11 items-center gap-2 hover:text-sig-ink">See the case studies →</Link></div>
      </section>
    </>
  );
}
