import { PageIntro } from "@/components/work/PageIntro";
import { Ring } from "@/components/work/Ring";
import { WorkExplorer } from "@/components/work/WorkExplorer";
import { projects } from "@/content/projects";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Website Portfolio & Case Studies | Manish Beniwal", description: "Website portfolio of Manish Beniwal, web developer in Bengaluru: case studies of business sites, Shopify stores and web apps for clients in India and abroad.", path: "/work", absoluteTitle: true });

export default function WorkPage() {
  return (
    <>
      <PageIntro eyebrow={`Work — ${projects.length} projects`} title={<>Selected{" "}<br />projects.</>} lead="SaaS products, e-commerce stores, business websites and landing pages for brands across India, UAE, Australia and the US." />
      <Ring />
      <WorkExplorer />
    </>
  );
}
