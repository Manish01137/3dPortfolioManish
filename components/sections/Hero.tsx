"use client";
import Image from "next/image";
import { Fragment, useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, isFinePointer, prefersReducedMotion, fontsReady, SCRUB } from "@/lib/gsap";
import { whenReady } from "@/lib/ready";
import { Button } from "../ui/Button";
import { CircularBadge } from "../ui/CircularBadge";
import { site } from "@/content/site";
import { getProject } from "@/content/projects";
import { NightSky } from "../seasonal/NightSky";
import { NY_WEEK_END, useBefore } from "@/lib/season";

// Real screenshots only (sites that rendered), mixing desktop + mobile captures.
const shots = [
  ["veloura-jewels", "cover"], ["joinetra", "cover"], ["indicolas", "cover"], ["zevolution", "cover"],
  ["mershiltech", "cover"], ["staylia-dxb", "cover"], ["joinetra", "mobile"], ["zeqon", "cover"],
  ["go-everywhere-trips", "cover"], ["glowrithm-media", "cover"], ["veloura-jewels", "mobile"], ["quick-solutions", "cover"],
].map(([slug, kind]) => {
  const p = getProject(slug)!;
  return { src: kind === "cover" ? p.cover : p.mobile, alt: `${p.title} ${kind === "cover" ? "desktop" : "mobile"} screenshot`, portrait: kind === "mobile", title: p.title, line: p.headline };
});

// Where each card sits in the tunnel (vw / vh offsets from centre). Kept off the centre line so the name stays readable.
const spots = [
  [-30, -20], [31, -22], [-34, 22], [30, 24], [-10, -34], [12, 33],
  [-42, 0], [41, 2], [-20, 34], [22, -36], [-5, 36], [6, -32],
];

// The name, pre-split into letters on the server (stagger index runs across both lines).
const NAME = ["Manish", "Beniwal"].reduce<{ text: string; start: number }[]>((acc, text) => [...acc, { text, start: acc.reduce((n, w) => n + w.text.length, 0) }], []);

// Cards dropped below 768px: the far-left/right ones sit mostly off a phone screen anyway.
const MOBILE_SKIP = new Set([6, 7, 10, 11]);

const PERSPECTIVE = 900; // px, viewing distance
const DEPTH = 3800; // spacing of the tunnel
const TRAVEL = DEPTH + 1100; // how far cards travel over the pinned scroll

