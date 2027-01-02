import { PageIntro } from "@/components/work/PageIntro";
import { Expand } from "@/components/night/Expand";
import { Case, slotFor } from "@/components/night/Case";
import { featured } from "@/content/projects";
import { Button } from "@/components/ui/Button";
import { engineeringProjects, skillGroups } from "@/content/engineering";
import { education } from "@/content/resume";
import { site } from "@/content/site";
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
      >
        {site.cvUrl && <Button href={site.cvUrl} download variant="solid">Download CV</Button>}
        {github && <Button href={github} external>GitHub ↗</Button>}
        {linkedin && <Button href={linkedin} external>LinkedIn ↗</Button>}
        <Button href={`mailto:${site.email}`}>Email me</Button>
      </PageIntro>

      <section className="nx-big nx-first" aria-labelledby="eng-title">
        <h2 id="eng-title" className="nt-eye nt-bullet" data-in>Built at university and hackathons</h2>
        <ul>
          {engineeringProjects.map((p, i) => (
            <li key={p.title}>
              <h3 data-drift={i % 2 ? -1 : 1}>{p.title}</h3>
              <div data-in>
                <p className="nt-m">{p.context}</p>
                {p.description && <p className="nt-desc mt-4">{p.description}</p>}
                {(p.github || p.demo) && (
                  <div className="nt-btns !mt-6">
                    {p.github && <Button href={p.github} external aria-label={`Code for ${p.title}`}>Code ↗</Button>}
                    {p.demo && <Button href={p.demo} external aria-label={`Demo of ${p.title}`}>Demo ↗</Button>}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Expand photo="desk">Open to full-time roles from 2027.</Expand>

      <section className="nx-stick" aria-labelledby="skills-title">
        <div className="nx-hold"><h2 id="skills-title" className="nx-title" data-lines>What I work with</h2></div>
        <div className="nx-stackd">
          {skillGroups.filter((g) => g.items.length > 0).map((g) => <div key={g.label}><h3 className="nt-eye" data-in>{g.label}</h3><p className="nt-l" data-lines>{g.items.join(", ")}</p></div>)}
          {certifications.length > 0 && <div><h3 className="nt-eye" data-in>Certifications</h3><ul className="space-y-6">{certifications.map((c) => <li key={c.title} data-in><p className="nt-l">{c.title}</p><p className="nt-desc mt-2">{c.org}</p></li>)}</ul></div>}
        </div>
      </section>

      <section className="nx-night" data-night="2.7" aria-labelledby="client-title">
        <h2 id="client-title" className="nx-huge" data-in><strong>{site.projectsShipped}</strong><span className="nt-l">projects shipped for real clients since {site.since}</span></h2>
        <p className="nt-m mt-10 max-w-[24em]" data-lines>Websites, Shopify stores and a multi-tenant SaaS, each taken from brief to launch. Every case study lists the problem, what I built and the stack.</p>
      </section>
      <section className="nx-work !pt-0" aria-label="Client projects">
        <div className="nt-grid">{featured.slice(0, 3).map((p, i) => <Case key={p.slug} p={p} slot={slotFor(i)} as="h3" />)}</div>
        <div className="nt-more"><Button href="/work">See all case studies</Button></div>
      </section>
    </>
  );
}
