import type { Metadata } from "next";
import { site } from "@/content/site";

/**
 * Per-page metadata. Next.js replaces (not merges) the parent's `openGraph`/`twitter` objects,
 * so every page builds its full set here: unique title + description, canonical, og:url.
 */
const OG = { url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name} — web, e-commerce & AI developer` };

export function pageMeta({ title, description, path, absoluteTitle = false, image }: { title: string; description: string; path: string; absoluteTitle?: boolean; image?: { url: string; alt: string } }): Metadata {
  const og = image ? { ...OG, ...image } : OG;
  const full = absoluteTitle ? title : `${title} — ${site.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    // Default card = app/opengraph-image.tsx; projects pass their own generated card.
    openGraph: { title: full, description, url: path, type: "website", siteName: site.name, locale: "en_IN", images: [og] },
    twitter: { card: "summary_large_image", title: full, description, images: [og.url] },
  };
}

/** Case-study title (< 60 chars) and a 140–160 char description built from the project's own summary. */
export function projectSeo(p: { title: string; summary: string }) {
  const tails = [
    " Case study by Manish Beniwal, web developer in Bengaluru: the problem, what was built, the stack and screenshots.",
    " Case study by Manish Beniwal, web developer in Bengaluru, India: the problem, the build and the stack.",
    " Case study by Manish Beniwal, a web developer in Bengaluru, India: the problem and the build.",
    " Case study by Manish Beniwal, web developer in Bengaluru, India.",
    " A case study by Manish Beniwal, web developer in Bengaluru.",
    " Built by Manish Beniwal in Bengaluru, India.",
  ];
  const fits = tails.map((t) => p.summary + t).find((d) => d.length >= 140 && d.length <= 160);
  const fallback = (p.summary + tails[3]).length <= 160 ? p.summary + tails[0] : p.summary;
  const description = fits ?? (fallback.length > 160 ? `${fallback.slice(0, 157).replace(/\s+\S*$/, "")}…` : fallback);
  return { title: `${p.title} Case Study | Manish Beniwal`, description };
}

/** Renders a JSON-LD block. `<` is escaped so data can never close the script tag. */
export const jsonLdScript = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
