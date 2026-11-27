import Image from "next/image";
import { initialsOf, type Testimonial } from "@/content/testimonials";

/** Avatar image when provided, otherwise initials on the accent colour. Decorative: the name is always printed next to it. */
export function TestimonialAvatar({ t, size = 48 }: { t: Testimonial; size?: number }) {
  return t.avatar ? (
    <Image src={t.avatar} alt="" aria-hidden width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span aria-hidden className="mono grid shrink-0 place-items-center rounded-full bg-accent text-[var(--accent-fg)]" style={{ width: size, height: size, fontSize: size * 0.3 }}>
      {initialsOf(t.name)}
    </span>
  );
}
