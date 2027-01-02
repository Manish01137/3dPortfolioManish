import { process } from "@/content/stats";
import { photos } from "@/content/photos";

const PICS = [photos.discover, photos.design, photos.build];

/** Three full-screen panels. Each one slides over the last, which tips back into the dark. */
export function Process() {
  return (
    <section id="process" aria-label="Process" className="nx-deckwrap">
      <h2 className="nx-title" data-lines>Three steps. Two to four weeks.</h2>
      <p className="nt-desc mt-8" data-in>From first call to launch in 2–4 weeks, with a clear owner and a weekly update at every step.</p>
      <ol className="nx-deck">
        {process.map((p, i) => (
          <li key={p.n}>
            <div>
              <img src={PICS[i]!.src} alt={PICS[i]!.alt} loading="lazy" decoding="async" />
              <span className="nx-digit" aria-hidden>{Number(p.n)}</span>
              <div><p className="nt-eye">{p.time}</p><h3 className="nx-title">{p.title}</h3><p className="nt-m">{p.text}</p></div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
