import * as THREE from "three";
import { OUTLINE, MARK_ART_W } from "./mark";

/** A dark photo studio with long softboxes: what the metal reflects. */
export function studioEnv(r: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0.012, 0.014, 0.02);
  const box = (w: number, h: number, x: number, y: number, z: number, c: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(9, 1.3, 0, 6, 5, [9, 8.2, 7.6]); // overhead strip
  box(1, 9, -7, 1, 4, [3.2, 4.6, 6.4]); // cool, moon side
  box(1.6, 8, 7.5, 1, 3, [8, 4.9, 3.4]); // warm
  box(12, 0.7, 0, -4.6, 6, [1.9, 1.1, 0.8]); // ground bounce
  box(0.5, 6, 2.2, 1.5, 9, [3.4, 3.2, 3.1]);
  box(3, 3, -3, 4, -7, [2.5, 3.4, 4.6]);
  const p = new THREE.PMREMGenerator(r);
  const t = p.fromScene(s, 0.018).texture;
  p.dispose(); s.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); });
  return t;
}

/** Metal with a faint crown across its flat faces, so reflections slide like liquid as it turns. */
export function metal(env: THREE.Texture, color = "#eadfd8", roughness = 0.16, crown = 0.22) {
  const m = new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, envMap: env, envMapIntensity: 1.25, clearcoat: 0.6, clearcoatRoughness: 0.08, iridescence: 0.35, iridescenceIOR: 1.35 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vO;varying float vFace;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvO=position;vFace=smoothstep(.97,1.,abs(normal.z));");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vO;varying float vFace;").replace(
      "#include <normal_fragment_begin>",
      `#include <normal_fragment_begin>
       {vec2 w=vec2(sin(vO.x*1.5+vO.y*.8)+.4*sin(vO.x*3.1-vO.y*1.7),sin(vO.y*1.6-vO.x*.6))*vFace*${crown.toFixed(3)};
        normal=normalize(normal+(viewMatrix*vec4(w,0.,0.)).xyz);}`,
    ).replace("#include <lights_fragment_begin>", `#include <lights_fragment_begin>
       reflectedLight.directSpecular*=.0;clearcoatSpecularDirect*=.0;`); // studio reflections only: lamps would burn a hole in the face
  };
  return m;
}

export const markShape = () => {
  const k = 2 / 100;
  const pts = OUTLINE.map(([x, y]) => new THREE.Vector2((x - MARK_ART_W / 2) * k, (50 - y) * k));
  return new THREE.Shape(pts);
};

const ease = (v: number) => { v = Math.min(1, Math.max(0, v)); return v >= 1 ? 1 : 1 - Math.pow(2, -9 * v); };

export function markPlates(env: THREE.Texture, small = false) {
  const group = new THREE.Group();
  const shape = markShape();
  const plate = (depth: number, bevel: number) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: small ? 3 : 5, curveSegments: 1 });
  const face = plate(0.1, 0.035), back = plate(0.12, 0.03);
  // the core is a hair wider than the plates, so its light escapes as a clean line around the edge
  const coreGeo = plate(0.05, 0.05);
  const chrome = metal(env), dark = metal(env, "#6f625c", 0.3, 0.1);
  const light = new THREE.MeshBasicMaterial({ color: "#fff", fog: false });
  const front = new THREE.Mesh(face, chrome), core = new THREE.Mesh(coreGeo, light), rear = new THREE.Mesh(back, dark);
  group.add(rear, core, front);
  return {
    group, chrome, light,
    set(intro: number, t: number, flick = 1) {
      const a = 1 - ease(intro / 0.8), b = 1 - ease((intro - 0.08) / 0.8);
      front.position.z = 0.06 + a * 2.6; rear.position.z = -0.24 - b * 2.6; core.position.z = -0.04;
      const on = Math.pow(Math.min(1, Math.max(0, (intro - 0.28) / 0.4)), 2) * flick;
      light.color.setRGB(3.4 * on + 0.02, 2.2 * on + 0.015, 1.7 * on + 0.01);
    },
  };
}
