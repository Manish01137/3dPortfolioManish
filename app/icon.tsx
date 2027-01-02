import { ImageResponse } from "next/og";
import { markPath } from "@/lib/night/mark";

export const size = { width: 96, height: 96 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a0a", borderRadius: 22 }}>
        <svg width="76" height="45" viewBox="0 0 169 100"><path d={markPath} fill="#ffe9de" /></svg>
      </div>
    ),
    size,
  );
}
