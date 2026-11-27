import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { projects, getProject } from "@/content/projects";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Project case study by Manish Beniwal";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/** 1200×630 card per project: the real cover screenshot on the right, title + one-liner on the left. */
export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug)!;
  let shot: string | null = null;
  try {
    // Satori can't read WebP, so convert the cover to PNG at build time.
    const png = await sharp(await readFile(path.join(process.cwd(), "public", p.cover))).resize(760, 475, { fit: "cover", position: "top" }).png().toBuffer();
    shot = `data:image/png;base64,${png.toString("base64")}`;
  } catch { /* no cover yet: text-only card */ }

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0F0F0F", color: "#F4F2EE", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, width: shot ? 560 : 1200 }}>
          <span style={{ fontSize: 20, color: "#8E93A1", fontFamily: "monospace" }}>[ CASE STUDY · {p.year} ]</span>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: p.title.length > 14 ? 64 : 84, fontWeight: 600, letterSpacing: -3, lineHeight: 0.95 }}>{p.title}</span>
            <span style={{ marginTop: 22, fontSize: 26, color: "#B9BCC6", lineHeight: 1.3 }}>{p.summary}</span>
          </div>
          <span style={{ fontSize: 22, color: "#819FFE" }}>manishbeniwal.me</span>
        </div>
        {shot && (
          <div style={{ display: "flex", alignItems: "center", paddingRight: 48 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={shot} width={600} height={375} style={{ borderRadius: 10, objectFit: "cover", boxShadow: "0 30px 60px rgba(0,0,0,.5)" }} alt="" />
          </div>
        )}
      </div>
    ),
    size,
  );
}
