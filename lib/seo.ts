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

/** Renders a JSON-LD block. `<` is escaped so data can never close the script tag. */
export const jsonLdScript = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
