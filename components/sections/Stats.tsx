import { Counter } from "../ui/Counter";
import { stats } from "@/content/stats";
import { site } from "@/content/site";

/** One number owns the screen, with the valley back behind it. */
export function Stats() {
  const [lead, ...rest] = stats;
  return (
    <section aria-label="Studio in numbers" className="nx-night" data-night="2.7">
      <dl>
        <div className="nx-huge" data-in><dd><Counter to={lead!.to} text={lead!.text} suffix={lead!.suffix} /></dd><dt className="nt-eye">{lead!.label}</dt></div>
        <div className="nx-trio">{rest.map((s) => <div key={s.label} data-in><dd><Counter to={s.to} text={s.text} suffix={s.suffix} /></dd><dt className="nt-eye">{s.label}</dt></div>)}</div>
      </dl>
      <p className="nt-m" data-lines>{site.countries.slice(0, -1).join(", ")} and {site.countries.at(-1)}.</p>
    </section>
  );
}
