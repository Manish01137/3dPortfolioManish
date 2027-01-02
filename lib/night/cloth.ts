import * as THREE from "three";

/**
 * Draws every `[data-cloth]` image on one fixed canvas as a sheet of fabric: it hangs loose and iridescent while
 * it rises into view, then pulls flat. The <img> underneath stays in the page (and shows if this never starts).
 */
export const CLOTH_VERT = /* glsl */ `
uniform vec2 uSize,uView;uniform vec2 uPos;uniform float uT,uVel,uHover;uniform vec2 uPtr;
varying vec2 vUv;varying float vBend;varying float vFold;
void main(){
  vUv=uv;vec2 p=position.xy*uSize;
  vec2 s=uPos+p;                       // screen px, origin centre, y up
  float y=(s.y/uView.y)+.5;            // 0 bottom … 1 top of the viewport
  float b=pow(1.-smoothstep(-.12,.36,y),1.6);
  float top=pow(smoothstep(.82,1.2,y),2.)*.35;
  float k=b+top;
  float wave=sin(uv.x*5.2+uT*.9)*.5+sin(uv.x*9.+uv.y*6.-uT*1.3)*.25;
  p.x+=position.x*uSize.x*k*.17+wave*k*uSize.x*.018;
  p.y+=wave*k*uSize.y*.05-uVel*(.25-position.x*position.x)*uSize.y*.16;
  float dh=distance(uv,uPtr);
  float rip=sin(dh*22.-uT*5.)*exp(-dh*5.)*uHover;
  p+=normalize(uv-uPtr+.0001)*rip*5.;
  vBend=clamp(k+abs(uVel)*.35,0.,1.);vFold=wave*k+rip*.25;
  gl_Position=projectionMatrix*viewMatrix*vec4(uPos+p,0.,1.);
}`;
export const CLOTH_FRAG = /* glsl */ `
uniform sampler2D uTex;uniform vec2 uCrop;uniform float uT,uReady,uGray;varying vec2 vUv;varying float vBend,vFold;
void main(){
  vec2 uv=(vUv-.5)*uCrop+.5;
  #ifdef TOP
  uv.y=1.-(1.-vUv.y)*uCrop.y;
  #endif
  vec3 c=texture2D(uTex,uv).rgb;
  c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),uGray);
  float ph=vUv.y*1.5+vFold*1.1+sin(vUv.x*3.+uT*.4)*.16+uT*.05;
  vec3 irr=.5+.5*cos(6.2831*(ph+vec3(0.,.33,.67)));
  irr=mix(irr,vec3(1.),.3);float lum=dot(c,vec3(.3,.59,.11));
  float k=smoothstep(.04,.75,vBend);
  vec3 sheen=1.-(1.-c)*(1.-irr*mix(.24,.8,smoothstep(0.,.55,lum)));
  c=mix(c,sheen,k*.85);
  c*=1.+vFold*.32;
  gl_FragColor=vec4(c,uReady);
}`;

interface Item { el: HTMLElement; mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; ready: number; target: number; hover: number; over: boolean; iw: number; ih: number; loading: boolean }

/** fetch → bitmap, so the same code works where <img> pixels may not be read back (sandboxed previews). */
export async function loadTexture(src: string) {
  const r = await fetch(src);
  if (!r.ok) throw new Error(String(r.status));
  const bmp = await createImageBitmap(await r.blob(), { imageOrientation: "flipY" });
  const t = new THREE.Texture(bmp);
  t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return { tex: t, w: bmp.width, h: bmp.height };
}

