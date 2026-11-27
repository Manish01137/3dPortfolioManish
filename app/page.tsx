import dynamic from "next/dynamic";
import { Hero } from "@/components/sections/Hero";
import { AboutIntro } from "@/components/sections/AboutIntro";
import { Stats } from "@/components/sections/Stats";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { ScaleReveal } from "@/components/sections/ScaleReveal";
import { ServicesStack } from "@/components/sections/ServicesStack";
import { Process } from "@/components/sections/Process";
import { Journey } from "@/components/sections/Journey";
import { FollowMarquee } from "@/components/sections/FollowMarquee";
import { CTA } from "@/components/sections/CTA";
import { Contact } from "@/components/sections/Contact";
import { site } from "@/content/site";
import { pad } from "@/lib/utils";

// Swiper only ships when testimonials are switched on in content/site.ts
const Testimonials = dynamic(() => import("@/components/sections/Testimonials").then((m) => m.Testimonials));

export default function Home() {
  // Section numbers are handed out in render order, so hiding a section never leaves a gap (01, 02, 03 …).
  let i = 0;
  const n = () => pad(++i);
  return (
    <>
      <Hero />
      <AboutIntro n={n()} />
      <Stats />
      <SelectedWork n={n()} />
      <ScaleReveal />
      <ServicesStack n={n()} />
      <Process n={n()} />
      <Journey n={n()} />
      {site.showTestimonials && <Testimonials />}
      <FollowMarquee />
      <CTA />
      <Contact n={n()} />
    </>
  );
}
