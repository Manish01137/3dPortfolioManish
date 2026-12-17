import { Eyebrow } from "../ui/Eyebrow";
import { RevealText } from "../ui/RevealText";
import { Button } from "../ui/Button";
import { Portrait } from "../ui/Portrait";
import { site } from "@/content/site";

export function AboutIntro({ n }: { n?: string }) {
  return (
    <section id="about" className="section container-x scroll-mt-20">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-10">
        <div className="flex flex-col justify-between gap-12 lg:col-span-7">
          <div>
            <Eyebrow n={n}>A few words</Eyebrow>
            <RevealText className="font-display mt-8 text-[clamp(1.7rem,3.1vw,3.2rem)] font-medium leading-[1.12] tracking-[-0.04em] lg:mt-10">
              {`I'm Manish, a developer-founder who builds premium websites, e-commerce stores and AI-powered tools. Since ${site.since} I've shipped ${site.projectsShipped} projects with a team of 6+ specialists, for brands in India, UAE, Australia, the US and UK.`}
            </RevealText>
          </div>
          <div>
            <dl className="grid gap-x-10 border-t border-line sm:grid-cols-[1fr_auto_auto]">
              {[["Location", site.location, ""], ["Email", site.email, `mailto:${site.email}`], ["Phone", site.phone, `tel:${site.phone.replace(/\s/g, "")}`]].map(([k, v, href]) => (
                <div key={k} className="border-b border-line py-4 sm:border-0 sm:py-5">
                  <dt className="mono text-muted">{k}</dt>
                  <dd className="mt-1.5 break-words">{href ? <a href={href} className="transition-colors hover:text-sig-ink">{v}</a> : v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              {site.cvUrl && <Button href={site.cvUrl} download variant="solid">Download CV</Button>}
              <Button href="/about">More about me</Button>
            </div>
          </div>
        </div>
        <Portrait className="order-first lg:order-none lg:col-span-5" />
      </div>
    </section>
  );
}
