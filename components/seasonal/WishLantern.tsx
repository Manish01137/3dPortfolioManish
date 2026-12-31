"use client";
import { useState } from "react";

/**
 * Wish lantern: type a wish for your business and release a glowing lantern that floats up the screen.
 * Nothing is sent or saved; it's a small moment of fun. CSS-only animation (globals.css → .ny-lantern).
 */
type L = { id: number; text: string; x: number; drift: number };

export function WishLantern() {
  const [wish, setWish] = useState("");
  const [flying, setFlying] = useState<L[]>([]);
  const release = (e: React.FormEvent) => {
    e.preventDefault();
    const text = wish.trim();
    if (!text) return;
    const l = { id: Date.now(), text, x: 15 + Math.random() * 70, drift: (Math.random() - 0.5) * 80 };
    setFlying((f) => [...f.slice(-5), l]);
    setWish("");
    setTimeout(() => setFlying((f) => f.filter((x) => x.id !== l.id)), 9000);
  };
  return (
    <div>
      <form onSubmit={release} className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="wish-text" className="sr-only">Your wish for your business</label>
        <input id="wish-text" value={wish} onChange={(e) => setWish(e.target.value)} maxLength={60} placeholder="e.g. Double our online orders" className="min-h-14 flex-1 rounded-xl border border-line bg-elev px-4 text-lg outline-none focus:border-accent" />
        <button type="submit" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-sig px-6 text-sm font-semibold text-sig-fg">Release my lantern 🏮</button>
      </form>
      <p role="status" className="sr-only">{flying.length ? `Your lantern “${flying[flying.length - 1].text}” is floating up.` : ""}</p>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-[88] overflow-hidden">
        {flying.map((l) => (
          <div key={l.id} className="ny-lantern absolute bottom-[-8rem] w-36 text-center" style={{ left: `${l.x}%`, ["--drift" as string]: `${l.drift}px` }}>
            <div className="ny-lantern-body mx-auto grid h-24 w-20 place-items-center rounded-[40%_40%_30%_30%] px-2 text-[0.7rem] font-semibold leading-tight text-[#5a2a00]">{l.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
