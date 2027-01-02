import { process } from "@/content/stats";

/** The title stays while the three steps pass by it. */
export function Process() {
  return (
    <section id="process" aria-label="Process" className="nx-stick scroll-mt-20">
      <div className="nx-hold">
        <h2 className="nx-title" data-lines>Three steps. Two to four weeks.</h2>
        <p className="nt-desc mt-8" data-in>From first call to launch in 2–4 weeks, with a clear owner and a weekly update at every step.</p>
      </div>
      <ol className="nx-steps">
        {process.map((p) => (
          <li key={p.n}>
            <span className="nx-digit" data-in aria-hidden>{Number(p.n)}</span>
            <div data-in>
              <p className="nt-eye">{p.time}</p>
              <h3 className="nt-l">{p.title}</h3>
              <p className="nt-desc mt-4">{p.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
