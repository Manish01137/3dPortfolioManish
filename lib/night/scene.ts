import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { STROKES, MARK_R, MARK_W } from "./mark";

/** Everything that drives a frame. Same input, same picture, so the reel can be rendered frame by frame. */
export interface NightState {
  t: number; // seconds
  intro: number; // 0 → 1: the mark assembles
  hero: number; // 0 → 1: first viewport scrolled away
  end: number; // 0 → 1: contact section in view
  light?: number; // 0 → 1: exposure, so the mark cools like an ember instead of fading to grey
  mx: number; // pointer, -1 … 1
  my: number;
}

const NOISE = /* glsl */ `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

// Seeded random, so the landscape is the same valley on every visit.
const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number, y: number) => {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
};
const fbm = (x: number, y: number, o = 5) => {
  let s = 0, a = 0.5;
  for (let i = 0; i < o; i++) { s += a * noise(x, y); [x, y] = [1.6 * x + 1.2 * y + 3.1, -1.2 * x + 1.6 * y + 1.7]; a *= 0.5; }
  return s;
};
/** Ground height: a path down the middle, rubble banks at the sides, a ridge at the back. */
export const ground = (x: number, z: number) => {
  const side = Math.max(0, Math.abs(x + Math.sin(z * 0.25) * 0.7) - 1.3);
  const back = Math.max(0, -z - 7);
  const bank = (side * side * 0.085) / (1 + side * 0.2);
  return bank * (0.65 + 0.7 * fbm(x * 0.28 + 9, z * 0.28)) + back * 0.07 * (0.5 + fbm(x * 0.16, z * 0.2 + 4)) + (fbm(x * 0.9, z * 0.9) - 0.5) * (0.35 + side * 0.13);
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { v = clamp01(v); return v * v * (3 - 2 * v); };
const outExpo = (v: number) => (v >= 1 ? 1 : 1 - Math.pow(2, -9 * clamp01(v)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export class NightScene {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 90);
  mark = new THREE.Group();
  private pieces: { m: THREE.Object3D; from: THREE.Vector3; rot: THREE.Vector3; delay: number }[] = [];
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private glow: THREE.PointLight;
  private halo: THREE.Sprite;
  private sparks: THREE.Points;
  private tube: THREE.MeshBasicMaterial;
  private aspect = 1;
  lite = false;
  /** Lets the reel take over the camera after the default framing is set. */
  onFrame?: (s: NightState) => void;

  constructor(canvas: HTMLCanvasElement, private opts: { dpr?: number; small?: boolean } = {}) {
    const small = !!opts.small;
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" }));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    const { scene } = this;
    scene.background = new THREE.Color("#04060a");
    scene.fog = new THREE.FogExp2("#0a111b", 0.052);

    // ── Sky ──
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(70, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false,
        vertexShader: `varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec3 d;${NOISE}
        void main(){vec3 n=normalize(d);vec3 m=normalize(vec3(-5.2,5.1,-17.));
        float g=max(0.,dot(n,m));
        vec3 c=mix(vec3(.011,.02,.036),vec3(.004,.006,.012),smoothstep(0.,.6,n.y));
        c+=vec3(.07,.13,.2)*pow(g,14.)*.9+vec3(.16,.26,.36)*pow(g,90.)*.6;
        vec2 u=vec2(atan(n.x,-n.z)*3.,n.y*5.);c*=.72+.55*fbm(u*vec2(1.,2.)+3.);
        vec2 q=u*26.;vec2 id=floor(q);float s=h21(id);vec2 o=fract(q)-.5;
        c+=step(.985,s)*smoothstep(.16,0.,length(o))*vec3(.5,.6,.75)*smoothstep(.1,.4,n.y)*(s-.98)*40.;
        gl_FragColor=vec4(c,1.);}`,
      }),
    );
    scene.add(sky);

    // ── Ground ──
    const seg = small ? 130 : 220;
    const geo = new THREE.PlaneGeometry(46, 40, seg, seg);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -8);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)));
    geo.computeVertexNormals();
    const rough = (base: string, scale: number, amp: number) => {
      const m = new THREE.MeshStandardMaterial({ color: base, roughness: 0.95, metalness: 0 });
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW;").replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           vec4 wp4=vec4(transformed,1.);
           #ifdef USE_INSTANCING
           wp4=instanceMatrix*wp4;
           #endif
           vW=(modelMatrix*wp4).xyz;`,
        );
        s.fragmentShader = s.fragmentShader
          .replace("#include <common>", `#include <common>\nvarying vec3 vW;${NOISE}`)
          .replace("#include <color_fragment>", `#include <color_fragment>
            vec2 gp=vW.xz*${scale.toFixed(2)}+vW.y*${(scale * 0.8).toFixed(2)};
            float gn=fbm(gp);diffuseColor.rgb*=.3+1.25*gn*(.55+.9*vn(vW.xz*.9));`)
          .replace("#include <normal_fragment_maps>", `
            {float hgt=(gn+.5*vn(gp*6.))*${amp.toFixed(3)};
             vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
             vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);
             vec3 g=sign(det)*(dFdx(hgt)*r1+dFdy(hgt)*r2);
             normal=normalize(abs(det)*normal-g);}`);
      };
      return m;
    };
    scene.add(new THREE.Mesh(geo, rough("#6f625a", 5.5, 0.075)));

    // ── Loose rocks: three lumpy shapes, scattered thicker toward the banks ──
    const rand = rng(27);
    const rockMat = rough("#857a72", 9, 0.035);
    const mat4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    for (let k = 0; k < 3; k++) {
      const g = new THREE.IcosahedronGeometry(1, 2);
      const gp = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < gp.count; i++) {
        v.fromBufferAttribute(gp, i);
        const n = 0.62 + 0.75 * fbm(v.x * 1.1 + k * 7 + v.z * 0.6, v.y * 1.1 + v.z * 0.9 + k * 3, 3);
        gp.setXYZ(i, v.x * n, v.y * n * 0.72, v.z * n);
      }
      g.computeVertexNormals();
      const count = small ? 420 : 1250;
      const rocks = new THREE.InstancedMesh(g, rockMat, count);
      for (let i = 0; i < count; i++) {
        const big = rand() < 0.016;
        const spread = Math.pow(rand(), 0.75) * 11;
        const x = (rand() < 0.5 ? -1 : 1) * (big ? 2.6 + spread * 0.8 : spread);
        const z = (big ? 1.5 : 5.5) - Math.pow(rand(), 1.25) * 19;
        const s = big ? 0.28 + rand() * 0.5 : 0.014 + Math.pow(rand(), 4) * 0.17;
        e.set(rand() * 6.3, rand() * 6.3, rand() * 6.3);
        mat4.compose(v.set(x, ground(x, z) + s * 0.12, z), q.setFromEuler(e), sc.set(s * (0.8 + rand() * 0.6), s, s * (0.8 + rand() * 0.6)));
        rocks.setMatrixAt(i, mat4);
      }
      rocks.frustumCulled = false;
      scene.add(rocks);
    }

    // ── Lights: cold moon behind, warm mark in front ──
    const moonPos = new THREE.Vector3(-5.2, 6.4, -17);
    const moonLight = new THREE.DirectionalLight("#8fb8de", 1.25);
    moonLight.position.copy(moonPos);
    scene.add(moonLight, new THREE.HemisphereLight("#2b4660", "#0b0807", 0.55));
    this.glow = new THREE.PointLight("#ffd0b6", 30, 14, 1.8);
    scene.add(this.glow);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.52, 32, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 2, 2.4), fog: false }));
    moon.position.copy(moonPos);
    scene.add(moon);

    const soft = this.softTexture();
    const sprite = (color: string, size: number, opacity: number) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color, opacity, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, transparent: true }));
      s.scale.setScalar(size);
      return s;
    };
    const moonHalo = sprite("#3f6f9c", 9, 0.55);
    moonHalo.position.copy(moonPos);
    scene.add(moonHalo);
    this.halo = sprite("#a8604a", 8.5, 0.34);

    // ── The mark ──
    this.tube = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.62, 1.5), fog: false });
    const holder = new THREE.Group();
    holder.position.set(-MARK_W / 2 + MARK_R * 0.4, -1, 0);
    STROKES.forEach((s, i) => {
      const path = new THREE.CurvePath<THREE.Vector3>();
      let a: THREE.Vector3, b: THREE.Vector3;
      if ("line" in s) {
        a = new THREE.Vector3(...s.line[0], 0); b = new THREE.Vector3(...s.line[1], 0);
        path.add(new THREE.LineCurve3(a, b));
      } else {
        const { x, y0, y1, reach } = s.bowl;
        const rad = (y1 - y0) / 2, cy = (y0 + y1) / 2;
        a = new THREE.Vector3(x, y1, 0); b = new THREE.Vector3(x, y0, 0);
        const arc: THREE.Vector3[] = [];
        for (let k = 0; k <= 24; k++) { const an = Math.PI / 2 - (k / 24) * Math.PI; arc.push(new THREE.Vector3(x + reach + Math.cos(an) * rad, cy + Math.sin(an) * rad, 0)); }
        path.add(new THREE.LineCurve3(a, arc[0]));
        path.add(new THREE.CatmullRomCurve3(arc));
        path.add(new THREE.LineCurve3(arc[24], b));
      }
      const g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 72, MARK_R, 20), this.tube));
      for (const c of [a, b]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(MARK_R, 20, 16), this.tube); cap.position.copy(c); g.add(cap); }
      holder.add(g);
      const an = (i / STROKES.length) * Math.PI * 2 + 0.6;
      this.pieces.push({ m: g, from: new THREE.Vector3(Math.cos(an) * 4.5, Math.sin(an) * 3 + 1, 1.5 + (i % 3)), rot: new THREE.Vector3(0.6 - (i % 2) * 1.6, 1.4, 1.8 * (i % 2 ? 1 : -1)), delay: i * 0.055 });
    });
    this.mark.add(holder);
    scene.add(this.halo, this.mark);

    // ── Sparks ──
    const n = small ? 700 : 1500;
    const seeds = new Float32Array(n * 4), pos = new Float32Array(n * 3);
    for (let i = 0; i < n * 4; i++) seeds[i] = rand();
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    sg.setAttribute("seed", new THREE.BufferAttribute(seeds, 4));
    this.sparks = new THREE.Points(sg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uPx: { value: 1 }, uC: { value: new THREE.Vector3() }, uIn: { value: 0 }, uM: { value: new THREE.Vector2() } },
      vertexShader: `attribute vec4 seed;uniform float uT,uPx,uIn;uniform vec3 uC;uniform vec2 uM;varying vec3 vCol;varying float vA;
      void main(){
        float life=fract(seed.x+uT*(.018+.05*seed.y));
        float far=step(.62,seed.w);
        float a=seed.z*6.283+uT*(.12+.35*seed.y)+life*3.;
        float r=mix(1.35+pow(seed.y,2.)*2.2,2.5+seed.y*7.,far);
        r*=mix(.15,1.,uIn);
        vec3 p=vec3(cos(a)*r,(life-.42)*mix(4.6,6.5,far)+sin(uT*.6+seed.z*40.)*.16,sin(a)*r*.75+far*(seed.z-.35)*3.);
        p.x+=sin(uT*.4+seed.x*30.)*.25;
        p+=uC;p.xy+=uM*.12*(seed.y+.3);
        vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
        float d=-mv.z;float near=smoothstep(4.,1.2,d);
        gl_PointSize=uPx*(.022+.05*pow(seed.w,5.))*(1.+near*1.4)/max(d,.6);
        vCol=seed.z<.55?vec3(1.,.62,.28):seed.z<.8?vec3(.66,.52,1.):vec3(1.,.86,.74);
        float tw=.55+.45*sin(uT*(2.+seed.y*5.)+seed.x*60.);
        vA=smoothstep(0.,.12,life)*smoothstep(1.,.7,life)*tw*mix(1.,.3,near)*uIn;
      }`,
      fragmentShader: `varying vec3 vCol;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.3,d)*vA;if(a<.01)discard;gl_FragColor=vec4(vCol*1.25,a);}`,
    }));
    this.sparks.frustumCulled = false;
    scene.add(this.sparks);

    // ── Post ──
    this.composer = new EffectComposer(r);
    this.composer.addPass(new RenderPass(scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.2, 0.72, 0.9);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  private softTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.42)"); g.addColorStop(0.55, "rgba(255,255,255,.1)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  setLite(on: boolean) { this.lite = on; this.bloom.enabled = !on; }

  resize(w: number, h: number) {
    const dpr = this.lite ? 1 : Math.min(this.opts.dpr ?? 1.5, window.devicePixelRatio || 1);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);
    this.aspect = w / h;
    this.camera.aspect = this.aspect;
    (this.sparks.material as THREE.ShaderMaterial).uniforms.uPx.value = (h * dpr) / (2 * Math.tan((17 * Math.PI) / 180));
  }

  render(s: NightState) {
    const { t } = s;
    this.renderer.toneMappingExposure = 1.05 * (0.12 + 0.88 * Math.pow(s.light ?? 1, 1.6));
    const end = smooth(s.end), hero = smooth(s.hero) * (1 - end), tall = clamp01((1.1 - this.aspect) / 0.6);
    // pieces fly in and lock together
    for (const p of this.pieces) {
      const k = 1 - outExpo((s.intro - p.delay) / 0.68);
      p.m.position.copy(p.from).multiplyScalar(k);
      p.m.rotation.set(p.rot.x * k, p.rot.y * k, p.rot.z * k);
    }
    const y = 2.5 + Math.sin(t * 0.7) * 0.07 + hero * 1.3;
    this.mark.position.set(0, y, 0);
    this.mark.rotation.set(-0.06 + s.my * 0.16 + Math.sin(t * 0.5) * 0.03 - hero * 0.5, s.mx * 0.34 + Math.sin(t * 0.37) * 0.1 + hero * 0.7, Math.sin(t * 0.43) * 0.025 - hero * 0.16);
    this.mark.scale.setScalar(mix(1, 0.64, tall) * mix(0.95, 0.8, end));
    const flick = 1 + 0.025 * Math.sin(t * 9) * Math.sin(t * 2.3);
    const lit = smooth(s.intro * 1.4);
    this.glow.position.set(0, y - 0.15, 0.7);
    this.glow.intensity = 30 * flick * lit;
    this.halo.position.copy(this.mark.position);
    (this.halo.material as THREE.SpriteMaterial).opacity = 0.34 * flick * lit;
    const b = (0.25 + 0.75 * lit) * flick;
    this.tube.color.setRGB(2.3 * b, 1.85 * b, 1.66 * b);

    const u = (this.sparks.material as THREE.ShaderMaterial).uniforms;
    u.uT.value = t; u.uIn.value = smooth(s.intro * 1.2); u.uC.value.copy(this.mark.position); u.uM.value.set(s.mx, -s.my);

    // camera: drifts with the pointer, pushes in on scroll, drops low for the closing shot
    const cam = this.camera;
    cam.fov = mix(34, 46, tall);
    cam.position.set(s.mx * 0.32, mix(2.15, 1.15, end) - s.my * 0.14 + hero * 0.25, mix(8.6, 9.2, end) + tall * 0.6 - hero * 2.1 + (1 - outExpo(s.intro)) * 1.6);
    cam.lookAt(0, mix(1.98, 1.7, end) + hero * 0.35, 0);
    cam.updateProjectionMatrix();
    this.onFrame?.(s);
    this.composer.render();
  }

  dispose() { this.composer.dispose(); this.renderer.dispose(); this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); }); }
}
