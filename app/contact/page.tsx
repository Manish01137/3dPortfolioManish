import { Contact } from "@/components/sections/Contact";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Contact", description: "Start a project with Manish Beniwal: send a brief, email, WhatsApp or book a call. Replies within 24 hours.", path: "/contact" });

export default function ContactPage() {
  return <div className="pt-16"><Contact eyebrow /></div>;
}
