import { NightHome } from "@/components/night/NightHome";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Manish Beniwal | Freelance Web Developer in Bengaluru", description: "Freelance web developer in Bengaluru (Bangalore) building fast websites, Shopify stores and web apps for small businesses across India and abroad.", path: "/", absoluteTitle: true });

export default function Home() {
  return <NightHome />;
}
