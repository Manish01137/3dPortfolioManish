import { Button } from "../ui/Button";
import { site } from "@/content/site";

/** One clear message and two buttons. The footer's night scene rises right after it. */
export function CTA() {
  return (
    <section aria-label="Start a project" className="nx-cta">
      <h2 className="nx-title" data-lines>Let’s talk about your project</h2>
      <div>
        <p className="nt-m" data-lines>Tell me what you need. You get a reply within 24 hours and a fixed quote before any work starts.</p>
        <div className="nt-btns" data-in>
          <Button href="/contact" variant="solid">Start a project</Button>
          <Button href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Manish, I saw your portfolio and I'd like to talk about a project.")}`} external>WhatsApp me</Button>
        </div>
      </div>
    </section>
  );
}
