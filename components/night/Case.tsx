import Link from "next/link";
import type { Project } from "@/content/projects";

/** Desktop placement on the 12-column grid: [first col, last col + 1, row, aspect ratio, drop in vw, portrait?] */
export type Slot = [number, number, number, number, number, boolean?];
export const SLOTS: Slot[] = [[1, 8, 1, 1.6, 0], [9, 13, 1, 0.8, 12, true], [5, 13, 2, 1.6, 0], [1, 9, 3, 1.6, 0], [2, 9, 4, 1.6, 8], [10, 13, 4, 0.6, 0, true]];
export const MORE_SLOTS: Slot[] = [[6, 13, 1, 1.6, 0], [1, 5, 1, 0.8, 10, true], [1, 9, 2, 1.6, 0], [5, 13, 3, 1.6, 0], [1, 8, 4, 1.6, 0], [9, 13, 4, 1, 10], [3, 11, 5, 1.6, 0]];
/** The same rhythm for a list of any length. */
const ALL: Slot[] = [...SLOTS, ...MORE_SLOTS.map(([a, b, r, ...rest]) => [a, b, r + 4, ...rest] as Slot)];
export const slotFor = (i: number): Slot => { const [a, b, r, ...rest] = ALL[i % ALL.length]!; return [a, b, r + 9 * Math.floor(i / ALL.length), ...rest] as Slot; };

/** One image drawn as fabric by the cloth canvas. Without a link it is a plain figure. */
export function Frame({ src, alt, ratio = 1.6, caption, href, label = "View case", className = "", style, gray, tall }: { src: string; alt: string; ratio?: number; caption?: React.ReactNode; href?: string; label?: string; className?: string; style?: React.CSSProperties; gray?: boolean; tall?: boolean }) {
  const img = (
    <span className="nt-img" data-cloth={src} data-gray={gray ? "1" : undefined}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
    </span>
  );
  return (
    <figure className={`nx-frame ${className}`} data-tall={tall || undefined} style={{ "--ratio": ratio, ...style } as React.CSSProperties}>
      {href
        ? <Link href={href} className="nt-box" data-cloth-host data-dot="+" aria-label={`View case: ${alt}`}>{img}<span className="nt-pill nt-view">{label} <b aria-hidden>+</b></span></Link>
        : <div className="nt-box" data-cloth-host>{img}</div>}
      {caption && <figcaption className="nt-cap">{caption}</figcaption>}
    </figure>
  );
}

export function Case({ p, slot, as: H }: { p: Project; slot: Slot; as?: "h2" | "h3" }) {
  const [a, b, row, ratio, drop, tall] = slot;
  const title = H ? <H className="inline">{p.title}</H> : p.title;
  return <Frame href={`/work/${p.slug}`} src={tall ? p.tall : p.scene} alt={`${p.title} ${p.what}`} ratio={ratio} tall={tall} className="nt-frame" caption={<span>{title} — {p.headline}</span>} style={{ "--a": a, "--b": b, "--row": row, "--drop": drop } as React.CSSProperties} />;
}
