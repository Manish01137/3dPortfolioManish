import type { Project } from "@/content/projects";
import { SplitHeading } from "../ui/SplitHeading";
import { Eyebrow } from "../ui/Eyebrow";

/** Case study opener: the project's 3D photo fills the first screen, like a frame from the reel. */
export function CaseHero({ p }: { p: Project }) {
  return (
    <header className="nt-case">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={p.tall} />
        <img src={p.scene} alt={`${p.title} ${p.what} on a desktop screen and a phone`} fetchPriority="high" />
      </picture>
      <div className="container-x">
        <Eyebrow>{p.category}</Eyebrow>
        <SplitHeading as="h1" trigger="ready" className="h-hero mt-4 !text-[clamp(3.2rem,9.5vw,9.5rem)]">{p.title}</SplitHeading>
      </div>
    </header>
  );
}
