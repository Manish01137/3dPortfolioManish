import { Hero } from "@/components/sections/Hero";
import { AboutIntro } from "@/components/sections/AboutIntro";
import { Stats } from "@/components/sections/Stats";
import { YearInNumbers } from "@/components/seasonal/YearInNumbers";
import { NewYearCorner } from "@/components/seasonal/NewYearCorner";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { ScaleReveal } from "@/components/sections/ScaleReveal";
import { ServicesStack } from "@/components/sections/ServicesStack";
import { Process } from "@/components/sections/Process";
import { Journey } from "@/components/sections/Journey";
import { FollowMarquee } from "@/components/sections/FollowMarquee";
import { CTA } from "@/components/sections/CTA";
import { Contact } from "@/components/sections/Contact";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQ } from "@/components/sections/FAQ";
import { Timeline } from "@/components/sections/Timeline";
import { EstimatorTeaser } from "@/components/sections/EstimatorTeaser";
import { showTestimonialsSection } from "@/content/testimonials";
import { site } from "@/content/site";
import { pad } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Manish Beniwal | Freelance Web Developer in Bengaluru", description: "Freelance web developer in Bengaluru (Bangalore) building fast websites, Shopify stores and web apps for small businesses across India and abroad.", path: "/", absoluteTitle: true });



export default function Home() {
  // Section numbers are handed out in render order, so hiding a section never leaves a gap (01, 02, 03 …).
  let i = 0;
  const n = () => pad(++i);
  return (
    <>
      <Hero />
      <NewYearCorner />
      <AboutIntro n={n()} />
      <Stats />
      <YearInNumbers />
      <SelectedWork n={n()} />
      {/* hidden entirely until at least 2 testimonials are approved in content/testimonials.ts */}
      {showTestimonialsSection && <Testimonials n={n()} />}
      <Timeline n={n()} />
      <ScaleReveal />
      <ServicesStack n={n()} />
      <div className="pt-[var(--section)]"><EstimatorTeaser /></div>
      <Process n={n()} />
      <Journey n={n()} />
      <FAQ n={n()} />
      <FollowMarquee />
      <CTA />
      <Contact n={n()} />
    </>
  );
}
