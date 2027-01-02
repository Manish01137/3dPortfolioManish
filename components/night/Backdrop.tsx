"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, fontsReady, isFinePointer, prefersReducedMotion } from "@/lib/gsap";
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
 *  - copy that rises in: `[data-lines]` line by line, `[data-in]` as a block, `[data-drift="±1"]` sliding with the scroll;
 *  - set pieces: .nx-expand (photo opens to full screen), .nx-deck (stacked panels), .nx-marq (two lines passing), [data-rise], [data-tilt].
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
          if (n.matches(".nx-title,.nx-name")) { // headings: letters swing up in 3D
            SplitText.create(n, { type: "words,chars", aria: "none", onSplit: (s) => gsap.from(s.chars, { yPercent: 70, rotateX: -95, autoAlpha: 0, transformPerspective: 700, transformOrigin: "50% 100% -30px", duration: 1.1, ease: "power4.out", stagger: { amount: 0.5 }, scrollTrigger: { trigger: n, start: "top 88%", once: true } }) });
            return;
          }
          if (n.matches(".nx-open .nt-l,[data-fill]")) { // statements: words light up as you read down
            SplitText.create(n, { type: "words", aria: "none", onSplit: (s) => gsap.fromTo(s.words, { opacity: 0.3 }, { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: n, start: "top 84%", end: "top 40%", scrub: 0.5 } }) });
            return;
          }
          SplitText.create(n, { type: "lines", autoSplit: true, aria: "none", onSplit: (s) => gsap.from(s.lines, { y: 60, autoAlpha: 0, duration: 1.1, ease: "power3.out", stagger: 0.085, scrollTrigger: { trigger: n, start: "top 88%", once: true } }) });
        });
        gsap.utils.toArray<HTMLElement>("#main [data-in]").forEach((n) => gsap.from(n, { y: 60, autoAlpha: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: n, start: "top 94%", once: true } }));
        gsap.utils.toArray<HTMLElement>("#main [data-drift]").forEach((n) => { const d = Number(n.dataset.drift) * (innerWidth < 760 ? 0.35 : 1); gsap.fromTo(n, { xPercent: d * 9 }, { xPercent: d * -3, ease: "none", scrollTrigger: { trigger: n, start: "top bottom", end: "bottom top", scrub: 0.6 } }); });
        gsap.utils.toArray<HTMLElement>("#main .nx-expand").forEach((n) => {
          const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: n, start: "top 70%", end: "bottom bottom", scrub: 0.5 } });
          tl.fromTo(n.querySelector(".nx-window"), { clipPath: innerWidth < 760 ? "inset(26% 14% round 22px)" : "inset(22% 30% round 28px)" }, { clipPath: "inset(0% 0% round 0px)", duration: 1 }, 0)
            .fromTo(n.querySelector("img"), { scale: 1.35 }, { scale: 1, duration: 1.3 }, 0);
          SplitText.create(n.querySelector(".nx-over"), { type: "words,chars", aria: "none", onSplit: (s) => tl.from(s.chars, { yPercent: 90, rotateX: -95, opacity: 0, transformPerspective: 700, duration: 0.25, stagger: { amount: 0.25 } }, 0.72) });
        });
        gsap.utils.toArray<HTMLElement>("#main .nx-deck>li").forEach((n, i, all) => {
          const card = n.firstElementChild!;
          gsap.fromTo(card.querySelector("img"), { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: n, start: "top bottom", end: "top top", scrub: true } });
          if (i < all.length - 1) gsap.fromTo(card, { scale: 1, rotateX: 0, filter: "brightness(1)" }, { scale: 0.86, rotateX: 9, filter: "brightness(.25)", transformPerspective: 1400, transformOrigin: "50% 0%", ease: "none", scrollTrigger: { trigger: all[i + 1], start: "top bottom", end: "top top", scrub: true } });
        });
        gsap.utils.toArray<HTMLElement>("#main .nx-marq p").forEach((n, i) => gsap.fromTo(n, { xPercent: i % 2 ? -38 : 0 }, { xPercent: i % 2 ? 0 : -38, ease: "none", scrollTrigger: { trigger: n.parentElement, start: "top bottom", end: "bottom top", scrub: 0.8 } }));
        gsap.utils.toArray<HTMLElement>("#main [data-rise]").forEach((n, i) => gsap.from(n, { y: innerWidth < 760 ? 90 : 160, rotateX: innerWidth < 760 ? -14 : -32, rotateY: innerWidth < 760 ? 0 : (i % 3 - 1) * -14, autoAlpha: 0, transformPerspective: 1200, duration: 1.4, delay: (i % 3) * 0.12, ease: "power4.out", clearProps: "transform", scrollTrigger: { trigger: n.parentElement, start: "top 82%", once: true } }));
      }, main);
      ScrollTrigger.refresh();
    }));
    return () => { alive = false; off(); ctx?.revert(); };
  }, [path]);

  // glass cards lean toward the pointer, with a light that follows it
  useEffect(() => {
    if (!isFinePointer() || prefersReducedMotion()) return;
    let at: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const n = (e.target as HTMLElement).closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (at && at !== n) { at.style.setProperty("--rx", "0deg"); at.style.setProperty("--ry", "0deg"); }
      at = n;
      if (!n) return;
      const b = n.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      n.style.setProperty("--rx", `${((0.5 - y) * 9).toFixed(2)}deg`); n.style.setProperty("--ry", `${((x - 0.5) * 11).toFixed(2)}deg`);
      n.style.setProperty("--lx", `${(x * 100).toFixed(1)}%`); n.style.setProperty("--ly", `${(y * 100).toFixed(1)}%`);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    const c = canvas.current!, wrap = c.parentElement!, still = prefersReducedMotion();
    const small = innerWidth < 760, t0 = performance.now();
    let scene: NightScene | null = null, raf = 0, alive = true, prev = t0, mx = 0, my = 0, tx = 0, ty = 0, slow = 0, lite = false, key = "", seen = false, lastY = -1;
    const size = () => { scene?.resize(wrap.clientWidth, wrap.clientHeight); cloth.current?.resize(); key = ""; };
    const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; seen = e.pointerType !== "touch"; };
    const gone = () => { seen = false; };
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
      // wherever the valley is not in shot, the camera looks down at its stones
      const q = clamp01((light - 0.06) / 0.34), floor = still ? 0 : 1 - q * q * (3 - 2 * q);
      if (!still) light = Math.max(light, 0.62 * floor - 0.2 * Math.sin(Math.PI * floor));
      wrap.style.opacity = Math.min(1, light * 1.65).toFixed(3);
      wrap.style.visibility = light > 0.012 ? "visible" : "hidden";
      if (light <= 0.012) return;
      const k = `${light.toFixed(3)}${hero.toFixed(3)}${e.toFixed(3)}${yaw.toFixed(3)}`;
      if (still ? k === key : floor === 1 && scene.calm && k === key && y === lastY && Math.abs(tx - mx) + Math.abs(ty - my) < 0.004) return;
      key = k; lastY = y;
      scene.render({ t: still ? 4 : (now - t0) / 1000, intro: still ? 1 : clamp01((now - v.fresh) / 2200), hero, end: e, light, mx: still ? 0 : mx, my: still ? 0 : my, yaw, side, floor, travel: y / vh, ptr: { x: tx, y: ty, on: seen && !still }, tint: e > 0 ? undefined : v.tint });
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
    addEventListener("resize", size); addEventListener("pointermove", move); addEventListener("night:scan", scan); document.documentElement.addEventListener("mouseleave", gone);
    return () => { alive = false; cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move); removeEventListener("night:scan", scan); document.documentElement.removeEventListener("mouseleave", gone); scene?.dispose(); cloth.current?.dispose(); cloth.current = null; };
  }, []);
  return (
    <>
      <div className="nt-stage nb" aria-hidden><canvas ref={canvas} /></div>
      <canvas ref={sheet} className="nt-cloth" aria-hidden />
    </>
  );
}
