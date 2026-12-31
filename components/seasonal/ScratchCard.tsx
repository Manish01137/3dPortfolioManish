"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { rewards, REWARD_CODE } from "@/content/rewards";
import { site } from "@/content/site";

/**
 * Gold scratch card. Everyone wins: each card hides one reward from content/rewards.ts, and every new
 * card (button below, or a later visit) shows the next one, so a visitor never gets the same one twice in a row.
 */
const KEY = "mb-scratch27";

export function ScratchCard() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [idx, setIdx] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [round, setRound] = useState(0);

  // pick the next reward for this visitor
  useEffect(() => {
    let i = Math.floor(Math.random() * rewards.length);
    try {
      const last = localStorage.getItem(KEY);
      if (last !== null) i = (Number(last) + 1) % rewards.length;
      localStorage.setItem(KEY, String(i));
    } catch {}
    setIdx(i);
  }, [round]);

  const paint = useCallback(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d", { willReadFrequently: true });
    if (!c || !ctx) return () => {};
    const w = c.clientWidth, h = c.clientHeight;
    c.width = w; c.height = h;
    ctx.globalCompositeOperation = "source-over";
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#ffe29a"); g.addColorStop(0.5, "#e8a317"); g.addColorStop(1, "#a86d00");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(90,58,0,.85)";
    ctx.font = `600 20px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = "center";
    ctx.fillText("Scratch here ✦ everyone wins", w / 2, h / 2 + 7);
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

  useEffect(() => paint(), [paint, round]);

  const r = idx === null ? null : rewards[idx];
  const wa = r ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi Manish, I scratched the gold card on your website and won: ${r.title}. Code: ${REWARD_CODE}`)}` : "#";

  return (
    <div>
      <div className="relative mx-auto aspect-[16/9] w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-elev">
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          {r && (
            <div>
              <p className="mono text-sig-ink">You won</p>
              <p className="font-display mt-2 text-xl font-semibold leading-snug tracking-tight">{r.title}</p>
              <p className="mt-1 text-sm text-muted">{r.text}</p>
            </div>
          )}
        </div>
        <canvas ref={ref} aria-hidden className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-700 ${done ? "pointer-events-none opacity-0" : ""}`} />
        {!done && <button onClick={() => setDone(true)} className="mono absolute bottom-2 right-3 min-h-11 text-[#5a3a00]/80">Reveal</button>}
      </div>
      <div className={`mt-4 flex flex-wrap items-center gap-3 transition-opacity ${done ? "" : "pointer-events-none opacity-0"}`} aria-hidden={!done}>
        <a href={wa} target="_blank" rel="noopener noreferrer" tabIndex={done ? 0 : -1} className="inline-flex min-h-11 items-center rounded-full bg-sig px-5 text-sm font-semibold text-sig-fg">Claim on WhatsApp →</a>
        <button tabIndex={done ? 0 : -1} data-ny-quiet onClick={() => { setDone(false); setRound((x) => x + 1); }} className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm font-semibold hover:border-accent">Scratch another card</button>
        <p className="mono w-full text-muted">Code {REWARD_CODE} · one reward per business</p>
      </div>
    </div>
  );
}
