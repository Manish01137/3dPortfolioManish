import Link from "next/link";
import { site } from "@/content/site";
import { featured } from "@/content/projects";
import { Year } from "../ui/Year";
import { CopyEmail } from "../night/CopyEmail";

/** The home page's closing shot: portrait and links, then the valley comes back (see Backdrop) with the email as the last word. */
export function Footer() {
  return (
    <footer className="nf" aria-label="Footer">
      <div className="nt-card">
        <span className="nt-photo" data-cloth-host><span className="nt-img" data-cloth="/me-portrait.webp" data-gray="1"><img src="/me-portrait.webp" alt="Portrait of Manish Beniwal" loading="lazy" /></span></span>
        <div className="nf-links">
          <div><p className="nt-eye">Pages</p><ul>{site.nav.map((l) => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}<li><Link href="/2027">2027 card</Link></li></ul></div>
          <div><p className="nt-eye">Projects</p><ul>{featured.slice(0, 6).map((p) => <li key={p.slug}><Link href={`/work/${p.slug}`}>{p.title}</Link></li>)}</ul></div>
        </div>
      </div>
      <div>
        <CopyEmail big />
        <p className="nt-meta">
          {site.socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>
          <span><i aria-hidden />{site.availability}</span>
        </p>
        <p className="nf-legal"><span>© <Year initial={2027} /> {site.name}</span><span>{site.location}</span></p>
      </div>
    </footer>
  );
}
