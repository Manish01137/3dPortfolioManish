import { Eyebrow } from "../ui/Eyebrow";
import { SplitHeading } from "../ui/SplitHeading";

/** First screen of an inner page: the valley behind, the title low on the left.
 *  `labelInHeading`: the eyebrow becomes part of the H1 (same look), so the heading says what the page is about. */
export function PageIntro({ eyebrow, title, lead, labelInHeading = false, children }: { eyebrow: string; title: React.ReactNode; lead?: string; labelInHeading?: boolean; children?: React.ReactNode }) {
  const big = "h-hero mt-5 !text-[clamp(3.4rem,10.5vw,10.5rem)]";
  return (
    <header className="nt-intro">
      {labelInHeading ? (
        <h1>
          <Eyebrow as="span" className="block">{eyebrow}</Eyebrow>{" "}
          <SplitHeading as="span" trigger="ready" className={`${big} block`}>{title}</SplitHeading>
        </h1>
      ) : (
        <>
          <Eyebrow>{eyebrow}</Eyebrow>
          <SplitHeading as="h1" trigger="ready" className={big}>{title}</SplitHeading>
        </>
      )}
      {lead && <p className="nt-lead">{lead}</p>}
      {children && <div className="nt-btns !mt-7">{children}</div>}
    </header>
  );
}
