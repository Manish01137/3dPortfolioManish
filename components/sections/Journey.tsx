import { experience, education } from "@/content/resume";
import { favouriteTools } from "@/content/tools";

type Entry = { n: string; range: string; title: string; org: string; href: string; text: string };

const Row = ({ e }: { e: Entry }) => (
  <li data-in>
    <p className="nt-eye">{e.range}</p>
    <div>
      <h3 className="nt-l">{e.title}</h3>
      <p className="nt-desc">{e.href ? <a href={e.href} target="_blank" rel="noopener noreferrer" className="nt-u">{e.org} ↗</a> : e.org}{e.text && ` — ${e.text}`}</p>
    </div>
  </li>
);

export function Journey() {
  return (
    <>
      <section id="journey" className="nt-block scroll-mt-20">
        <h2 className="nx-title" data-lines>The road so far</h2>
        <ol className="nx-rows">{experience.map((e) => <Row key={e.title} e={e} />)}</ol>
        <h3 className="sr-only">Education and certifications</h3>
        <ol className="nx-rows">{education.map((e) => <Row key={e.title} e={e} />)}</ol>
      </section>
      <section className="nt-block nt-right">
        <h2 className="nt-eye" data-in>Favourite tools</h2>
        <ul className="nx-flow nt-l" data-in>{favouriteTools.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>
    </>
  );
}
