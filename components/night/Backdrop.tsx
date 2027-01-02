"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import type { NightScene } from "@/lib/night/scene";

/** Each page stands at its own spot in the same valley: how far round the camera walks, and where the mark sits. */
const VIEW: Record<string, { yaw: number; side: number }> = {
  "/work": { yaw: 0.24, side: 2.1 }, "/about": { yaw: -0.3, side: 2 }, "/services": { yaw: 0.42, side: 2.1 },
  "/contact": { yaw: -0.12, side: 2.2 }, "/hire": { yaw: -0.44, side: 2 }, "/2027": { yaw: 0.12, side: 2.1 },
};

/** The night valley behind every inner page: full on the first screen, gone while you read, back behind the footer. */
export function Backdrop() {
  const path = usePathname();
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef({ yaw: 0, side: 2, fresh: 0, photo: false });
  useEffect(() => {
    const photo = path.startsWith("/work/"); // case studies open on their own photo instead
    view.current = { ...(VIEW[path] ?? { yaw: 0, side: 2 }), fresh: performance.now() + 250, photo };
  }, [path]);

  useEffect(() => {
    const c = canvas.current!, wrap = c.parentElement!, still = prefersReducedMotion();
    const small = innerWidth < 760, t0 = performance.now();
    let scene: NightScene | null = null, raf = 0, alive = true, prev = t0, mx = 0, my = 0, tx = 0, ty = 0, slow = 0, lite = false, key = "";
    const size = () => { scene?.resize(wrap.clientWidth, wrap.clientHeight); key = ""; };
    const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
      if (!scene || document.hidden) return;
      const v = view.current, vh = innerHeight, y = scrollY;
      mx += (tx - mx) * Math.min(1, dt * 3); my += (ty - my) * Math.min(1, dt * 3);
      const hero = Math.min(1, y / vh), foot = document.querySelector(".nf");
      const end = foot ? Math.min(1, Math.max(0, 1 - (foot.getBoundingClientRect().bottom - vh) / (vh * 1.1))) : 0;
      const light = Math.max(v.photo ? 0 : 1 - hero, end * end);
      wrap.style.opacity = Math.min(1, light * 1.5).toFixed(3);
      wrap.style.visibility = light > 0.012 ? "visible" : "hidden";
      if (light <= 0.012) return;
      const k = `${hero.toFixed(3)}${end.toFixed(3)}${v.yaw}`;
      if (still && k === key) return;
      key = k;
      const e = end * end * (3 - 2 * end);
      scene.render({ t: still ? 4 : (now - t0) / 1000, intro: still ? 1 : Math.min(1, Math.max(0, (now - v.fresh) / 2200)), hero, end, light, mx: still ? 0 : mx, my: still ? 0 : my, yaw: v.yaw * (1 - e), side: v.side * (1 - e) });
      if (!lite && now - t0 > 4000) { slow = dt > 0.045 ? slow + dt : Math.max(0, slow - dt); if (slow > 2.5) { lite = true; scene.setLite(true); size(); } } // slower machines drop the glow pass by themselves
    };
    (async () => {
      try {
        const { NightScene } = await import("@/lib/night/scene");
        if (!alive) return;
        scene = new NightScene(c, { small, dpr: small ? 1.25 : 1.5 }); size();
        wrap.dataset.on = "1";
      } catch { wrap.dataset.flat = "1"; }
    })();
    raf = requestAnimationFrame(loop);
    addEventListener("resize", size); addEventListener("pointermove", move);
    return () => { alive = false; cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move); scene?.dispose(); };
  }, []);
  return <div className="nt-stage nb" aria-hidden><canvas ref={canvas} /></div>;
}
