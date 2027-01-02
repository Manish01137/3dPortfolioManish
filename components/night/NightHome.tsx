"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, SplitText, fontsReady, prefersReducedMotion, isFinePointer } from "@/lib/gsap";
import { setReady } from "@/lib/ready";
import { site } from "@/content/site";
import { projects, featured, type Project } from "@/content/projects";
import { services } from "@/content/services";
import { approvedTestimonials, byline } from "@/content/testimonials";
import { education } from "@/content/resume";
import { Mark } from "./Mark";
import type { NightScene } from "@/lib/night/scene";
import type { Cloth } from "@/lib/night/cloth";
import { NightSound } from "@/lib/night/sound";
import "./night.css";

/** Desktop placement on the 12-column grid: [first col, last col + 1, row, aspect ratio, drop in vw, portrait?] */
type Slot = [number, number, number, number, number, boolean?];
const SLOTS: Slot[] = [[1, 8, 1, 1.6, 0], [9, 13, 1, 0.8, 12, true], [5, 13, 2, 1.6, 0], [1, 9, 3, 1.6, 0], [2, 9, 4, 1.6, 8], [10, 13, 4, 0.6, 0, true]];
const MORE_SLOTS: Slot[] = [[6, 13, 1, 1.6, 0], [1, 5, 1, 0.8, 10, true], [1, 9, 2, 1.6, 0], [5, 13, 3, 1.6, 0], [1, 8, 4, 1.6, 0], [9, 13, 4, 1, 10], [3, 11, 5, 1.6, 0]];
const rest = projects.filter((p) => !p.featured);
const wa = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hi Manish, I saw your portfolio and I'd like to talk about a project.")}`;
const degree = education[0];

function Case({ p, slot }: { p: Project; slot: Slot }) {
  const [a, b, row, ratio, drop, tall] = slot;
  const src = tall ? p.mobile : p.cover;
  return (
    <figure className="nt-frame" data-tall={tall || undefined} style={{ "--a": a, "--b": b, "--row": row, "--ratio": ratio, "--drop": drop } as React.CSSProperties}>
      <Link href={`/work/${p.slug}`} className="nt-box" data-cloth-host data-dot="+" aria-label={`View case: ${p.title}`}>
        <span className="nt-img" data-cloth={src} data-fit={tall ? "top" : undefined}>
          <img src={src} alt={`${p.title} ${p.what}`} loading="lazy" decoding="async" style={tall ? { objectPosition: "top" } : undefined} />
        </span>
        <span className="nt-pill nt-view">View case <b aria-hidden>+</b></span>
      </Link>
      <figcaption className="nt-cap">{p.title} — {p.headline}</figcaption>
    </figure>
  );
}

function CopyEmail({ big }: { big?: boolean }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email); setDone(true); setTimeout(() => setDone(false), 1800); } catch { window.location.href = `mailto:${site.email}`; }
  };
  return big ? (
    <div className="nt-mail" data-in>
      <button type="button" onClick={copy} aria-label={`Copy ${site.email}`} data-dot="copy">{site.email}</button>
      <span className="nt-note" role="status">{done ? "Email address copied!" : ""}</span>
    </div>
  ) : (
    <button type="button" onClick={copy} className="nt-pill"><svg width="12" height="14" viewBox="0 0 12 14" aria-hidden><rect x="3.5" y=".5" width="8" height="10" rx="1.5" fill="none" stroke="#fff" /><rect y="3" width="8" height="11" rx="1.5" fill="#fff" /></svg><span aria-live="polite">{done ? "Email address copied!" : "Copy email address"}</span></button>
  );
}

