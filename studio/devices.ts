import * as THREE from "three";
import { metal } from "@/lib/night/metal";
import { loadTexture } from "@/lib/night/cloth";

const rounded = (w: number, h: number, r: number) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};
const slab = (w: number, h: number, r: number, d: number, b: number) => new THREE.ExtrudeGeometry(rounded(w, h, r), { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 6, curveSegments: 20 });
const face = (w: number, h: number, r: number) => {
  const g = new THREE.ShapeGeometry(rounded(w, h, r), 20), p = g.attributes.position, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
};
/** Phone screenshots start at the page's top edge; give them the strip a real phone keeps for the camera. */
async function withStatusBar(src: string) {
  const bmp = await createImageBitmap(await (await fetch(src)).blob()), c = document.createElement("canvas"), k = 2;
  c.width = bmp.width * k; c.height = bmp.height * k;
  const x = c.getContext("2d", { willReadFrequently: true })!; x.imageSmoothingQuality = "high";
  x.drawImage(bmp, 0, 46 * k, c.width, c.height);
  x.drawImage(bmp, 0, 0, bmp.width, 2, 0, 0, c.width, 46 * k + 1);
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
/** A floating display or phone: metal body, real screenshot, and a reflective glass front. */
export async function device(src: string, env: THREE.Texture, kind: "screen" | "phone", gain = 1.12) {
  const { tex } = kind === "phone" ? { tex: await withStatusBar(src) } : await loadTexture(src);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; tex.needsUpdate = true;
  const phone = kind === "phone";
  const [w, h, r, d, b, rim] = phone ? [0.78, 1.688, 0.12, 0.06, 0.022, 0.03] : [3.2, 2, 0.07, 0.05, 0.016, 0.035];
  const g = new THREE.Group();
  const body = new THREE.Mesh(slab(w + rim * 2, h + rim * 2, r + rim, d, b), metal(env, phone ? "#cfc6c0" : "#a79f9b", 0.2, 0.05));
  body.position.z = -d - b;
  const black = new THREE.Mesh(face(w + rim * 2, h + rim * 2, r + rim), new THREE.MeshBasicMaterial({ color: "#030304" })); black.position.z = 0.002;
  const shot = new THREE.Mesh(face(w, h, r), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(gain, gain, gain), fog: false })); shot.position.z = 0.005;
  const gm = metal(env, "#050505", 0.06, 0.12); gm.metalness = 0; gm.clearcoat = 1; gm.iridescence = 0; gm.envMapIntensity = 0.32; gm.transparent = true; gm.blending = THREE.AdditiveBlending; gm.depthWrite = false;
  const glass = new THREE.Mesh(face(w + rim * 2, h + rim * 2, r + rim), gm); glass.position.z = 0.012;
  g.add(body, black, shot, glass);
  if (phone) { const isl = new THREE.Mesh(face(0.2, 0.05, 0.0249), new THREE.MeshBasicMaterial({ color: "#000" })); isl.position.set(0, h / 2 - 0.055, 0.008); g.add(isl); }
  return { g, shot, tex, glass };
}