export function Hero() {
  // New Year week: the hero turns into a midnight sky (dark theme for this section only), then goes back by itself.
  const night = useBefore(NY_WEEK_END);
  useEffect(() => { window.dispatchEvent(new Event("scroll")); }, [night]); // let the header re-check what is behind it
  const root = useRef<HTMLElement>(null);

  useGSAP((_ctx, contextSafe) => {
    const section = root.current!;
    const reduce = prefersReducedMotion();
    const mobile = window.innerWidth < 768;
    // Phones/tablets: fewer cards, no idle float, and frames are drawn only when scroll/intro actually changes something.
    const lite = mobile || !isFinePointer();
    const all = gsap.utils.toArray<HTMLElement>(".h3d-card", section);
    const idx = all.map((_, i) => i).filter((i) => !(mobile && MOBILE_SKIP.has(i)));
    const cards = idx.map((i) => all[i]);
    const spread = mobile ? 1.25 : 1;
    const base = cards.map((_, i) => -300 - i * (DEPTH / cards.length));
    const state = { p: 0, intro: reduce ? 0 : 1, t: 0 };
    const shown = cards.map(() => ({ op: -1, vis: "" }));
    cards.forEach((c, k) => { c.style.zIndex = String(cards.length - k); }); // nearer cards on top
    // desktop hover: the hovered card eases forward (lift 0→1), scales up and goes fully opaque
    const lift = cards.map(() => 0);
    let hovered = -1;

    // The perspective is computed here and written as plain 2D transforms: the browser only slides and scales
    // ready-made layers (no re-drawing while scrolling), and Safari renders it the same as Chrome.
    const look = { ry: 0, rx: 0 }; // mouse tilt of the whole world, in degrees
    // Plain style writes (no per-frame gsap.set parsing); opacity/visibility only touched when they change.
    const render = () => {
      const vw = window.innerWidth / 100, vh = window.innerHeight / 100;
      const a = (look.ry * Math.PI) / 180, b = (look.rx * Math.PI) / 180;
      const sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
      cards.forEach((c, k) => {
        const i = idx[k];
        const z = base[k] + state.p * TRAVEL - state.intro * 1600;
        const op = z < -3300 ? Math.max(0, (z + 4300) / 1000) : z > 450 ? Math.max(0, 1 - (z - 450) / 300) : 1;
        const bob = reduce || lite ? 0 : Math.sin(state.t * 0.6 + i) * 8;
        lift[k] += ((hovered === k ? 1 : 0) - lift[k]) * 0.14;
        if (lift[k] < 0.001) lift[k] = 0;
        const l = lift[k];
        const X = spots[i][0] * vw * spread, Y = spots[i][1] * vh * spread + bob, Z = z + l * 260;
        // rotate the point with the world (Y axis, then X axis), then project it
        const x1 = X * ca + Z * sa, z1 = -X * sa + Z * ca;
        const y2 = Y * cb - z1 * sb, z2 = Y * sb + z1 * cb;
        const f = PERSPECTIVE / Math.max(80, PERSPECTIVE - z2);
        const shownOp = op > 0.01 ? Math.max(op, l) : op;
        if (shownOp > 0.01) c.style.transform = `translate3d(${(x1 * f).toFixed(2)}px,${(y2 * f).toFixed(2)}px,0) translate(-50%,-50%) scale(${(f * (1 + l * 0.12)).toFixed(4)})`;
        const s = shown[k], vis = shownOp <= 0.01 ? "hidden" : "visible";
        if (Math.abs(s.op - shownOp) > 0.004) { c.style.opacity = shownOp.toFixed(3); s.op = shownOp; }
        if (s.vis !== vis) { c.style.visibility = vis; s.vis = vis; }
      });
    };
    render();

    if (reduce) return;

    // desktop: idle float + render loop while the hero is on screen (lite devices render on demand instead)
    const tick = (time: number) => { state.t = time; render(); };
    if (!lite) ScrollTrigger.create({
      trigger: section, start: "top bottom", end: "bottom top",
      onToggle: (s) => (s.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
    });
    const onDemand = lite ? render : undefined;
    if (lite) window.addEventListener("resize", render);

    // desktop hover on a screenshot: bring it forward and show its project name + result line
    const enter = (e: PointerEvent) => { hovered = cards.indexOf(e.currentTarget as HTMLElement); cards.forEach((c, k) => { c.toggleAttribute("data-lit", k === hovered); c.style.zIndex = k === hovered ? "50" : String(cards.length - k); }); };
    const leave = (e: PointerEvent) => { if (cards.indexOf(e.currentTarget as HTMLElement) === hovered) { hovered = -1; cards.forEach((c, k) => { c.removeAttribute("data-lit"); c.style.zIndex = String(cards.length - k); }); } };
    if (!lite) cards.forEach((c) => { c.addEventListener("pointerenter", enter); c.addEventListener("pointerleave", leave); });

    // mouse → rotate the whole 3D world
    let move: ((e: PointerEvent) => void) | undefined;
    if (isFinePointer()) {
      const ry = gsap.quickTo(look, "ry", { duration: 1.4, ease: "power3" });
      const rx = gsap.quickTo(look, "rx", { duration: 1.4, ease: "power3" });
      move = (e: PointerEvent) => { ry((e.clientX / innerWidth - 0.5) * 14); rx(-(e.clientY / innerHeight - 0.5) * 10); };
      section.addEventListener("pointermove", move);
    }

    // The name's letters are split on the server. Each letter is two spans: the inner one rises in via CSS
    // (globals.css → .hero-char-in) so the heading paints with the first frame instead of waiting for JS;
    // GSAP only ever moves the outer one (scroll exit), so the two never read each other's transforms.
    const chars = gsap.utils.toArray<HTMLElement>(".hero-char", section);
    // The letters' entrance is a CSS animation (it runs before JS loads). But the scroll pin below moves this
    // section in the DOM, and moving an element restarts its CSS animations, which would blank the name.
    // So hand each letter over to a script animation at exactly the same point: those survive DOM moves.
    const inners = chars.map((c) => c.firstElementChild as HTMLElement);
    inners.forEach((el) => {
      const css = el.getAnimations()[0];
      const at = typeof css?.currentTime === "number" ? css.currentTime : null;
      const timing = css?.effect?.getComputedTiming();
      el.style.animation = "none"; // stop the CSS version
      if (at == null || !timing || css?.playState === "finished") return; // already done (or none): leave it at rest
      const handoff = el.animate(
        [{ opacity: 0, transform: "translateY(60%) rotateX(-90deg)" }, { opacity: 1, transform: "none" }],
        { duration: Number(timing.duration), delay: Number(timing.delay), easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" },
      );
      handoff.currentTime = at;
    });

    let outro: SplitText | undefined;
    let off = () => {};
    let cancelled = false;
    // Everything created after the await must join the GSAP context (contextSafe),
    // otherwise the scroll pin is never reverted and React crashes on navigation.
    fontsReady().then(contextSafe!(() => {
      if (cancelled) return;
      outro = SplitText.create(section.querySelector(".hero-outro p")!, { type: "words", wordsClass: "inline-block", aria: "none" });
      gsap.set(outro.words, { opacity: 0, y: 30, rotationX: -60 });
      section.querySelector<HTMLElement>(".hero-outro")!.style.opacity = "1";

      // entrance (after the preloader)
      off = whenReady(contextSafe!(() => {
        gsap.to(state, { intro: 0, duration: 2.2, ease: "expo.out", onUpdate: onDemand });
        // On a slow phone the (CSS) preloader may have cleared well before JS arrived, so this text has already
        // been on screen: don't blank it and fade it back in.
        if (performance.now() < 1500) {
          gsap.fromTo(".hero-fade", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08, delay: 0.5, ease: "power3.out", overwrite: "auto" });
          // translate-only (never opacity 0) so the paragraph can register as LCP immediately
          gsap.fromTo(".hero-bottom", { y: 40 }, { y: 0, duration: 1.2, delay: 0.55, ease: "power3.out" });
        }
      }));

      // pinned fly-through: name breaks apart, cards rush past, tagline assembles
      // fromTo + immediateRender:false so this scrubbed exit never fights the entrance tween
      const exitChars = chars;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: section, start: "top top", end: "+=140%", pin: true, anticipatePin: 1, scrub: SCRUB(), refreshPriority: 1, onUpdate: (s) => { state.p = s.progress; onDemand?.(); } },
      });
      tl.fromTo(exitChars, { opacity: 1, z: 0, rotationX: 0, yPercent: 0 }, { opacity: 0, z: 400, rotationX: 70, yPercent: -40, stagger: { each: 0.02, from: "center" }, duration: 0.35, ease: "power2.in", immediateRender: false }, 0.02)
        .fromTo(".hero-fade, .hero-bottom", { opacity: 1 }, { opacity: 0, duration: 0.2, immediateRender: false }, 0.05)
        .to(outro.words, { opacity: 1, y: 0, rotationX: 0, stagger: 0.03, duration: 0.3, ease: "power3.out" }, 0.5)
        .to({}, { duration: 0.2 });
      ScrollTrigger.refresh();
    }));

    return () => {
      cancelled = true;
      off();
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", render);
      cards.forEach((c) => { c.removeEventListener("pointerenter", enter); c.removeEventListener("pointerleave", leave); });
      if (move) section.removeEventListener("pointermove", move);
      outro?.revert();
    };
  }, { scope: root });

  // The wrapper div keeps React's parent stable while ScrollTrigger wraps the section in a pin-spacer.
  return (
    <div>
    <section ref={root} className={`relative isolate h-[100svh] overflow-hidden ${night ? "theme-dark" : ""}`} aria-label="Introduction">
      {night && <NightSky />}
      {/* 3D tunnel of real project screenshots */}
      <div aria-hidden className="pointer-events-none absolute inset-0 isolate">
        <div className="pointer-events-none absolute inset-0">
          {shots.map((s, i) => (
            <div key={i} className={`h3d-card group pointer-events-auto invisible absolute will-change-transform left-1/2 top-1/2 overflow-hidden bg-elev ring-1 ring-line transition-shadow duration-300 md:ring-0 md:shadow-[0_40px_80px_-30px_rgba(0,0,0,.45)] data-[lit]:shadow-[0_60px_120px_-30px_rgba(0,0,0,.6)] ${MOBILE_SKIP.has(i) ? "max-md:hidden" : ""} ${s.portrait ? "aspect-[390/844] w-[22vw] sm:w-[12vw] lg:w-[9vw]" : "aspect-[16/10] w-[46vw] sm:w-[30vw] lg:w-[22vw]"} max-w-[400px]`}>
              <Image src={s.src} alt="" fill sizes="(max-width:768px) 46vw, 22vw" quality={60} className="object-cover object-top" priority={i < 2} />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-3 pb-2.5 pt-8 text-left text-white opacity-0 transition duration-300 group-data-[lit]:translate-y-0 group-data-[lit]:opacity-100 motion-reduce:transition-none">
                <p className="font-display text-sm font-semibold leading-tight">{s.title}</p>
                <p className="mono mt-0.5 text-[0.58rem] leading-snug text-white/80">{s.line}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* soft vignette so the name stays legible */}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 42% 30% at 50% 50%, color-mix(in srgb, var(--bg) 80%, transparent) 0%, color-mix(in srgb, var(--bg) 35%, transparent) 55%, transparent 100%)" }} />

      <div className="container-x pointer-events-none relative z-10 flex h-full w-full flex-col justify-between pb-6 pt-28">
        <div className="hero-fade flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <Image src="/me-avatar.jpg" alt="" aria-hidden width={56} height={56} priority className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-[var(--line)] sm:h-14 sm:w-14" />
            <p className="mono text-[0.66rem] text-muted sm:text-xs">[ Developer · E-commerce · AI tools ]<br />{site.intro}</p>
          </div>
          <p className="mono pointer-events-auto inline-flex items-center gap-3 rounded-full border border-line bg-bg/90 px-4 py-2">
            <span className="pulse-dot h-2 w-2 rounded-full bg-sig" aria-hidden />
            {site.availability}
          </p>
        </div>

        <div className="relative grid place-items-center text-center">
          {/* The name is in the H1 exactly once (the animated letters themselves, with a real space between the words).
              aria-label lets screen readers say it as one phrase instead of letter by letter. */}
          <h1 aria-label={site.name} className="hero-name h-hero persp-1000 !text-[clamp(3.6rem,15vw,15rem)] !leading-[0.86]">
            {NAME.map((word, w) => (
              <Fragment key={word.text}>
                {w > 0 && <>{" "}<br /></>}
                {[...word.text].map((c, k) => <span key={k} className="hero-char preserve-3d inline-block"><span className="hero-char-in inline-block" style={{ ["--i" as string]: word.start + k }}>{c}</span></span>)}
              </Fragment>
            ))}
          </h1>
          <div className="hero-outro persp-1000 absolute inset-x-0 top-1/2 -translate-y-1/2 opacity-0">
            <p className="mx-auto max-w-5xl font-display text-[clamp(2.2rem,6vw,5.75rem)] font-medium leading-[1] tracking-[-0.045em]">
              Websites, stores &amp; AI tools that actually <em className="font-normal text-sig-ink">grow</em> brands.
            </p>
          </div>
        </div>

        <div className="hero-bottom grid items-end gap-6 lg:grid-cols-12">
          <p className="max-w-md text-muted lg:col-span-5">{site.positioning}</p>
          <div className="pointer-events-auto flex flex-wrap gap-3 lg:col-span-4 lg:justify-center">
            <Button href="/contact" variant="solid">Start a project</Button>
            <Button href="#work">See the work ↓</Button>
          </div>
          <div className="hidden items-end justify-end gap-6 lg:col-span-3 lg:flex">
            <span className="mono text-muted">Scroll to explore</span>
            <CircularBadge size={104} />
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
