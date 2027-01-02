import type { Project } from "@/content/projects";
import { Frame } from "../night/Case";

export function NextProject({ p }: { p: Project }) {
  return (
    <section className="nx-next" aria-label="Next project">
      <p className="nt-eye nt-bullet" data-in>Next project</p>
      <h2 className="nx-title" data-drift="1">{p.title}</h2>
      <Frame src={p.scene} alt={`${p.title} ${p.what}`} href={`/work/${p.slug}`} ratio={1.9} caption={p.headline} />
    </section>
  );
}