export class Cloth {
  private r: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  private items: Item[] = [];
  private w = 1; private h = 1; private vel = 0; private lastY = 0; private blank = false;
  constructor(private canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace; // textures pass straight through, so colours match the files
    this.resize();
  }
  resize() {
    this.w = this.canvas.clientWidth || innerWidth; this.h = this.canvas.clientHeight || innerHeight;
    this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    this.r.setSize(this.w, this.h, false);
    Object.assign(this.cam, { left: -this.w / 2, right: this.w / 2, top: this.h / 2, bottom: -this.h / 2 });
    this.cam.updateProjectionMatrix();
  }
  /** Pick up any new [data-cloth] elements (called again after "Show more work"). */
  scan(root: ParentNode) {
    this.items = this.items.filter((i) => { // drop images that left the page
      if (i.el.isConnected) return true;
      this.scene.remove(i.mesh); i.mesh.geometry.dispose(); i.mesh.material.uniforms.uTex.value?.dispose?.(); i.mesh.material.dispose();
      return false;
    });
    root.querySelectorAll<HTMLElement>("[data-cloth]").forEach((el) => {
      if (this.items.some((i) => i.el === el)) return;
      const mat = new THREE.ShaderMaterial({
        vertexShader: CLOTH_VERT, fragmentShader: CLOTH_FRAG, transparent: true, depthTest: false,
        defines: el.dataset.fit === "top" ? { TOP: 1 } : {},
        uniforms: { uTex: { value: null }, uCrop: { value: new THREE.Vector2(1, 1) }, uSize: { value: new THREE.Vector2(1, 1) }, uPos: { value: new THREE.Vector2() }, uView: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 }, uVel: { value: 0 }, uHover: { value: 0 }, uPtr: { value: new THREE.Vector2(0.5, 0.5) }, uReady: { value: 0 }, uGray: { value: el.dataset.gray ? 1 : 0 } },
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 40, 40), mat);
      mesh.frustumCulled = false; mesh.visible = false;
      this.scene.add(mesh);
      const it: Item = { el, mesh, ready: 0, target: 0, hover: 0, over: false, iw: 1, ih: 1, loading: false };
      const host = el.closest<HTMLElement>("[data-cloth-host]") ?? el;
      host.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; const b = el.getBoundingClientRect(); it.over = true; mat.uniforms.uPtr.value.set((e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height); });
      host.addEventListener("pointerleave", () => { it.over = false; });
      this.items.push(it);
    });
  }
  private load(it: Item) {
    it.loading = true;
    loadTexture(it.el.dataset.cloth!).then(({ tex, w, h }) => {
      if (!it.el.isConnected) { tex.dispose(); return; } it.mesh.material.uniforms.uTex.value = tex; it.iw = w; it.ih = h; it.target = 1;
    }).catch(() => {}); // the plain <img> stays visible
  }
  frame(t: number, dt: number, scrollY: number) {
    const v = (scrollY - this.lastY) / Math.max(1, this.h) / Math.max(dt, 0.008);
    this.lastY = scrollY;
    this.vel += (Math.max(-1, Math.min(1, v * 0.32)) - this.vel) * Math.min(1, dt * 7);
    let any = false;
    for (const it of this.items) {
      const b = it.el.getBoundingClientRect();
      const near = b.bottom > -this.h * 0.6 && b.top < this.h * 1.6 && b.width > 0;
      if (near && !it.loading) this.load(it);
      const vis = b.bottom > -80 && b.top < this.h + 80 && it.target > 0 && b.width > 0;
      it.mesh.visible = vis;
      if (!vis) continue;
      any = true;
      if (it.ready < 1) { it.ready = Math.min(1, it.ready + dt * 3); if (it.ready === 1) it.el.dataset.gl = "1"; }
      it.hover += ((it.over ? 1 : 0) - it.hover) * Math.min(1, dt * 4);
      const u = it.mesh.material.uniforms;
      u.uSize.value.set(b.width, b.height);
      u.uPos.value.set(b.left + b.width / 2 - this.w / 2, this.h / 2 - b.top - b.height / 2);
      u.uView.value.set(this.w, this.h);
      const ra = b.width / b.height, ia = it.iw / it.ih;
      u.uCrop.value.set(ra > ia ? 1 : ra / ia, ra > ia ? ia / ra : 1);
      u.uT.value = t; u.uVel.value = this.vel; u.uHover.value = it.hover; u.uReady.value = it.ready;
    }
    if (any) { this.r.render(this.scene, this.cam); this.blank = false; }
    else if (!this.blank) { this.r.render(this.scene, this.cam); this.blank = true; } // one empty frame wipes the canvas
  }
  dispose() { this.items.forEach((i) => { delete i.el.dataset.gl; i.mesh.geometry.dispose(); i.mesh.material.dispose(); i.mesh.material.uniforms.uTex.value?.dispose?.(); }); this.r.dispose(); }
}
