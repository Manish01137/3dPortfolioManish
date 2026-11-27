import { PageIntro } from "@/components/work/PageIntro";
import { WorkExplorer } from "@/components/work/WorkExplorer";
import { projects } from "@/content/projects";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Work", description: `All ${projects.length} case studies: websites, Shopify stores, SaaS products and AI tools built by Manish Beniwal for clients in India, UAE, Australia and the US.`, path: "/work" });

export default function WorkPage() {
  return (
    <>
      <PageIntro eyebrow={`Work — ${projects.length} projects`} title={<>Selected<br />projects.</>} lead="SaaS products, e-commerce stores, business websites and landing pages for brands across India, UAE, Australia and the US." />
      <WorkExplorer />
    </>
  );
}
