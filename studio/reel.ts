// The showreel: one camera, one valley. Every frame is a pure function of time, so it renders frame by frame.
import * as THREE from "three";
import { NightScene } from "@/lib/night/scene";
import { projects } from "@/content/projects";
import { device } from "./devices";

export const ORDER = ["joinetra", "indicolas", "mershiltech", "veloura-jewels", "zevolution", "staylia-dxb", "go-everywhere-trips"];
const T0 = 4.8, STEP = 2.4, WALL = T0 + ORDER.length * STEP, END = WALL + 3.6, LEN = 30;
const cl = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const io = (v: number) => { v = cl(v); return v < 0.5 ? 16 * v ** 5 : 1 - Math.pow(-2 * v + 2, 5) / 2; };
const out = (v: number) => 1 - Math.pow(1 - cl(v), 5);
const inn = (v: number) => Math.pow(cl(v), 3);

type Pose = [x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number];
const lerp = (a: Pose, b: Pose, k: number) => a.map((v, i) => mix(v, b[i], k)) as Pose;
/** One shot: where the camera stands, and where the two devices come from, drift through and leave to. */
interface Shot { yaw: number; cam: [dist: number, y: number, look: number, dolly: number]; scr: [Pose, Pose, Pose, Pose]; ph: [Pose, Pose, Pose, Pose] }
const S: Shot[] = [
  // lid opens from flat, phone slides out from behind it
  { yaw: -0.18, cam: [5.5, 2.0, 2.05, -0.35], scr: [[0, 0.6, 0, -1.55, 0.1, 0, 1.05], [-0.25, 2.5, 0, -0.1, 0.34, -0.03, 1.05], [-0.25, 2.56, 0.1, -0.04, 0.2, -0.015, 1.05], [-2.6, 5, -2, 0.6, 1.3, 0.3, 1]], ph: [[0.2, 2.2, -0.6, 0, -0.6, 0, 0.9], [1.45, 2.2, 0.85, -0.02, -0.4, 0.05, 0.92], [1.52, 2.26, 0.95, -0.02, -0.22, 0.03, 0.92], [3.6, 3.4, 1.5, 0.3, -1.6, -0.4, 0.9]] },
  // phone leads, big and close, store behind it
  { yaw: 0.34, cam: [5.3, 2.2, 2.2, -0.3], scr: [[2.6, 1.4, -3.4, 0, -1.2, 0, 1], [0.45, 2.62, -0.7, -0.03, -0.32, 0.02, 1.15], [0.4, 2.62, -0.6, -0.03, -0.18, 0.01, 1.15], [0.6, -0.8, -2, -1.2, 0, 0, 1]], ph: [[-3.4, 2.6, 2.2, 0, 2.6, 0.3, 1.15], [-1.28, 2.66, 1.05, -0.04, 0.5, -0.05, 1.06], [-1.2, 2.68, 1.15, -0.04, 0.26, -0.03, 1.06], [-2.4, 5.2, 1, 0.5, -1.4, -0.3, 1]] },
  // glide along the glass, then pull back
  { yaw: -0.5, cam: [5.5, 1.7, 2.1, 0.2], scr: [[0.6, 2.3, 2.7, 0.06, 0.95, 0.04, 1.1], [-0.2, 2.5, 0.25, -0.02, 0.4, -0.02, 1.1], [-0.25, 2.5, 0.1, -0.02, 0.28, -0.01, 1.1], [3.5, 2.6, -1.5, 0, -1.5, 0.2, 1]], ph: [[2.8, 0.4, 1.4, -0.8, -1.4, 0.4, 0.9], [1.5, 2.14, 0.95, -0.02, -0.4, 0.04, 0.9], [1.52, 2.18, 1, -0.02, -0.24, 0.03, 0.9], [3.2, 4.4, 2, 0.6, 0.8, 0.3, 0.9]] },
  // both turn in like a jewel on a stand
  { yaw: 0.16, cam: [5.3, 2.3, 2.3, -0.4], scr: [[0.2, 2.6, -1, 0, -2.9, 0, 0.8], [0.3, 2.62, -0.1, -0.02, -0.36, 0.02, 1.08], [0.28, 2.62, 0, -0.02, -0.2, 0.01, 1.08], [0.2, 2.5, -4.5, 0, 1.6, 0, 0.7]], ph: [[-0.4, 2.3, 0.6, 0, 3.2, 0, 0.6], [-1.48, 2.5, 0.95, -0.02, 0.42, -0.04, 0.94], [-1.5, 2.52, 1.0, -0.02, 0.24, -0.02, 0.94], [-3.8, 2.2, 1.4, 0, 2.2, 0, 0.8]] },
  // stone slab: heavy, low angle, rising out of the ground
  { yaw: -0.34, cam: [5.5, 1.1, 2.15, -0.3], scr: [[0, -1.5, -0.4, -0.3, 0.1, 0.1, 1.15], [0.2, 2.5, 0, 0.06, -0.3, 0.03, 1.12], [0.2, 2.56, 0.1, 0.06, -0.16, 0.02, 1.12], [0, 6, -1, 0.9, 0, -0.1, 1]], ph: [[-1.5, -1.6, 1.3, 0, 0.9, -0.2, 0.95], [-1.5, 2.4, 1, 0.05, 0.42, -0.04, 0.95], [-1.52, 2.45, 1.05, 0.05, 0.26, -0.03, 0.95], [-1.6, 6, 1, 0.9, 0.4, 0.2, 0.9]] },
  // swings in like a door
  { yaw: 0.5, cam: [5.3, 2.1, 2.15, -0.35], scr: [[-2.8, 2.6, -1.4, 0, 1.75, 0, 1], [-0.25, 2.54, 0, -0.03, 0.34, -0.02, 1.08], [-0.25, 2.54, 0.1, -0.03, 0.2, -0.01, 1.08], [-3.6, 2.2, -1, 0, 1.9, -0.2, 1]], ph: [[3, 2.6, 2.2, 0, -2.2, -0.2, 0.9], [1.45, 2.16, 0.95, -0.03, -0.42, 0.04, 0.93], [1.48, 2.2, 1, -0.03, -0.26, 0.03, 0.93], [3, 0, 2, -0.9, -1, 0.3, 0.9]] },
  { yaw: 0, cam: [5.4, 2.0, 2.1, -0.5], scr: [[0, 5.4, -1.5, 1.2, 0, 0, 1], [-0.2, 2.52, 0, -0.04, 0.32, -0.02, 1.08], [-0.2, 2.56, 0.1, -0.04, 0.18, -0.01, 1.08], [0, 3.1, -5, 0, 0.1, 0, 0.55]], ph: [[1.6, 5.8, 1, 1.1, -0.6, 0.3, 0.9], [1.46, 2.2, 0.95, -0.02, -0.38, 0.04, 0.93], [1.5, 2.24, 1, -0.02, -0.24, 0.03, 0.93], [1, 3.2, -4, 0, -0.5, 0, 0.5]] },
];
const EMBER = new THREE.Color("#ffd0b6"), HALO = new THREE.Color("#a8604a");

