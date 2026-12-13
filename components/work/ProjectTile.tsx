import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { Tilt } from "../ui/Tilt";

/**
 * Project card with a 3D tilt: the desktop screenshot sits in a CSS laptop frame and scrolls on hover;
 * a phone showing the mobile build lifts off the card (translateZ). On touch devices both are shown static.
 */
export function ProjectTile({ p, index, total, aspect = "aspect-[4/3]", headingLevel = "h3", sizes = "(min-width:1024px) 50vw, 92vw" }: { p: Project; index?: number; total?: number; aspect?: string; headingLevel?: "h2" | "h3"; sizes?: string }) {
  const H = headingLevel;
  return (
    <Link href={`/work/${p.slug}`} data-cursor="VIEW" className="block">
      <Tilt>
        <div className={`relative grid place-items-center overflow-hidden bg-elev ${aspect}`}>
          {/* CSS-only laptop: bezel + screen + base. On hover the screenshot scrolls from top to bottom. */}
          <div className="w-[84%] -translate-y-[3%]">
            <div className="rounded-t-[10px] bg-[#141414] p-[1.6%] pb-[2.2%] shadow-[0_30px_60px_-25px_rgba(0,0,0,.45)]">
              <div className="relative aspect-[16/9] overflow-hidden rounded-[3px] bg-bg">
                <Image src={p.cover} alt={p.screenshots ? `Homepage of the ${p.title} website` : `Cover artwork for ${p.title}`} fill sizes={sizes} className="object-cover object-[50%_0%] transition-[object-position] duration-[2500ms] ease-in-out motion-safe:group-hover:object-[50%_100%]" />
              </div>
            </div>
            <div aria-hidden className="relative -mx-[7%] h-[clamp(7px,1.3vw,14px)] rounded-b-[999px] bg-gradient-to-b from-[#dcd8d3] to-[#a8a39d] shadow-[0_12px_20px_-12px_rgba(0,0,0,.5)]">
              <span className="absolute left-1/2 top-0 h-[40%] w-[14%] -translate-x-1/2 rounded-b-md bg-[#8e8984]" />
            </div>
          </div>
        </div>
        {/* floating phone */}
        <div className="pointer-events-none absolute bottom-[-7%] right-[6%] aspect-[390/844] w-[21%] overflow-hidden rounded-[12%/5.5%] border-[3px] border-[#121212] bg-black opacity-0 shadow-[0_35px_60px_-15px_rgba(0,0,0,.55)] transition-all duration-700 ease-out [transform:translateZ(0px)_translateY(14%)] group-hover:opacity-100 group-hover:[transform:translateZ(110px)_translateY(0)] [@media(hover:none)]:opacity-100 [@media(hover:none)]:[transform:none]">
          <Image src={p.mobile} alt="" aria-hidden fill sizes="160px" className="object-cover object-top" />
        </div>
        {index !== undefined && (
          <span className="mono absolute left-4 top-4 bg-bg/85 px-2 py-1 text-fg backdrop-blur [transform:translateZ(60px)]">
            {String(index + 1).padStart(2, "0")}{total ? ` / ${String(total).padStart(2, "0")}` : ""}
          </span>
        )}
      </Tilt>
      <div className="mt-6 flex items-start justify-between gap-6">
        <div>
          <H className="font-display text-[clamp(1.4rem,2.2vw,2rem)] font-medium leading-tight tracking-[-0.03em]">{p.title}</H>
          {p.headlineKind && <p className="mono mt-2 text-[0.62rem] text-muted">{p.headlineKind === "result" ? "Result" : "Client"}</p>}
          <p className={`${p.headlineKind ? "mt-0.5" : "mt-1"} text-accent`}>{p.headline}</p>
        </div>
        <ul className="mono shrink-0 text-right text-[0.66rem] leading-relaxed text-muted">
          {p.tags.slice(0, 3).map((t) => <li key={t}>{t}</li>)}
        </ul>
      </div>
    </Link>
  );
}
