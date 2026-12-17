import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { Tilt } from "../ui/Tilt";

// Hover classes are written out in full (Tailwind only generates class names it can read literally).
// On touch screens the same states play while a card is centred (data-live, set by Tilt). Never under reduced motion.

/**
 * Editorial project card: a brand-tinted backdrop (radial glow + fine grain) inside a viewfinder frame with
 * corner ticks, and the laptop/phone floating above it. On desktop hover the device moves forward in 3D
 * (gentle parallax with the card's tilt) and lifts, the glow brightens and the screenshot scrolls; flat at rest so it stays sharp.
 */
export function ProjectTile({ p, index, total, aspect = "aspect-[4/3]", headingLevel = "h3", sizes = "(min-width:1024px) 50vw, 92vw" }: { p: Project; index?: number; total?: number; aspect?: string; headingLevel?: "h2" | "h3"; sizes?: string }) {
  const H = headingLevel;
  const { base, glow } = p.brand;
  const tick = "absolute h-3 w-3 border-white/45";
  return (
    <Link href={`/work/${p.slug}`} data-cursor="VIEW" className="block">
      <Tilt>
        <div className={`relative ${aspect}`}>
          {/* backdrop: brand base + soft glow + grain (clipped to the card) */}
          <div aria-hidden className="absolute inset-0 overflow-hidden" style={{ backgroundColor: base }}>
            <div
              className={`absolute inset-0 opacity-80 transition-opacity duration-700 [@media(hover:hover)_and_(pointer:fine)]:motion-safe:group-hover:opacity-100 motion-safe:group-data-[live]:opacity-100`}
              style={{ background: `radial-gradient(60% 55% at 50% 46%, ${glow}73 0%, ${glow}26 45%, transparent 72%), radial-gradient(120% 80% at 50% 115%, ${glow}33 0%, transparent 60%)` }}
            />
            <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: "url(/noise.png)", backgroundSize: "96px 96px" }} />
            <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_50%,transparent_55%,rgba(0,0,0,.35)_100%)]" />
          </div>

          {/* viewfinder frame: 1px border, corner ticks, index */}
          <div aria-hidden className="pointer-events-none absolute inset-[10px] border border-white/15">
            <span className={`${tick} -left-px -top-px border-l border-t`} />
            <span className={`${tick} -right-px -top-px border-r border-t`} />
            <span className={`${tick} -bottom-px -left-px border-b border-l`} />
            <span className={`${tick} -bottom-px -right-px border-b border-r`} />
          </div>
          {index !== undefined && (
            <span className="mono absolute left-5 top-4 text-[0.66rem] text-white/75 [transform:translateZ(40px)]">
              {String(index + 1).padStart(2, "0")}{total ? ` / ${String(total).padStart(2, "0")}` : ""}
            </span>
          )}

          {/* device: floats forward (parallax with the tilt) and lifts on hover */}
          <div className={`absolute inset-0 grid place-items-center transition-transform duration-700 ease-out [@media(hover:hover)_and_(pointer:fine)]:motion-safe:group-hover:[transform:translateZ(36px)_translateY(-6px)] motion-safe:group-data-[live]:[transform:translateZ(36px)_translateY(-6px)]`}>
            <div className="relative w-[78%] -translate-y-[2%]">
              {/* long soft shadow under the laptop */}
              <div aria-hidden className={`absolute -bottom-[13%] -left-[4%] -right-[4%] h-[24%] bg-[radial-gradient(closest-side,rgba(0,0,0,.6),rgba(0,0,0,.28)_45%,transparent)] transition-opacity duration-700 [@media(hover:hover)_and_(pointer:fine)]:motion-safe:group-hover:opacity-80 motion-safe:group-data-[live]:opacity-80`} />
              <div className="relative rounded-t-[10px] bg-[#141414] p-[1.6%] pb-[2.2%] ring-1 ring-white/10">
                <div className="relative aspect-[16/9] overflow-hidden rounded-[3px] bg-bg">
                  <Image
                    src={p.cover}
                    alt={p.screenshots ? `${p.title} ${p.what} homepage on a laptop` : `${p.title} ${p.what} cover artwork on a laptop`}
                    fill sizes={sizes}
                    className={`object-cover object-[50%_0%] transition-[object-position] duration-[2500ms] ease-in-out [@media(hover:hover)_and_(pointer:fine)]:motion-safe:group-hover:object-[50%_100%] motion-safe:group-data-[live]:object-[50%_100%]`}
                  />
                </div>
              </div>
              {/* base with a glossy reflection */}
              <div aria-hidden className="relative -mx-[7%] h-[clamp(7px,1.3vw,14px)] overflow-hidden rounded-b-[999px] bg-gradient-to-b from-[#e7e3de] via-[#bdb8b2] to-[#8f8a84]">
                <span className="absolute inset-x-[10%] top-0 h-[38%] bg-gradient-to-b from-white/80 to-transparent" />
                <span className="absolute left-1/2 top-0 h-[40%] w-[14%] -translate-x-1/2 rounded-b-md bg-[#8e8984]" />
              </div>
            </div>
          </div>

          {/* phone: lifts off the card on hover; shown flat on touch screens */}
          <div className="pointer-events-none absolute bottom-[-6%] right-[5%] aspect-[390/844] w-[20%] overflow-hidden rounded-[12%/5.5%] border-[3px] border-[#121212] bg-black opacity-0 shadow-[0_35px_60px_-15px_rgba(0,0,0,.6)] transition-all duration-700 ease-out [transform:translateZ(0px)_translateY(14%)] group-hover:opacity-100 group-hover:[transform:translateZ(110px)_translateY(0)] [@media(hover:none)]:opacity-100 [@media(hover:none)]:[transform:translateY(6%)] motion-safe:[@media(hover:none)]:group-data-[live]:[transform:translateY(-4%)] motion-reduce:opacity-100 motion-reduce:[transform:none]">
            <Image src={p.mobile} alt="" fill sizes="160px" className="object-cover object-top" />
          </div>
        </div>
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