(window as any).ITEMS = ORDER.map((s) => { const p = projects.find((x) => x.slug === s)!; return { t: p.title, h: p.headline, k: p.category.replace(" · ", ", ") }; });
(window as any).TL = { T0, STEP, WALL, END, LEN };
(window as any).boot = async (canvas: HTMLCanvasElement) => {
  const s = new NightScene(canvas, { dpr: 1 }); s.resize(1920, 1080);
  s.bloom.threshold = 1.25; s.bloom.strength = 0.26;
  const env = s.plates.chrome.envMap!;
  const sets = await Promise.all(ORDER.map(async (slug) => {
    const p = projects.find((x) => x.slug === slug)!;
    const scr = await device(p.cover, env, "screen", slug === "staylia-dxb" ? 0.94 : 1.06), ph = await device(p.mobile, env, "phone", 1.06);
    const tint = new THREE.Color(p.brand.glow), h = { h: 0, s: 0, l: 0 }; tint.getHSL(h); tint.setHSL(h.h, Math.min(1, h.s * 1.15), 0.58);
    s.scene.add(scr.g, ph.g); return { scr, ph, tint };
  }));
  // the wall: every project on one slowly turning ring around the mark
  const ring = new THREE.Group(); s.scene.add(ring);
  const all = [...projects, ...projects.slice(0, 7)];
  const tiles = await Promise.all(all.map(async (p, i) => { const d = await device(p.cover, env, "screen", 0.95); ring.add(d.g); return { g: d.g, row: i % 2, a: (Math.floor(i / 2) / 10) * Math.PI * 2 + (i % 2) * 0.314 }; }));

  const rim = new THREE.PointLight("#fff", 0, 12, 1.7), fill = new THREE.PointLight("#fff", 0, 9, 1.8); s.scene.add(rim, fill);
  const rot = (x: number, z: number, a: number) => [x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a)];
  const place = (g: THREE.Group, p: Pose, yaw: number, t: number, k: number) => { const [x, z] = rot(p[0], p[2], yaw); g.position.set(x, p[1] + Math.sin(t * 1.3 + k) * 0.025, z); g.rotation.set(0, 0, 0); g.rotateY(yaw); g.rotateX(p[3]); g.rotateY(p[4]); g.rotateZ(p[5]); g.scale.setScalar(p[6]); };
  const pose = (p: [Pose, Pose, Pose, Pose], q: number) => q < 0.2 ? lerp(p[0], lerp(p[1], p[2], out((q + 0.16) / 0.5) * 0.25), out((q + 0.16) / 0.5)) : lerp(lerp(p[0], lerp(p[1], p[2], 0.25 + 0.75 * cl((q - 0.2) / 0.7) * 1), out((q + 0.16) / 0.5)), p[3], inn((q - 0.84) / 0.3));

  const col = new THREE.Color();
  s.onFrame = ({ t }) => {
    const c = s.camera, u = s.sparks.mesh.material.uniforms;
    const q = (t - T0) / STEP, i = Math.min(ORDER.length - 1, Math.max(0, Math.floor(q)));
    const inMid = io((t - T0 + 0.55) / 1.1), outMid = io((t - WALL + 0.35) / 1.3), mid = inMid * (1 - outMid);
    // which shot, with a fast swing between neighbours
    let yaw = S[0].yaw, cam = [...S[0].cam];
    for (let k = 1; k < S.length; k++) { const w = io((q - k + 0.2) / 0.42); yaw = mix(yaw, S[k].yaw, w); cam = cam.map((v, j) => mix(v, S[k].cam[j], w)); }
    const f = cl(q - i), drift = (f - 0.5) * 0.09 * (i % 2 ? -1 : 1);
    // ── opening: a long, close move along the metal, then out to the full mark ──
    const o = io((t - 0.2) / 3.5), sweep = out((t - 0.3) / 3.6);
    const openPos = new THREE.Vector3(mix(-1.9, 0, o), mix(2.15, 2.1, o), mix(2.05, 8.5, o) - Math.max(0, t - 3) * 0.06), openLook = new THREE.Vector3(mix(-0.75, 0, o), mix(2.75, 2.0, o), 0);
    const [mx, mz] = rot(0, cam[0] + cam[3] * (f - 0.5), yaw + drift);
    const midPos = new THREE.Vector3(mx, cam[1], mz), midLook = new THREE.Vector3(0, cam[2], 0);
    // ── closing: inside the ring, then out ──
    const w = t - WALL, e = io((t - WALL + 0.1) / 3.4), fin = io((t - END + 0.5) / 2);
    const endPos = new THREE.Vector3(Math.sin(w * 0.16 - 0.35) * 1.4 * (1 - fin), mix(2.7, 2.2, fin), mix(7.6, 11.8, e) - fin * 3.1 - Math.max(0, t - END) * 0.05), endLook = new THREE.Vector3(0, mix(2.65, 2.0, fin), 0);
    c.position.copy(openPos).lerp(midPos, inMid).lerp(endPos, outMid);
    c.lookAt(openLook.lerp(midLook, inMid).lerp(endLook, outMid));
    c.rotateZ(Math.sin(t * 0.5) * 0.006);
    c.fov = mix(34, 38, mid); c.updateProjectionMatrix();

    // the mark: turns in the opening, drops back out of the way, returns for the end
    s.mark.visible = mid < 0.995;
    const gone = inMid * (1 - outMid);
    s.mark.position.set(0, 2.55 + gone * 4 + Math.sin(t * 0.8) * 0.04, -gone * 7);
    s.mark.rotation.set(-0.03, (1 - sweep) * -0.9 + Math.sin(t * 0.45) * 0.14 * sweep + (1 - outMid) * inMid * 1.2 + (1 - out(w / 3)) * outMid * -1.9, 0);
    s.mark.scale.setScalar(mix(1, 0.95, outMid));

    // up close the metal needs less light and less bloom, or it burns out
    s.bloom.strength = mix(0.07, 0.26, o); s.plates.chrome.envMapIntensity = mix(0.55, 1.25, o);
    u.uOn!.value *= mix(1, 0.5, mid);

    // brand light
    col.copy(sets[0].tint); for (let k = 1; k < ORDER.length; k++) col.lerp(sets[k].tint, io((q - k + 0.2) / 0.5));
    const tint = col.lerp(EMBER, 1 - mid).clone();
    s.glow.color.copy(tint); s.glow.intensity = mix(s.glow.intensity, 20, mid); if (mid > 0.01) { const [gx, gz] = rot(-1.3, 1.3, yaw); s.glow.position.lerp(new THREE.Vector3(gx, 1.1, gz), mid); }
    rim.color.copy(tint); fill.color.copy(tint); rim.intensity = 26 * mid; fill.intensity = 12 * mid;
    { const [a, b] = rot(3, -2.2, yaw); rim.position.set(a, 2.6, b); const [d, g] = rot(0, 2.4, yaw); fill.position.set(d, 0.5, g); }
    const hm = s.halo.material as THREE.SpriteMaterial; hm.color.copy(HALO).lerp(tint.clone().multiplyScalar(0.75), mid); hm.opacity = mix(hm.opacity, 0.6, mid);
    { const [a, b] = rot(0.3, -2.4, yaw); s.halo.position.lerp(new THREE.Vector3(a, 2.6, b), mid); }
    { const [a, b] = rot(0, -3.4, yaw); (s.swarm ??= new THREE.Vector3()).copy(s.mark.position).lerp(new THREE.Vector3(a, 2.4, b), mid); }

    sets.forEach(({ scr, ph }, k) => {
      const z = q - k; scr.g.visible = ph.g.visible = z > -0.16 && z < 1.14;
      if (!scr.g.visible) return;
      place(scr.g, pose(S[k].scr, z), S[k].yaw, t, k); place(ph.g, pose(S[k].ph, z - 0.035), S[k].yaw, t, k + 2);
    });

    ring.visible = w > -0.35 && t < END + 1.6;
    if (ring.visible) {
      ring.position.set(0, 2.75, 0); ring.rotation.set(0.1, w * 0.3 + (1 - out((w + 0.35) / 2)) * 1.6, 0.05);
      const fly = inn((t - END + 0.25) / 1.7);
      tiles.forEach(({ g, row, a }, k) => {
        const b = out((w + 0.35 - (k % 10) * 0.035) / 1.5), R = mix(10, 4.7, b) + fly * 9;
        g.position.set(Math.sin(a) * R, (row ? -1.12 : 1.12) * mix(3, 1, b) * (1 + fly * 3), Math.cos(a) * R);
        g.rotation.set(0, a + Math.PI + (1 - b) * 1.5, 0); g.scale.setScalar(0.62 * b);
        // tiles passing between lens and mark would hide it
        g.visible = Math.cos(a + ring.rotation.y) < 0.35;
      });
    }
  };
  const one = (t: number) => s.render({ t, intro: cl((t - 0.5) / 2.6), hero: 0, end: 0, mx: 0, my: 0 });
  /** n > 1 averages sub-frames across a 180° shutter: real motion blur for the fast moves. */
  (window as any).draw = (t: number, ctx: CanvasRenderingContext2D) => {
    const q = (t - T0) / STEP, f = q - Math.floor(q), fast = (t > T0 - 0.6 && t < WALL + 0.1 && (f < 0.3 || f > 0.8)) || (t > WALL && t < WALL + 1) || (t > END && t < END + 1.3) || (t > 1 && t < 3);
    const n = fast ? 4 : 1;
    for (let k = 0; k < n; k++) { one(t + (k / n) * (0.5 / 30)); ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(canvas, 0, 0); }
  };
};
