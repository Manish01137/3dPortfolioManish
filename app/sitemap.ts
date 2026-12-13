import type { MetadataRoute } from "next";
import { execFileSync } from "node:child_process";
import { projects } from "@/content/projects";

// Sitemap URLs always use the one canonical domain.
const BASE = "https://manishbeniwal.me";
const built = new Date();

/** Real last-modified date: the newest git commit touching any of these paths (falls back to the build time). */
function lastChanged(paths: string[]): Date {
  try {
    const iso = execFileSync("git", ["log", "-1", "--format=%cI", "--", ...paths], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return iso ? new Date(iso) : built;
  } catch {
    return built;
  }
}

// Shared building blocks most pages render (content files, layout, shared sections).
const shared = ["app/layout.tsx", "content/site.ts"];

const pages: { path: string; sources: string[]; priority: number; changeFrequency: "monthly" | "yearly" }[] = [
  { path: "", sources: ["app/page.tsx", "components/sections", "content"], priority: 1, changeFrequency: "monthly" },
  { path: "/work", sources: ["app/work/page.tsx", "components/work", "content/projects.ts"], priority: 0.8, changeFrequency: "monthly" },
  { path: "/about", sources: ["app/about/page.tsx", "content/resume.ts", "components/sections/Journey.tsx"], priority: 0.8, changeFrequency: "monthly" },
  { path: "/services", sources: ["app/services/page.tsx", "content/services.ts", "content/stats.ts"], priority: 0.8, changeFrequency: "monthly" },
  { path: "/contact", sources: ["app/contact/page.tsx", "components/sections/Contact.tsx"], priority: 0.8, changeFrequency: "monthly" },
  { path: "/hire", sources: ["app/hire/page.tsx", "content/engineering.ts", "content/resume.ts"], priority: 0.8, changeFrequency: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages.map((p) => ({ url: `${BASE}${p.path}`, lastModified: lastChanged([...p.sources, ...shared]), changeFrequency: p.changeFrequency, priority: p.priority })),
    ...projects.map((p) => ({
      url: `${BASE}/work/${p.slug}`,
      lastModified: lastChanged(["content/projects.ts", `public/projects/${p.slug}`, "app/work/[slug]/page.tsx"]),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
