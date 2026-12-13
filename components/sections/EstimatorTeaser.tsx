import { Button } from "../ui/Button";
import { estimator, inr } from "@/content/estimator";

/** Home-page teaser for the /services price estimator. */
export function EstimatorTeaser() {
  return (
    <section className="container-x" aria-labelledby="estimate-teaser">
      <div className="flex flex-wrap items-center justify-between gap-6 border border-line bg-elev p-8 sm:p-10">
        <div>
          <p className="mono text-muted">Price estimator</p>
          <h2 id="estimate-teaser" className="font-display mt-3 text-[clamp(1.6rem,3vw,2.4rem)] font-medium leading-tight tracking-[-0.03em]">
            What would your site cost? Websites start from {inr(estimator.pages[0].price)}.
          </h2>
        </div>
        <Button href="/services#estimate" variant="solid">Get an estimate →</Button>
      </div>
    </section>
  );
}
