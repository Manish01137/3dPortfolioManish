import { site } from "./site";

// Exactly four tiles, all verifiable. Values come from content/site.ts so copy and stats can't drift apart.
export const stats: { to?: number; text?: string; suffix: string; label: string }[] = [
  { to: parseInt(site.projectsShipped), suffix: "+", label: "Projects shipped" },
  { to: site.countries.length, suffix: "", label: "Countries served" },
  { text: "2–4", suffix: " wk", label: "Typical delivery" },
  { text: String(site.since), suffix: "", label: "Building for clients since" },
];

export const process = [
  {
    n: "01",
    title: "Discover & Strategy",
    time: "2–4 days",
    text: "We map goals, audience and competitors, then agree on scope, structure and the metrics that define success.",
  },
  {
    n: "02",
    title: "Design",
    time: "~1 week",
    text: "Wireframes become a polished, brand-true interface. You review real screens, not abstract mood boards.",
  },
  {
    n: "03",
    title: "Build & Launch",
    time: "1–2 weeks",
    text: "Fast, SEO-ready code, rigorous QA and a smooth launch, followed by support from a dedicated account manager.",
  },
];
