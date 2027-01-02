"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, fontsReady, prefersReducedMotion } from "@/lib/gsap";
import { whenReady } from "@/lib/ready";
import { getProject } from "@/content/projects";
import type { NightScene } from "@/lib/night/scene";
import type { Cloth } from "@/lib/night/cloth";

/** Each page stands at its own spot in the same valley: how far round the camera walks, and where the mark sits. */
const VIEW: Record<string, { yaw: number; side: number }> = {
  "/work": { yaw: 0.24, side: 2.1 }, "/about": { yaw: -0.3, side: 2 }, "/services": { yaw: 0.42, side: 2.1 },
  "/contact": { yaw: -0.12, side: 2.2 }, "/hire": { yaw: -0.44, side: 2 }, "/2027": { yaw: 0.12, side: 2.1 },
};
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * What the home page runs for itself, for every other page:
 *  - the night valley: full on the first screen, back behind any `[data-night="side"]` section (the camera walks round
 *    the mark as you scroll through it; `data-dim` sets its strength) and behind the footer;
 *  - the cloth canvas for `[data-cloth]` images;
 *  - copy that rises in: `[data-lines]` line by line, `[data-in]` as a block, `[data-drift="±1"]` sliding with the scroll.
 */
export function Backdrop() {
  const path = usePathname();
  const canvas = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<HTMLCanvasElement>(null);
  const cloth = useRef<Cloth | null>(null);
  const view = useRef<{ yaw: number; side: number; fresh: number; photo: boolean; tint?: string; spots: HTMLElement[] }>({ yaw: 0, side: 2, fresh: 0, photo: false, spots: [] });

  useEffect(() => {
    const project = path.startsWith("/work/") ? getProject(path.split("/")[2]!) : undefined; // case studies open on their own photo
    view.current = { ...(VIEW[path] ?? { yaw: 0.1, side: 2 }), fresh: performance.now() + 250, photo: !!project, tint: project?.brand.glow, spots: [...document.querySelectorAll<HTMLElement>("#main [data-night]")] };
    cloth.current?.scan(document.body);
    if (prefersReducedMotion()) return;
    const main = document.getElementById("main")!;
    let ctx: gsap.Context | undefined, alive = true;
    const off = whenReady(() => fontsReady().then(() => {
      if (!alive) return;
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("#main [data-lines]").forEach((n) => {
          SplitText.create(n, { type: "lines", autoSplit: true, aria: "none", onSplit: (s) => gsap.from(s.lines, { y: 60, autoAlpha: 0, duration: 1.1, ease: "power3.out", stagger: 0.085, scrollTrigger: { trigger: n, start: "top 88%", once: true } }) });
        });
        gsap.utils.toArray<HTMLElement>("#main [data-in]").forEach((n) => gsap.from(n, { y: 60, autoAlpha: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: n, start: "top 94%", once: true } }));
        gsap.utils.toArray<HTMLElement>("#main [data-drift]").forEach((n) => { const d = Number(n.dataset.drift) * (innerWidth < 760 ? 0.35 : 1); gsap.fromTo(n, { xPercent: d * 9 }, { xPercent: d * -3, ease: "none", scrollTrigger: { trigger: n, start: "top bottom", end: "bottom top", scrub: 0.6 } }); });
      }, main);
      ScrollTrigger.refresh();
    }));
    return () => { alive = false; off(); ctx?.revert(); };
  }, [path]);

  useEffect(() => {
    const c = canvas.current!, wrap = c.parentElement!, still = prefersReducedMotion();
    const small = innerWidth < 760, t0 = performance.now();
    let scene: NightScene | null = null, raf = 0, alive = true, prev = t0, mx = 0, my = 0, tx = 0, ty = 0, slow = 0, lite = false, key = "";
    const size = () => { scene?.resize(wrap.clientWidth, wrap.clientHeight); cloth.current?.resize(); key = ""; };
    const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; };
    const scan = () => cloth.current?.scan(document.body);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
      if (document.hidden) return;
      cloth.current?.frame((now - t0) / 1000, dt, scrollY);
      if (!scene) return;
      const v = view.current, vh = innerHeight, y = scrollY, tall = innerWidth < innerHeight;
      mx += (tx - mx) * Math.min(1, dt * 3); my += (ty - my) * Math.min(1, dt * 3);
      const first = clamp01(y / vh), foot = document.querySelector(".nf");
      const end = foot ? clamp01(1 - (foot.getBoundingClientRect().bottom - vh) / (vh * 1.1)) : 0;
      let light = v.photo ? 0 : Math.max(1 - first, 0.16 * (1 - clamp01(y / vh - 1.1))), hero = first, yaw = v.yaw, side = v.side, e = 0;
      for (const n of v.spots) {
        const b = n.getBoundingClientRect(), on = clamp01(Math.min(vh - b.top, b.bottom) / (vh * 0.75));
        const l = on * on * Number(n.dataset.dim ?? 0.9) * (tall ? 0.6 : 1);
        if (l <= light) continue;
        light = l; hero = 0; side = Number(n.dataset.night); // the strongest shot holds the camera
        yaw = v.yaw - 0.5 * Math.sign(side || 1) * ((vh - b.top) / (vh + b.height) - 0.5) * 1.6;
      }
      if (end * end > light) { light = end * end; e = end * end * (3 - 2 * end); hero = 1; yaw = v.yaw * (1 - e); side = 0; }
      wrap.style.opacity = Math.min(1, light * 1.5).toFixed(3);
      wrap.style.visibility = light > 0.012 ? "visible" : "hidden";
      if (light <= 0.012) return;
      const k = `${light.toFixed(3)}${hero.toFixed(3)}${e.toFixed(3)}${yaw.toFixed(3)}`;
      if (still && k === key) return;
      key = k;
      scene.render({ t: still ? 4 : (now - t0) / 1000, intro: still ? 1 : clamp01((now - v.fresh) / 2200), hero, end: e, light, mx: still ? 0 : mx, my: still ? 0 : my, yaw, side, tint: e > 0 ? undefined : v.tint });
      if (!lite && now - t0 > 4000) { slow = dt > 0.045 ? slow + dt : Math.max(0, slow - dt); if (slow > 2.5) { lite = true; scene.setLite(true); size(); } } // slower machines drop the glow pass by themselves
    };
    (async () => {
      try {
        const [{ NightScene }, { Cloth }] = await Promise.all([import("@/lib/night/scene"), import("@/lib/night/cloth")]);
        if (!alive) return;
        if (!still) { cloth.current = new Cloth(sheet.current!); scan(); }
        scene = new NightScene(c, { small, dpr: small ? 1.25 : 1.5 }); size();
        wrap.dataset.on = "1";
      } catch { wrap.dataset.flat = "1"; }
    })();
    raf = requestAnimationFrame(loop);
    addEventListener("resize", size); addEventListener("pointermove", move); addEventListener("night:scan", scan);
    return () => { alive = false; cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move); removeEventListener("night:scan", scan); scene?.dispose(); cloth.current?.dispose(); cloth.current = null; };
  }, []);
  return (
    <>
      <div className="nt-stage nb" aria-hidden><canvas ref={canvas} /></div>
      <canvas ref={sheet} className="nt-cloth" aria-hidden />
    </>
  );
}
