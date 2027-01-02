// Renders the project photos: real screenshots on 3D devices in the night valley, lit in the brand's colour.
import * as THREE from "three";
import { NightScene } from "@/lib/night/scene";
import { projects } from "@/content/projects";
import { device } from "./devices";
const LEFT = ["zevolution", "veloura-jewels", "zeqon"];
(window as any).SLUGS = projects.map((p) => p.slug);
(window as any).shoot = async (slug: string, tall: boolean, W: number, H: number) => {
  const i = projects.findIndex((p) => p.slug === slug), p = projects[i], canvas = document.querySelector("canvas")!;
  const s = new NightScene(canvas, { dpr: 2 }); s.resize(W, H);
  s.bloom.threshold = 1.3; s.bloom.strength = 0.22;
  const env = s.plates.chrome.envMap!;
  const scr = await device(p.cover, env, "screen"), ph = await device(p.mobile, env, "phone");
  s.scene.add(scr.g, ph.g);
  const tint = new THREE.Color(p.brand.glow), hsl = { h: 0, s: 0, l: 0 }; tint.getHSL(hsl); tint.setHSL(hsl.h, Math.min(1, hsl.s * 1.15), 0.58);
  const rim = new THREE.PointLight(tint, 26, 12, 1.7), fill = new THREE.PointLight(tint, 15, 9, 1.8); s.scene.add(rim, fill);
  const m = (tall ? i % 2 : LEFT.includes(slug)) ? -1 : 1, low = i % 3 === 2; // the phone stands where it hides no headline
  s.onFrame = () => {
    s.mark.visible = false; s.glow.color.copy(tint); s.glow.intensity = 24; s.glow.position.set(-m * 1.5, 1.2, 2.4);
    rim.position.set(m * 3, 2.6, 0.5); fill.position.set(0, 0.6, 5);
    (s.halo.material as THREE.SpriteMaterial).color.copy(tint).multiplyScalar(0.75); (s.halo.material as THREE.SpriteMaterial).opacity = 0.62;
    s.halo.position.set(m * 0.3, 2.5, 0.5); s.halo.scale.setScalar(8);
    (s.sparks.material as THREE.ShaderMaterial).uniforms.uC.value.set(0, 2.4, -1.6);
    const c = s.camera;
    if (tall) {
      c.fov = 34; c.position.set(0, 1.75, 8.6); c.lookAt(0, 2.05, 3.4);
      ph.g.scale.setScalar(1.42); ph.g.position.set(m * 0.12, 2.1, 3.9); ph.g.rotation.set(-0.05, -m * 0.36, m * 0.045);
      scr.g.position.set(-m * 0.75, 2.5, 2.1); scr.g.rotation.set(-0.02, m * 0.5, -m * 0.03); scr.g.scale.setScalar(1.05);
    } else {
      c.fov = 34; c.position.set(m * 0.25, low ? 1.35 : 2.05, 8.9); c.lookAt(0, 2.06, 3.4);
      scr.g.scale.setScalar(1.1); scr.g.position.set(-m * 0.3, 2.2, 3.3); scr.g.rotation.set(low ? -0.1 : -0.04, m * 0.3, -m * (low ? 0.05 : 0.025));
      ph.g.scale.setScalar(0.98); ph.g.position.set(m * 1.42, 1.72, 4.2); ph.g.rotation.set(-0.03, -m * 0.34, m * 0.05);
    }
    c.updateProjectionMatrix();
  };
  s.render({ t: 7 + i * 3.7, intro: 1, hero: 0, end: 0, mx: 0, my: 0 });
  const url = canvas.toDataURL("image/png"); s.renderer.forceContextLoss(); return url;
};
