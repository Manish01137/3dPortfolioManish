import { jsonLdScript } from "@/lib/seo";

/** Structured data block: <script type="application/ld+json">, safely escaped. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(data)} />;
}
