import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { studioEnv, markPlates } from "./metal";
import { Sparks } from "./sparks";

/** Everything that drives a frame. Same input, same picture, so the reel can be rendered frame by frame. */
export interface NightState {
  t: number; // seconds
  intro: number; // 0 → 1: the mark assembles
  hero: number; // 0 → 1: first viewport scrolled away
  end: number; // 0 → 1: contact section in view
  light?: number; // 0 → 1: exposure, so the mark cools like an ember instead of fading to grey
  mx: number; // pointer, -1 … 1
  my: number;
  side?: number; // inner pages: how far the mark sits to the right, in world units
  yaw?: number; // inner pages: walk the camera round the valley
  floor?: number; // 0 → 1: the camera tips down onto the stones, which then pass under the copy
  travel?: number; // how far along them, in screens
  ptr?: { x: number; y: number; on: boolean }; // raw pointer, -1 … 1: carries the lamp and leads the sparks
  tint?: string; // case studies: the brand colour lights the valley
}

const NOISE = /* glsl */ `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

// Packed stones: a domed cell per stone, some missing. x height, y a number of its own.
const RUBBLE = /* glsl */ `
vec3 stones(vec2 p){vec2 i=floor(p),f=fract(p);float best=0.,id=0.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),c=i+g;float h=h21(c),k=h21(c+17.3);
  vec2 d=g+.5+.38*(vec2(h,k)*2.-1.)-f;float a=h*6.283;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;d.x*=1.+.5*k;
  float r=.34+.28*k,q=max(length(d),.62*(abs(d.x)+abs(d.y)))/r;float v=sqrt(max(0.,1.-q*q))*r*(.7+.6*h);
  if(v>best){best=v;id=fract(h*7.7+k);}}
 return vec3(best,id,0.);}`;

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

const SKY = new THREE.Color("#2b4660"), DEEP = new THREE.Color("#1f3f70");
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { v = clamp01(v); return v * v * (3 - 2 * v); };
const outExpo = (v: number) => (v >= 1 ? 1 : 1 - Math.pow(2, -9 * clamp01(v)));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export class NightScene {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(34, 1, 0.1, 90);
  mark = new THREE.Group();
  plates!: ReturnType<typeof markPlates>;
  private composer: EffectComposer;
  bloom: UnrealBloomPass;
  glow: THREE.PointLight;
  halo: THREE.Sprite;
  sparks: Sparks;
  /** Studio shots can hang the sparks somewhere other than round the mark. */
  swarm?: THREE.Vector3;
  /** A warm lamp just above the stones under the pointer. */
  lamp = new THREE.PointLight("#ffc9a2", 0, 7, 1.6);
  private sky2!: THREE.HemisphereLight; private moonLight!: THREE.DirectionalLight;
  private ray = new THREE.Vector3(); private spot = new THREE.Vector3(0, 0.5, 2); private pull = new THREE.Vector3(0, 2.5, 0);
  private lampOn = 0; private follow = 0; private rush = 0; private lastT = -1; private moved = 0;
  /** True once nothing in the picture is still easing, so a page at rest costs nothing. */
  calm = false;
  private aspect = 1;
  lite = false;
  private uFloor = { value: 0 }; private pebbles!: THREE.Group;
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
    const rough = (base: string, scale: number, amp: number, rubble = false) => {
      const m = new THREE.MeshStandardMaterial({ color: base, roughness: 0.95, metalness: 0 });
      m.onBeforeCompile = (s) => {
        s.uniforms.uFloor = this.uFloor;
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
          .replace("#include <common>", `#include <common>\nvarying vec3 vW;uniform float uFloor;${NOISE}${rubble ? RUBBLE : ""}`)
          .replace("#include <color_fragment>", `#include <color_fragment>
            vec2 gp=vW.xz*${scale.toFixed(2)}+vW.y*${(scale * 0.8).toFixed(2)};
            float gn=fbm(gp);diffuseColor.rgb*=.3+1.25*gn*(.55+.9*vn(vW.xz*.9));
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.34)))*vec3(1.02,1.,1.),uFloor*.72);
            ${rubble ? `float stone=0.;if(uFloor>.01){vec2 w2=vW.xz+.06*vec2(vn(vW.xz*7.),vn(vW.zx*7.+4.));
              vec3 a1=stones(w2*2.6),a2=stones(w2*6.3+7.),a3=stones(w2*15.+3.);
              stone=max(a1.x*1.,max(a2.x*.46,a3.x*.2));
              float id=a1.x>max(a2.x*.46,a3.x*.2)?a1.y:a2.x*.46>a3.x*.2?a2.y:a3.y;
              diffuseColor.rgb*=mix(1.,(.45+.95*id)*(.25+.95*smoothstep(0.,.22,stone)),uFloor);}` : ""}`)
          .replace("#include <normal_fragment_maps>", `
            {float hgt=(gn+.5*vn(gp*6.))*${amp.toFixed(3)}*(1.-${rubble ? ".72" : ".62"}*uFloor)${rubble ? "+stone*.16*uFloor" : ""};
             vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
             vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);
             vec3 g=sign(det)*(dFdx(hgt)*r1+dFdy(hgt)*r2);
             normal=normalize(abs(det)*normal-g);}`);
      };
      return m;
    };
    scene.add(new THREE.Mesh(geo, rough("#6f625a", 5.5, 0.075, true)));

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

    // stones along the path, pushed up out of the ground as the camera comes down to them
    this.pebbles = new THREE.Group();
    for (let k = 0; k < 2; k++) {
      const g = new THREE.IcosahedronGeometry(1, 2), gp = g.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < gp.count; i++) { v.fromBufferAttribute(gp, i); const n = 0.7 + 0.6 * fbm(v.x * 0.9 + k * 11 + v.z * 0.5, v.y + v.z * 0.8 + k * 5, 2); gp.setXYZ(i, v.x * n, v.y * n * 0.62, v.z * n); }
      g.computeVertexNormals();
      const count = small ? 420 : 950, m = new THREE.InstancedMesh(g, rockMat, count);
      for (let i = 0; i < count; i++) {
        const x = (rand() - 0.5) * 8.4, z = 5 - rand() * 17, s = 0.03 + Math.pow(rand(), 2.6) * 0.3;
        e.set(rand() * 0.7, rand() * 6.3, rand() * 0.7);
        m.setMatrixAt(i, mat4.compose(v.set(x, ground(x, z) + s * 0.16, z), q.setFromEuler(e), sc.set(s * (0.8 + rand() * 0.7), s, s * (0.8 + rand() * 0.7))));
      }
      m.frustumCulled = false; this.pebbles.add(m);
    }
    scene.add(this.pebbles);

    // ── Lights: cold moon behind, warm mark in front ──
    const moonPos = new THREE.Vector3(-5.2, 6.4, -17);
    const moonLight = new THREE.DirectionalLight("#8fb8de", 1.25);
    moonLight.position.copy(moonPos);
    this.moonLight = moonLight; this.sky2 = new THREE.HemisphereLight("#2b4660", "#0b0807", 0.55);
    scene.add(moonLight, this.sky2, this.lamp);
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
    this.halo = sprite("#a8604a", 9.5, 0.5);
    (this.halo.material as THREE.SpriteMaterial).depthTest = true; // the metal stays clean in front of its own glow

    // ── The mark: two polished plates around a core of light ──
    this.plates = markPlates(studioEnv(r), small);
    this.mark.add(this.plates.group);
    scene.add(this.halo, this.mark);

    // ── Sparks ──
    this.sparks = new Sparks(small ? 420 : 1200, rand);
    scene.add(this.sparks.mesh);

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
    this.sparks.mesh.material.uniforms.uAspect!.value = this.aspect;
  }

  private tintNow?: string; private own?: [THREE.Color, THREE.Color];
  private tintTo(hex?: string) {
    if (hex === this.tintNow) return;
    this.tintNow = hex;
    const hm = this.halo.material as THREE.SpriteMaterial;
    this.own ??= [this.glow.color.clone(), hm.color.clone()];
    if (!hex) { this.glow.color.copy(this.own[0]); hm.color.copy(this.own[1]); return; }
    const c = new THREE.Color(hex), h = { h: 0, s: 0, l: 0 }; c.getHSL(h); c.setHSL(h.h, Math.min(1, h.s * 1.15), 0.58);
    this.glow.color.copy(c); hm.color.copy(c).multiplyScalar(0.75);
  }

  render(s: NightState) {
    const { t } = s;
    this.renderer.toneMappingExposure = 1.05 * (0.12 + 0.88 * Math.pow(s.light ?? 1, 1.6));
    const f = smooth(s.floor ?? 0), end = smooth(s.end), hero = smooth(s.hero) * (1 - end), tall = clamp01((1.1 - this.aspect) / 0.6);
    const y = 2.5 + Math.sin(t * 0.7) * 0.07 + hero * 1.3;
    this.mark.position.set(0, y + f * 2.2, 0);
    this.mark.visible = f < 0.97;
    this.uFloor.value = smooth((f - 0.15) / 0.7); this.pebbles.visible = f > 0.02; this.pebbles.position.y = -0.34 * (1 - smooth(f * 1.6));
    this.mark.rotation.set(-0.06 + s.my * 0.2 + Math.sin(t * 0.5) * 0.04 - hero * 0.5, s.mx * 0.42 + Math.sin(t * 0.37) * 0.24 - (1 - outExpo(s.intro)) * 2.2 + hero * 0.7, Math.sin(t * 0.43) * 0.025 - hero * 0.16);
    this.mark.scale.setScalar(mix(1, 0.64, tall) * mix(0.95, 0.8, end) * (1 - 0.09 * (s.side ?? 0) * (1 - tall)));
    const flick = 1 + 0.025 * Math.sin(t * 9) * Math.sin(t * 2.3);
    const lit = smooth(s.intro * 1.4);
    this.glow.position.set(0, y - 0.15, 0.7);
    this.glow.intensity = 30 * flick * lit * (1 - f);
    this.moonLight.intensity = mix(1.25, 0.62, f); this.sky2.intensity = mix(0.55, 1.05, f); this.sky2.color.lerpColors(SKY, DEEP, f);
    this.halo.position.copy(this.mark.position).z -= 1;
    (this.halo.material as THREE.SpriteMaterial).opacity = 0.5 * flick * lit * (1 - f);
    this.plates.set(s.intro, t, flick);
    this.tintTo(s.tint);

    // camera: drifts with the pointer, pushes in on scroll, drops low for the closing shot
    const cam = this.camera;
    cam.fov = mix(34, 46, tall);
    cam.position.set(s.mx * 0.32, mix(2.15, 1.15, end) - s.my * 0.14 + hero * 0.25, mix(8.6, 9.2, end) + tall * 0.6 - hero * 2.1 + (1 - outExpo(s.intro)) * 1.6);
    const side = (s.side ?? 0) * (1 - tall), yaw = s.yaw ?? 0;
    if (yaw) { const { x, z } = cam.position; cam.position.x = x * Math.cos(yaw) + z * Math.sin(yaw); cam.position.z = z * Math.cos(yaw) - x * Math.sin(yaw); }
    cam.lookAt(-side * Math.cos(yaw), mix(1.98, 1.7, end) + hero * 0.35, side * Math.sin(yaw));
    if (f > 0) { // over the stones: low enough to read them, moving up the valley as the page moves
      const run = Math.abs((((s.travel ?? 0) * 0.62) % 24) - 12), z = -8.5 + run, x = s.mx * 0.3 + Math.sin(run * 0.45) * 0.9;
      const at = new THREE.Vector3(x, ground(x, z) * 0.6 + mix(3.3, 3.9, tall) - s.my * 0.1, z), q = cam.quaternion.clone();
      cam.position.lerp(at, f);
      cam.lookAt(cam.position.x + s.mx * 0.12, -0.4, cam.position.z - 1.75);
      cam.quaternion.slerpQuaternions(q, cam.quaternion.clone(), f);
    }
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    this.pointer(s, f);
    this.onFrame?.(s);
    const bloom = this.bloom.enabled; if (f > 0.98) this.bloom.enabled = false; // nothing glows down here, so the pass is free to rest
    this.composer.render();
    this.bloom.enabled = bloom;
  }

  /** The lamp and the sparks, both led by the pointer. */
  private pointer(s: NightState, f: number) {
    const dt = this.lastT < 0 ? 0.016 : Math.min(0.05, Math.max(0, s.t - this.lastT)); this.lastT = s.t;
    const on = !!s.ptr?.on, cam = this.camera, drift = (s.travel ?? 0) * 1.3;
    // without a mouse the lamp wanders with the scroll
    const px = on ? s.ptr!.x : Math.sin(drift + 0.6) * 0.45, py = on ? s.ptr!.y : 0.25 + Math.sin(drift * 0.7) * 0.3;
    const dir = this.ray.set(px, -py, 0.5).unproject(cam).sub(cam.position).normalize(), o = cam.position;
    // where the pointer's ray meets the ground
    let k = 1.2, hit = false;
    for (let i = 0; i < 46 && k < 17; i++) { const gap = o.y + dir.y * k - ground(o.x + dir.x * k, o.z + dir.z * k); if (gap < 0.04) { hit = true; break; } k += Math.max(0.05, gap * 0.55); }
    const tx = o.x + dir.x * k, tz = o.z + dir.z * k, ease = 1 - Math.exp(-dt * 9);
    const before = this.spot.x + this.spot.z + this.lampOn;
    if (hit) { const ty = ground(tx, tz) + mix(0.55, 0.62, f); if (this.lampOn < 0.02) this.spot.set(tx, ty, tz); else { this.spot.x += (tx - this.spot.x) * ease; this.spot.y += (ty - this.spot.y) * ease; this.spot.z += (tz - this.spot.z) * ease; } }
    const want = hit && (on || f > 0.5) ? 1 : 0;
    this.lampOn += (want - this.lampOn) * (1 - Math.exp(-dt * 4));
    this.lamp.position.copy(this.spot); this.lamp.distance = mix(7, 3.6, f);
    const reach = this.spot.distanceTo(o);
    this.lamp.intensity = this.lampOn * mix(2.2 + reach * 0.42, 1.9, f) * smooth(s.intro * 1.4);

    // the pointer, at the mark's depth
    const home = this.mark.position, fwd = cam.getWorldDirection(new THREE.Vector3()), deep = Math.max(2, fwd.dot(home.clone().sub(o))) / Math.max(0.2, fwd.dot(dir));
    if (on) this.pull.lerp(dir.clone().multiplyScalar(deep).add(o), 1 - Math.exp(-dt * 7));
    this.follow += ((on ? 1 : 0) - this.follow) * (1 - Math.exp(-dt * 2));
    this.rush = Math.min(1, Math.max(0, this.rush + (f > 0.12 ? dt / 0.9 : -dt / 0.35)));
    const show = f < 0.999 || this.rush < 1 || (this.moved = this.moved + dt) < 2; if (f < 0.999) this.moved = 0;
    const nest = this.swarm ?? (f > 0 ? home.clone().setY(home.y - f * 2.2) : home), m = this.sparks.mesh, u = m.material.uniforms;
    m.visible = show;
    u.uT!.value = s.t; u.uOn!.value = smooth(s.intro * 1.2);
    if (show) this.sparks.step({ dt, t: s.t, home: nest, pull: this.pull, follow: this.follow, eye: o, rush: this.rush * this.rush, ground });
    this.calm = !show && Math.abs(this.spot.x + this.spot.z + this.lampOn - before) < 0.0006;
  }

  dispose() { this.composer.dispose(); this.renderer.dispose(); this.scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); }); }
}
