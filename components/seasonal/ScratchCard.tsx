"use client";
import { useEffect, useRef, useState } from "react";
import { startOffer } from "@/content/services";
import { site } from "@/content/site";

/** Gold scratch card: scratch it to reveal a random 2027 website tip, or the January offer. */
const TIPS = [
  "Put your WhatsApp button where thumbs can reach it. Most visitors are on phones.",
  "Show your prices, or at least a 'from' price. People skip sites that hide them.",
  "Add your Google reviews to your homepage. Strangers trust strangers.",
  "If your site takes more than 3 seconds to load, many visitors leave before they see it.",
  "One clear button per page beats five. Tell visitors the one thing to do next.",
];

export function ScratchCard() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);
  const [prize, setPrize] = useState<{ title: string; text: string; offer: boolean } | null>(null);

  useEffect(() => {
    const offer = Math.random() < 0.35;
    setPrize(offer ? { title: "You won the Start 2027 offer", text: `${startOffer.headline} ${startOffer.terms}`, offer: true } : { title: "Your 2027 website tip", text: TIPS[(Math.random() * TIPS.length) | 0], offer: false });
    const c = ref.current;
    const ctx = c?.getContext("2d", { willReadFrequently: true });
    if (!c || !ctx) return;
    const w = c.clientWidth, h = c.clientHeight;
    c.width = w; c.height = h;
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#ffe29a"); g.addColorStop(0.5, "#e8a317"); g.addColorStop(1, "#a86d00");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(90,58,0,.85)";
    ctx.font = `600 20px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = "center";
    ctx.fillText("Scratch here ✦", w / 2, h / 2 + 7);
    ctx.globalCompositeOperation = "destination-out";
    let down = false, n = 0;
    const at = (e: PointerEvent) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const scratch = (e: PointerEvent) => {
      if (!down) return;
      const [x, y] = at(e);
      ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
      if (++n % 12 === 0) {
        const d = ctx.getImageData(0, 0, w, h).data;
        let clear = 0;
        for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++;
        if (clear / (d.length / 64) > 0.45) setDone(true);
      }
    };
    const on = (e: PointerEvent) => { down = true; c.setPointerCapture(e.pointerId); scratch(e); };
    const off = () => { down = false; };
    c.addEventListener("pointerdown", on);
    c.addEventListener("pointermove", scratch);
    c.addEventListener("pointerup", off);
    c.addEventListener("pointercancel", off);
    return () => { c.removeEventListener("pointerdown", on); c.removeEventListener("pointermove", scratch); c.removeEventListener("pointerup", off); c.removeEventListener("pointercancel", off); };
  }, []);

  const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Manish, I scratched the gold card on your website and won the Start 2027 offer.")}`;
  return (
    <div className="relative mx-auto aspect-[16/9] w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-elev">
      <div className="absolute inset-0 grid place-items-center p-6 text-center">
        {prize && (
          <div>
            <p className="mono text-sig-ink">{prize.title}</p>
            <p className="font-display mt-3 text-lg font-semibold leading-snug tracking-tight">{prize.text}</p>
            {prize.offer && done && <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-sig px-5 text-sm font-semibold text-sig-fg">Claim on WhatsApp →</a>}
          </div>
        )}
      </div>
      <canvas ref={ref} aria-hidden className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-700 ${done ? "pointer-events-none opacity-0" : ""}`} />
      {!done && <button onClick={() => setDone(true)} className="mono absolute bottom-2 right-3 min-h-11 text-[#5a3a00]/80">Reveal</button>}
    </div>
  );
}
