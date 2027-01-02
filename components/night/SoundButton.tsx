"use client";
import { useEffect, useRef, useState } from "react";
import { nightSound } from "@/lib/night/sound";

/** The home page's sound switch, on every page. One score plays on from page to page. M toggles it. */
export function SoundButton() {
  const [on, setOn] = useState(false);
  const wave = useRef<SVGPathElement>(null);
  const flip = () => setOn(nightSound.toggle());
  useEffect(() => {
    setOn(nightSound.on);
    const key = (e: KeyboardEvent) => { if (e.key.toLowerCase() === "m" && !e.metaKey && !e.ctrlKey && !e.altKey && !(e.target as HTMLElement).closest("input,textarea,select")) flip(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (!on) { wave.current?.setAttribute("d", "M0 14L28 14"); return; }
    let raf = 0;
    const draw = (now: number) => { raf = requestAnimationFrame(draw); let d = "M0 14"; for (let i = 0; i <= 28; i++) d += `L${i} ${(14 + Math.sin(i * 0.55 + now / 150) * 5 * Math.sin((i / 28) * Math.PI)).toFixed(1)}`; wave.current?.setAttribute("d", d); };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  return (
    <button type="button" className="nt-sound nx-sound" onClick={flip} aria-pressed={on} aria-keyshortcuts="M">
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden><path ref={wave} d="M0 14L28 14" fill="none" stroke="#fff" strokeWidth="1.2" /></svg>{on ? "Mute" : "Unmute"}
    </button>
  );
}
