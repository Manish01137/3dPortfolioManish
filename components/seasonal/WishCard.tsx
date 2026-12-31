"use client";
import { useEffect, useRef, useState } from "react";

/**
 * New Year wish card maker. The visitor types a business name, picks a style and gets a 1080×1350 image
 * (Instagram portrait) drawn on a canvas in the browser: nothing is uploaded. Download or share it;
 * every card carries "Made with Shape 360 · manishbeniwal.me".
 */
const THEMES = [
  { id: "gold", label: "Gold night", bg: ["#09090b", "#1a1206"], ink: "#f4f2ee", soft: "#a7a29a", accent: ["#ffe29a", "#e8a317", "#a86d00"] },
  { id: "royal", label: "Royal blue", bg: ["#001257", "#002bba"], ink: "#ffffff", soft: "#c9d4ff", accent: ["#ffffff", "#c9d4ff", "#819ffe"] },
  { id: "sunrise", label: "Sunrise", bg: ["#ffb36b", "#ff6f61"], ink: "#2a0f16", soft: "#5a2a1f", accent: ["#2a0f16", "#5a1a1a", "#2a0f16"] },
] as const;
type Theme = (typeof THEMES)[number];

const W = 1080, H = 1350;

function draw(c: HTMLCanvasElement, name: string, t: Theme) {
  const ctx = c.getContext("2d");
  if (!ctx) return;
  c.width = W; c.height = H;
  const font = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, t.bg[0]); g.addColorStop(1, t.bg[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // glow + deterministic sparkles
  const r = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, W * 0.7);
  r.addColorStop(0, "rgba(255,226,154,.22)"); r.addColorStop(1, "rgba(255,226,154,0)");
  ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.6;
    ctx.fillStyle = t.accent[(rnd() * 3) | 0];
    const x = rnd() * W, y = rnd() * H * 0.75, s = 1.5 + rnd() * 4;
    ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  ctx.fillStyle = t.soft;
  ctx.font = `500 34px ${font}`;
  ctx.fillText("HAPPY NEW YEAR", W / 2, 300);
  const gy = ctx.createLinearGradient(0, 360, 0, 700);
  gy.addColorStop(0, t.accent[0]); gy.addColorStop(0.55, t.accent[1]); gy.addColorStop(1, t.accent[2]);
  ctx.fillStyle = gy;
  ctx.font = `600 330px ${font}`;
  ctx.fillText("2027", W / 2, 640);
  // business name, shrunk to fit
  const n = name.trim() || "Your business";
  let size = 96;
  ctx.font = `600 ${size}px ${font}`;
  while (ctx.measureText(n).width > W - 160 && size > 40) { size -= 4; ctx.font = `600 ${size}px ${font}`; }
  ctx.fillStyle = t.ink;
  ctx.fillText(n, W / 2, 860);
  ctx.fillStyle = t.soft;
  ctx.font = `400 40px ${font}`;
  ctx.fillText("wishes you a year of growth,", W / 2, 950);
  ctx.fillText("good health and new beginnings.", W / 2, 1004);
  ctx.globalAlpha = 0.7;
  ctx.font = `500 26px ${font}`;
  ctx.fillText("Made with Shape 360 · manishbeniwal.me", W / 2, H - 80);
  ctx.globalAlpha = 1;
}

export function WishCard() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState("");
  const [theme, setTheme] = useState<Theme>(THEMES[0]);
  const [note, setNote] = useState("");

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    document.fonts?.ready.then(() => draw(c, name, theme));
    draw(c, name, theme);
  }, [name, theme]);

  const blob = () => new Promise<Blob | null>((res) => ref.current?.toBlob(res, "image/png"));
  const file = () => `${(name.trim() || "my-business").replace(/[^\w-]+/g, "-").toLowerCase()}-2027.png`;

  const download = async () => {
    const b = await blob();
    if (!b) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = file();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setNote("Saved. Post it on your status or story.");
  };
  const share = async () => {
    const b = await blob();
    const text = "Happy New Year 2027! Make your own card at https://manishbeniwal.me/2027";
    try {
      if (b && navigator.canShare?.({ files: [new File([b], file(), { type: "image/png" })] })) {
        await navigator.share({ files: [new File([b], file(), { type: "image/png" })], text });
        return;
      }
    } catch { return; }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center">
      <div className="order-2 lg:order-1">
        <label htmlFor="wish-name" className="mono text-muted">Your business name</label>
        <input
          id="wish-name"
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Sharma Dental Clinic"
          className="mt-3 block min-h-14 w-full rounded-xl border border-line bg-elev px-4 text-lg outline-none transition-colors focus:border-accent"
        />
        <p className="mono mt-8 text-muted">Pick a style</p>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Card style">
          {THEMES.map((t) => (
            <button
              key={t.id}
              role="radio"
              aria-checked={theme.id === t.id}
              data-ny-quiet
              onClick={() => setTheme(t)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${theme.id === t.id ? "border-accent text-fg" : "border-line text-muted hover:text-fg"}`}
            >
              <span aria-hidden className="h-4 w-4 rounded-full" style={{ background: `linear-gradient(135deg, ${t.bg[0]}, ${t.bg[1]})` }} />
              {t.label}
            </button>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <button onClick={download} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-sig px-6 text-sm font-semibold text-sig-fg">Download card</button>
          <button onClick={share} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-6 text-sm font-semibold hover:border-accent">Share</button>
        </div>
        <p className="mt-3 min-h-6 text-sm text-muted" role="status">{note}</p>
      </div>
      <canvas ref={ref} aria-label={`Preview of a Happy 2027 card for ${name.trim() || "your business"}`} role="img" className="order-1 mx-auto aspect-[4/5] w-full max-w-[26rem] rounded-2xl shadow-[0_30px_70px_-30px_rgba(0,0,0,.6)] lg:order-2" />
    </div>
  );
}
