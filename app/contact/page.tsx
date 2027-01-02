import { Contact } from "@/components/sections/Contact";
import { Expand } from "@/components/night/Expand";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Contact Manish Beniwal | Web Developer in Bengaluru", description: "Hire a freelance web developer in Bengaluru, India. Send Manish Beniwal your project brief, email, WhatsApp or book a call. Replies within 24 hours.", path: "/contact", absoluteTitle: true });

export default function ContactPage() {
  return (
    <>
      <Contact />
      <Expand photo="sky">It all starts with one message.</Expand>
    </>
  );
}
