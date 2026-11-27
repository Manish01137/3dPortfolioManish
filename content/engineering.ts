// Engineering projects for /hire (separate from client work in projects.ts).
// Fill in `description`, `github` and `demo` yourself; anything left empty is simply not shown on the page.
export interface EngineeringProject {
  title: string;
  context: string; // one line: what it is / where it was built
  description?: string;
  tags?: string[];
  github?: string;
  demo?: string;
}

export const engineeringProjects: EngineeringProject[] = [
  { title: "SecureTask", context: "DevSecOps CI/CD pipeline", description: "", tags: ["DevSecOps", "CI/CD"], github: "" },
  { title: "ProjectLens", context: "Final-year capstone · AI project recommender · team of 4", description: "", tags: ["AI", "Recommender"], github: "" },
  { title: "EcoLoop", context: "AI circular-economy platform", description: "", tags: ["AI"], github: "" },
  { title: "Urban Guardian AI", context: "Built at HackArena 2.0", description: "", tags: ["AI", "Hackathon"], github: "" },
  { title: "RoadSafe India", context: "Finalist · IBM BOB National Hackathon", description: "", tags: ["Hackathon"], github: "" },
];

// Grouped for recruiters. Add or remove freely; empty groups are hidden.
export const skillGroups: { label: string; items: string[] }[] = [
  { label: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GSAP"] },
  { label: "Backend", items: ["Node.js", "REST APIs", "Shopify (Liquid)", "WordPress"] },
  { label: "DevOps / Cloud", items: ["Microsoft Azure", "Vercel", "Netlify", "CI/CD pipelines", "Git & GitHub"] },
  { label: "AI", items: ["OpenAI & Claude APIs", "Machine learning fundamentals", "AI agents & automations"] },
];
