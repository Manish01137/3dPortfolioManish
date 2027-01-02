import { photos, type Photo } from "@/content/photos";

/** A photo that opens from a small window to the full screen while you scroll, then the line lands on it. */
export function Expand({ photo, children }: { photo: Photo; children: React.ReactNode }) {
  const p = photos[photo];
  return (
    <section className="nx-expand">
      <div>
        <div className="nx-window"><img src={p.src} alt={p.alt} loading="lazy" decoding="async" /></div>
        <p className="nx-title nx-over">{children}</p>
      </div>
    </section>
  );
}
