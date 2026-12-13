"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useMenu } from "@/lib/menu";
import { site } from "@/content/site";
import { getProject } from "@/content/projects";

/** The pre-filled first message, tailored to the page the visitor is on. */
export function messageFor(path: string) {
  const slug = path.startsWith("/work/") ? path.split("/")[2] : "";
  const p = slug ? getProject(slug) : undefined;
  if (p) return `Hi Manish, I saw your ${p.title} project on your portfolio and I'd like something similar.`;
  if (path === "/hire") return "Hi Manish, I saw your portfolio and I'd like to talk about a role.";
  return "Hi Manish, I saw your portfolio and I'd like to talk about a project.";
}

/** Floating WhatsApp shortcut. On the home page it waits until the hero is scrolled past (it would sit on the hero's corner badge). */
export function WhatsAppButton() {
  const path = usePathname();
  const { open: menuOpen } = useMenu();
  const [shown, setShown] = useState(path !== "/");

  useEffect(() => {
    if (path !== "/") { setShown(true); return; }
    const on = () => setShown(window.scrollY > window.innerHeight * 0.6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [path]);

  const visible = shown && !menuOpen;
  const href = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(messageFor(path))}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Manish on WhatsApp (opens in a new tab)"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      data-cursor="CHAT"
      className={`group fixed bottom-5 right-5 z-[80] hidden h-14 md:flex items-center gap-0 overflow-hidden rounded-full bg-[#25D366] pl-4 pr-4 text-[#0b2e17] shadow-[0_12px_30px_-10px_rgba(0,0,0,.45)] transition-[opacity,transform,gap,padding] duration-300 hover:gap-2 hover:pr-5 focus-visible:gap-2 focus-visible:pr-5 motion-reduce:transition-none sm:bottom-6 sm:right-6 ${visible ? "" : "pointer-events-none translate-y-4 opacity-0"}`}
    >
      {/* WhatsApp glyph */}
      <svg viewBox="0 0 32 32" width="24" height="24" aria-hidden className="shrink-0" fill="currentColor">
        <path d="M16.04 3C9.05 3 3.38 8.66 3.38 15.65c0 2.23.58 4.4 1.69 6.32L3.27 28.6l6.81-1.78a12.6 12.6 0 0 0 5.96 1.51h.01c6.98 0 12.66-5.67 12.66-12.66A12.6 12.6 0 0 0 16.04 3Zm0 23.17h-.01a10.5 10.5 0 0 1-5.36-1.47l-.38-.23-4.04 1.06 1.08-3.94-.25-.4a10.47 10.47 0 0 1-1.6-5.54c0-5.8 4.72-10.52 10.53-10.52a10.5 10.5 0 0 1 10.52 10.53c0 5.8-4.72 10.51-10.5 10.51Zm5.77-7.88c-.32-.16-1.87-.92-2.16-1.03-.29-.1-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.18.21-.37.24-.68.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.88-1.76-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.37.47-.55.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.55-.08-.16-.71-1.71-.97-2.34-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.63 0 1.55 1.13 3.05 1.29 3.26.16.21 2.22 3.4 5.38 4.76.75.32 1.34.52 1.8.66.76.24 1.44.2 1.98.12.6-.09 1.87-.76 2.13-1.5.26-.73.26-1.36.18-1.5-.08-.13-.29-.21-.6-.37Z" />
      </svg>
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-[max-width] duration-300 group-hover:max-w-[10rem] group-focus-visible:max-w-[10rem] motion-reduce:transition-none">Chat on WhatsApp</span>
    </a>
  );
}
