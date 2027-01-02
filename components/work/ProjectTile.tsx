import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { Tilt } from "../ui/Tilt";

/** Project card: the 3D photo of the real site on real devices. It leans toward the cursor and drifts inside its frame. */
export function ProjectTile({ p, aspect = "aspect-[16/10]", headingLevel: H = "h3", sizes = "(min-width:768px) 50vw, 92vw" }: { p: Project; aspect?: string; headingLevel?: "h2" | "h3"; sizes?: string }) {
  return (
    <Link href={`/work/${p.slug}`} data-cursor="VIEW" className="block">
      <Tilt max={6}>
        <div className={`relative overflow-hidden ${aspect}`} style={{ backgroundColor: p.brand.base }}>
          <Image src={p.scene} alt={`${p.title} ${p.what} on a desktop screen and a phone`} fill sizes={sizes} className="scale-[1.01] object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] motion-safe:group-hover:scale-[1.07]" />
        </div>
      </Tilt>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <H className="font-display text-[clamp(1.5rem,2.4vw,2.2rem)] font-medium leading-tight tracking-[-0.045em]">{p.title}</H>
          <p className="mt-1 text-muted">{p.headlineKind && <span className="sr-only">{p.headlineKind === "result" ? "Result: " : "Client: "}</span>}{p.headline}</p>
        </div>
        <p className="mono shrink-0 pt-2 text-muted">{p.year}</p>
      </div>
    </Link>
  );
}