export function NightHome() {
  const root = useRef<HTMLDivElement>(null);
  const sceneCanvas = useRef<HTMLCanvasElement>(null);
  const clothCanvas = useRef<HTMLCanvasElement>(null);
  const loader = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const wave = useRef<SVGPathElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const playBtn = useRef<HTMLButtonElement>(null);
  const cloth = useRef<Cloth | null>(null);
  const sound = useRef<NightSound | null>(null);
  const reelOpen = useRef(false);
  const setLite = useRef<(on: boolean) => void>(() => {});
  const [loaded, setLoaded] = useState(false);
  const [more, setMore] = useState(false);
  const [reel, setReel] = useState(false);
  const [audio, setAudio] = useState(false);
  const [slow, setSlow] = useState(false);
  const [quote, setQuote] = useState(0);

  const toggleSound = () => { sound.current ??= new NightSound(); setAudio(sound.current.toggle()); };

  // ── 3D scene, cloth and the single frame loop ──
  useEffect(() => {
    const el = root.current!;
    const still = prefersReducedMotion();
    let scene: NightScene | null = null, raf = 0, alive = true, lite = false;
    const started = performance.now();
    let introAt = 0, prev = started, shown = 0, goal = 20, mx = 0, my = 0, tx = 0, ty = 0, slowFor = 0;
    const small = window.innerWidth < 760;
    const wrap = sceneCanvas.current!.parentElement!;
    const contact = el.querySelector<HTMLElement>(".nt-contact")!;

    const size = () => {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      scene?.resize(w, h); cloth.current?.resize();
      drawn = false;
    };
    let drawn = false;
    const finish = () => {
      if (introAt || !alive) return;
      introAt = performance.now();
      try { localStorage.setItem("mb-pre", "1"); } catch {} // inner pages skip their own intro after this one
      setLoaded(true); setReady();
    };
    const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
      if (!introAt) {
        shown += (goal - shown) * Math.min(1, dt * 6);
        if (count.current) count.current.textContent = String(Math.round(shown));
        if (goal === 100 && shown > 99.4 && now - started > 900) finish();
      }
      if (reelOpen.current) return;
      const y = window.scrollY, vh = innerHeight;
      mx += (tx - mx) * Math.min(1, dt * 3); my += (ty - my) * Math.min(1, dt * 3);
      const hero = Math.min(1, y / vh);
      const end = Math.min(1, Math.max(0, 1 - (contact.getBoundingClientRect().top - vh * -0.35) / (vh * 1.1)));
      // full strength on the first screen, a faint ember behind the intro copy, back for the closing shot
      const ember = 0.16 * (1 - Math.min(1, Math.max(0, y / vh - 1.1)));
      const strength = Math.max(1 - hero, ember, end * end);
      wrap.style.opacity = Math.min(1, strength * 1.5).toFixed(3);
      const visible = strength > 0.012; // nothing is drawn while the gallery has the screen
      wrap.style.visibility = visible ? "visible" : "hidden";
      const intro = introAt ? Math.min(1, (now - introAt) / 2600) : 0;
      if (scene && introAt && visible && (!still || !drawn || hero !== lastHero || end !== lastEnd)) {
        scene.render({ t: still ? 4 : (now - started) / 1000, intro: still ? 1 : intro, hero, end, light: strength, mx: still ? 0 : mx, my: still ? 0 : my });
        drawn = true;
      }
      lastHero = hero; lastEnd = end;
      if (introAt) cloth.current?.frame((now - started) / 1000, dt, y);
      // offer the lighter version only after a sustained slow patch
      if (introAt && !lite && now - introAt > 4000 && !document.hidden) { slowFor = dt > 0.045 ? slowFor + dt : Math.max(0, slowFor - dt); if (slowFor > 3) { slowFor = -1e9; setSlow(true); } }
      if (wave.current && audioOn()) {
        let d = "M0 14"; for (let i = 0; i <= 28; i++) d += `L${i} ${(14 + Math.sin(i * 0.55 + now / 150) * 5 * Math.sin((i / 28) * Math.PI)).toFixed(1)}`;
        wave.current.setAttribute("d", d);
      }
    };
    let lastHero = -1, lastEnd = -1;
    const audioOn = () => !!sound.current?.on;

    setLite.current = (on) => { lite = on; scene?.setLite(on); if (on) { cloth.current?.dispose(); cloth.current = null; clothCanvas.current!.style.display = "none"; } size(); };

    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", move);
    const bail = setTimeout(() => { goal = 100; }, 9000); // never hold the page hostage to the GPU
    (async () => {
      try {
        const [{ NightScene }, { Cloth }] = await Promise.all([import("@/lib/night/scene"), import("@/lib/night/cloth")]);
        if (!alive) return;
        goal = 60;
        await new Promise((r) => setTimeout(r, 60));
        scene = new NightScene(sceneCanvas.current!, { small, dpr: small ? 1.25 : 1.5 });
        size();
        scene.render({ t: 0, intro: 0, hero: 0, end: 0, mx: 0, my: 0 }); // compile shaders behind the loader
        goal = 85;
        if (!still) { cloth.current = new Cloth(clothCanvas.current!); cloth.current.scan(el); }
      } catch { el.dataset.flat = "1"; }
      goal = 100;
    })();
    return () => {
      alive = false; cancelAnimationFrame(raf); clearTimeout(bail);
      window.removeEventListener("resize", size); window.removeEventListener("pointermove", move);
      scene?.dispose(); cloth.current?.dispose(); cloth.current = null; sound.current?.dispose();
    };
  }, []);

  // ── Copy rises in line by line ──
  useEffect(() => {
    if (!loaded) return;
    const el = root.current!;
    if (prefersReducedMotion()) { el.dataset.on = "1"; return; }
    let ctx: gsap.Context | undefined, alive = true;
    fontsReady().then(() => {
      if (!alive) return;
      ctx = gsap.context(() => {
        gsap.fromTo(".nt-words span, .nt-scroll, .nt-play > *", { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.4, ease: "power3.out", stagger: 0.09, delay: 1.1 });
        gsap.to(".nt-hero", { autoAlpha: 0, y: -40, ease: "none", scrollTrigger: { start: 0, end: () => innerHeight * 0.5, scrub: true } });
        gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((n) => {
          SplitText.create(n, { type: "lines", autoSplit: true, aria: "none", onSplit: (s) => gsap.from(s.lines, { y: 60, autoAlpha: 0, duration: 1.1, ease: "power3.out", stagger: 0.085, scrollTrigger: { trigger: n, start: "top 86%", once: true } }) });
        });
        gsap.utils.toArray<HTMLElement>("[data-in]").forEach((n) => gsap.from(n, { y: 60, autoAlpha: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: n, start: "top 94%", once: true } }));
      }, el);
      el.dataset.on = "1";
      ScrollTrigger.refresh();
    });
    return () => { alive = false; ctx?.revert(); };
  }, [loaded]);

  useEffect(() => { if (more) { cloth.current?.scan(root.current!); ScrollTrigger.refresh(); } }, [more]);

  // ── White dot cursor, and project stills that follow it over "brands" ──
  useEffect(() => {
    if (!isFinePointer()) return;
    const el = root.current!, dot = el.querySelector<HTMLElement>(".nt-dot")!, peek = el.querySelector<HTMLElement>(".nt-peek")!;
    const x = gsap.quickTo(dot, "x", { duration: 0.16, ease: "power3" }), y = gsap.quickTo(dot, "y", { duration: 0.16, ease: "power3" });
    const px = gsap.quickTo(peek, "x", { duration: 0.7, ease: "power3" }), py = gsap.quickTo(peek, "y", { duration: 0.7, ease: "power3" });
    let timer = 0, i = 0;
    const move = (e: PointerEvent) => {
      x(e.clientX); y(e.clientY); px(e.clientX); py(e.clientY); dot.dataset.on = "1";
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-dot],a,button");
      const label = t?.dataset.dot ?? "";
      if (dot.dataset.label !== label) { dot.dataset.label = label; dot.firstElementChild!.textContent = label; }
      dot.dataset.small = t && !label ? "1" : "";
    };
    const out = () => { dot.dataset.on = ""; };
    const brands = el.querySelector<HTMLElement>(".nt-brands")!;
    const show = () => { const imgs = peek.children; const step = () => { [...imgs].forEach((n, k) => ((n as HTMLElement).dataset.on = k === i % imgs.length ? "1" : "")); sound.current?.bell([440, 554.4, 659.3, 740, 880, 987.8][i % 6]!, 0.04); i++; }; step(); timer = window.setInterval(step, 620); };
    const hide = () => { clearInterval(timer); [...peek.children].forEach((n) => ((n as HTMLElement).dataset.on = "")); };
    window.addEventListener("pointermove", move); document.documentElement.addEventListener("mouseleave", out);
    brands.addEventListener("pointerenter", show); brands.addEventListener("pointerleave", hide);
    return () => { clearInterval(timer); window.removeEventListener("pointermove", move); document.documentElement.removeEventListener("mouseleave", out); brands.removeEventListener("pointerenter", show); brands.removeEventListener("pointerleave", hide); };
  }, []);

  // ── Header swaps to the availability pill once you leave the first screen; M toggles sound ──
  useEffect(() => {
    const el = root.current!;
    const on = () => { el.dataset.past = window.scrollY > innerHeight * 0.35 ? "1" : ""; };
    const key = (e: KeyboardEvent) => { if (e.key.toLowerCase() === "m" && !e.metaKey && !e.ctrlKey && !(e.target as HTMLElement).closest("input,textarea")) toggleSound(); };
    on(); window.addEventListener("scroll", on, { passive: true }); window.addEventListener("keydown", key);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("keydown", key); };
  }, []);

  // ── Reel ──
  useEffect(() => {
    reelOpen.current = reel;
    const v = video.current!;
    if (!reel) { v.pause(); return; }
    const wasOn = sound.current?.on;
    if (wasOn) setAudio(sound.current!.toggle());
    window.__lenis?.stop();
    v.currentTime = 0; v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    closeBtn.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setReel(false); };
    window.addEventListener("keydown", key);
    const back = playBtn.current;
    return () => { window.removeEventListener("keydown", key); window.__lenis?.start(); back?.focus({ preventScroll: true }); };
  }, [reel]);

  const q = approvedTestimonials[quote % approvedTestimonials.length]!;
  const turn = (d: number) => setQuote((v) => (v + d + approvedTestimonials.length) % approvedTestimonials.length);

  return (
    <div ref={root} className="nt" data-loaded={loaded || undefined}>
      <noscript><style>{`.nt-load{display:none!important}.nt-words span,.nt-play>*{visibility:visible!important}`}</style></noscript>
      <div className="nt-stage" aria-hidden><canvas ref={sceneCanvas} /></div>
      <canvas ref={clothCanvas} className="nt-cloth" aria-hidden />

      <div ref={loader} className="nt-load" aria-hidden={loaded}>
        <span className="nt-xs">Loading</span>
        <Mark className="nt-load-mark" />
        <span className="nt-xs" ref={count}>0</span>
        <button type="button" onClick={toggleSound} tabIndex={loaded ? -1 : 0}>{audio ? "Sound is on" : "Click to enable sound"}</button>
      </div>

      <header className="nt-head">
        <Link href="/" className="nt-logo" aria-label="Manish Beniwal, home"><Mark /><span>Manish Beniwal</span></Link>
        <nav aria-label="Main">
          <Link href="/work">Work</Link><Link href="/about">About</Link><Link href="/services">Services</Link><Link href="/contact">Contact</Link>
        </nav>
        <Link href="/contact" className="nt-pill nt-avail"><i aria-hidden />{site.availability.split(" — ")[0]}</Link>
      </header>

      <button type="button" className="nt-sound" onClick={toggleSound} aria-pressed={audio} aria-keyshortcuts="M">
        {audio ? "Mute" : "Unmute"}<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden><path ref={wave} d="M0 14L28 14" fill="none" stroke="#fff" strokeWidth="1.2" /></svg>
      </button>
      {slow && <button type="button" className="nt-pill nt-slow" onClick={() => { setLite.current(true); setSlow(false); }}>Reduce effects?</button>}

      <section className="nt-hero">
        <h1 className="sr-only">Manish Beniwal, {site.tagline}</h1>
        <button ref={playBtn} type="button" className="nt-play" onClick={() => setReel(true)} aria-label="Play reel"><span>Play</span><span className="nt-circle"><svg width="12" height="14" viewBox="0 0 12 14" aria-hidden><path d="M1 1.2v11.6L11 7z" fill="none" stroke="#fff" strokeLinejoin="round" /></svg></span><span>Reel</span></button>
        <p className="nt-words"><span>Websites</span><span>Stores</span><span>AI tools</span><span>Growth</span></p>
        <p className="nt-scroll" aria-hidden>Scroll<i /></p>
      </section>

      <section className="nt-about" id="about">
        <h2 className="sr-only">About</h2>
        <p className="nt-l" data-lines>I’m Manish, a developer-founder who builds premium websites, e-commerce stores and AI-powered tools. Since {site.since} I’ve shipped {site.projectsShipped} projects with a team of 6+ specialists, for brands in India, UAE, Australia, the US and UK.</p>
      </section>

      <section className="nt-side">
        <h2 className="nt-eye" data-in>Growing brands</h2>
        <p className="nt-m" data-in>I build for growing <a href="#work" className="nt-u nt-brands">brands</a> in {site.countries.length} countries. Veloura Jewels saw <Link href="/work/veloura-jewels" className="nt-u">+55% online sales</Link> in Q1 with the store I built for them.</p>
      </section>

      <section className="nt-work" id="work">
        <div className="nt-title">
          <p className="nt-eye nt-bullet" data-in>Featured</p>
          <h2 data-lines>Selected work</h2>
          <p className="nt-desc" data-in>A few recent builds, start to finish. Open a case for the brief, the build and the results.</p>
        </div>
        <div className="nt-grid">{featured.slice(0, 6).map((p, i) => <Case key={p.slug} p={p} slot={SLOTS[i]!} />)}</div>
        {more
          ? <div className="nt-grid nt-grid-more">{rest.map((p, i) => <Case key={p.slug} p={p} slot={MORE_SLOTS[i % MORE_SLOTS.length]!} />)}</div>
          : <div className="nt-more"><button type="button" className="nt-pill" onClick={() => setMore(true)}><i className="nt-white" aria-hidden />Show more work</button></div>}
      </section>

      <section className="nt-block nt-right nt-quote" aria-label="What clients say">
        <h2 className="nt-eye" data-in>In their own words</h2>
        <div data-in>
          <blockquote key={quote} className="nt-m" aria-live="polite"><p>{q.quote}</p><footer>{q.name} — {byline(q)}</footer></blockquote>
          <p className="nt-turn"><button type="button" className="nt-pill" onClick={() => turn(-1)} aria-label="Previous quote">←</button><button type="button" className="nt-pill" onClick={() => turn(1)} aria-label="Next quote">→</button><span>{quote + 1} / {approvedTestimonials.length}</span></p>
        </div>
      </section>

      <section className="nt-block">
        <h2 className="nt-eye" data-in>Working together</h2>
        <p className="nt-l" data-lines>Most websites ship in two to four weeks. First we map your goals, audience and competitors. Then you review real screens, not abstract mood boards. Then comes fast, SEO-ready code, rigorous QA and a smooth launch.</p>
      </section>
      <section className="nt-block nt-right">
        <p className="nt-l" data-lines>You get a fixed quote before any work starts, a weekly update at every step, and support after launch: fixes, updates and new features.</p>
        <p className="nt-btns" data-in><CopyEmail /><a className="nt-pill" href={wa} target="_blank" rel="noopener noreferrer">WhatsApp me</a></p>
      </section>

      <section className="nt-contact" id="contact">
        <div className="nt-card">
          <span className="nt-photo" data-cloth-host><span className="nt-img" data-cloth="/me-portrait.webp" data-gray="1"><img src="/me-portrait.webp" alt="Portrait of Manish Beniwal" loading="lazy" /></span></span>
          <div>
            <h2 className="nt-eye" data-in>What I do</h2>
            <ul data-in>{services.map((s) => <li key={s.n}><Link href="/services">{s.title}</Link></li>)}</ul>
            <p className="nt-bg" data-in>Founder and lead developer since {site.since}. {degree ? `${degree.title}, ${degree.org}.` : ""}</p>
          </div>
        </div>
        <div>
          <h2 className="sr-only">Get in touch</h2>
          <CopyEmail big />
          <p className="nt-meta" data-in>
            {site.socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
            <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>
            <span><i aria-hidden />{site.availability}</span>
          </p>
        </div>
        <footer className="nt-legal"><span>© 2027 {site.name}</span><span>{site.location}</span><Link href="/hire">Hiring?</Link></footer>
      </section>

      <div className="nt-peek" aria-hidden>{featured.map((p) => <img key={p.slug} src={p.cover} alt="" loading="lazy" />)}</div>
      <div className="nt-dot" aria-hidden><b /></div>

      <div className="nt-reel" data-open={reel || undefined} role="dialog" aria-modal="true" aria-label="Showreel" aria-hidden={!reel} inert={!reel}>
        <video ref={video} src={reel || loaded ? "/reel.mp4" : undefined} poster="/reel-poster.jpg" preload="none" playsInline controls={reel} onEnded={() => setReel(false)} />
        <button ref={closeBtn} type="button" className="nt-pill" onClick={() => setReel(false)}>Close <b aria-hidden>×</b></button>
      </div>
    </div>
  );
}
