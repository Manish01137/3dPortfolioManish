import { Eyebrow } from "../ui/Eyebrow";
import { SplitHeading } from "../ui/SplitHeading";

/** `labelInHeading`: the eyebrow becomes part of the H1 (same look), so the heading says what the page is about. */
export function PageIntro({ eyebrow, title, lead, labelInHeading = false }: { eyebrow: string; title: React.ReactNode; lead?: string; labelInHeading?: boolean }) {
  return (
    <header className="container-x pb-16 pt-40 sm:pt-48">
      {labelInHeading ? (
        <h1>
          <Eyebrow as="span" className="block">{eyebrow}</Eyebrow>{" "}
          <SplitHeading as="span" trigger="ready" className="h-hero mt-6 block !text-[clamp(3rem,9vw,9rem)]">{title}</SplitHeading>
        </h1>
      ) : (
        <>
          <Eyebrow>{eyebrow}</Eyebrow>
          <SplitHeading as="h1" trigger="ready" className="h-hero mt-6 !text-[clamp(3rem,9vw,9rem)]">{title}</SplitHeading>
        </>
      )}
      {lead && <p className="mt-8 max-w-2xl text-lg text-muted">{lead}</p>}
    </header>
  );
}
