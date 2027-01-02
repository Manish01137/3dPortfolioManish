import { Button } from "../ui/Button";
import { Frame } from "../night/Case";
import { services } from "@/content/services";
import { getProject } from "@/content/projects";
import { site } from "@/content/site";

/** Each service next to a real project that shows it, alternating sides down the page. */
export function ServicesList() {
  return (
    <section id="services" className="nx-svcs scroll-mt-20" aria-label="Services and starting prices">
      <ul>
        {services.map((s, i) => {
          const p = getProject(s.image)!;
          return (
            <li key={s.n} className={`nx-pair ${i % 2 ? "" : "nx-flip"}`}>
              <Frame src={p.scene} alt={`${p.title} ${p.what}`} href={`/work/${p.slug}`} caption={`${p.title} — ${p.headline}`} />
              <div>
                <h2 className="nx-name" data-lines>{s.title}</h2>
                <p className="nt-desc mt-6" data-in>{s.description}</p>
                <p className="nt-eye mt-8 !mb-0 text-muted !leading-relaxed" data-in>{s.tags.join(", ")}</p>
                <p className="nt-m mt-10" data-in>{s.from}</p>
                <div className="nt-btns !mt-6" data-in><Button href="/contact" aria-label={`Get a quote for ${s.title}`}>Get a quote</Button></div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="nt-cap nt-solo" data-in>{site.paymentsNote}</p>
    </section>
  );
}
