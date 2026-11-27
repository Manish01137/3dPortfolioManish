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
import { pageMeta, jsonLdScript } from "@/lib/seo";

export const metadata = pageMeta({ title: "Manish Beniwal — Web, E-commerce & AI Developer", description: site.positioning, path: "/", absoluteTitle: true });

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.siteUrl,
  jobTitle: site.role,
  description: site.positioning,
  email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: site.university.name, url: site.university.url },
  sameAs: site.socials.map((s) => s.href),
};

// Swiper only ships when testimonials are switched on in content/site.ts
const Testimonials = dynamic(() => import("@/components/sections/Testimonials").then((m) => m.Testimonials));

export default function Home() {
  // Section numbers are handed out in render order, so hiding a section never leaves a gap (01, 02, 03 …).
  let i = 0;
  const n = () => pad(++i);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(person)} />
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
