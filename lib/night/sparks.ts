import * as THREE from "three";

/** What the sparks feel in one step. */
export interface SparkForces {
  dt: number; t: number;
  home: THREE.Vector3; // the mark
  pull: THREE.Vector3; // where the pointer is, at the mark's depth
  follow: number; // 0 → 1: how much the pointer leads them
  eye: THREE.Vector3; // camera: they rush past it when you scroll away
  rush: number; // 0 → 1
  ground: (x: number, z: number) => number;
}

/**
 * Embers with weight: they drift on a swirling air current, lean toward the pointer, slide off the mark, bounce off the
 * stones and fly past the lens when the page scrolls on. Each one is drawn as a streak along its own movement.
 */
export class Sparks {
  mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private pos: Float32Array; private vel: Float32Array; private seed: Float32Array; private age: Float32Array;
  private posA: THREE.InstancedBufferAttribute; private velA: THREE.InstancedBufferAttribute; private ageA: THREE.InstancedBufferAttribute;
  private born = false;

  constructor(private n: number, private rand: () => number) {
    this.pos = new Float32Array(n * 3); this.vel = new Float32Array(n * 3); this.seed = new Float32Array(n * 4); this.age = new Float32Array(n);
    for (let i = 0; i < n * 4; i++) this.seed[i] = rand();
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const dyn = (a: Float32Array, s: number) => { const b = new THREE.InstancedBufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); return b; };
    g.setAttribute("iPos", (this.posA = dyn(this.pos, 3))); g.setAttribute("iVel", (this.velA = dyn(this.vel, 3))); g.setAttribute("iAge", (this.ageA = dyn(this.age, 1)));
    g.setAttribute("iSeed", new THREE.InstancedBufferAttribute(this.seed, 4));
    g.instanceCount = n;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uAspect: { value: 1 }, uOn: { value: 0 }, uShutter: { value: 0.034 } },
      vertexShader: `attribute vec3 iPos,iVel;attribute float iAge;attribute vec4 iSeed;
      uniform float uT,uAspect,uOn,uShutter;varying vec3 vC;varying float vA,vL,vH;varying vec2 vQ;
      void main(){
        vec4 a=viewMatrix*vec4(iPos,1.),b=viewMatrix*vec4(iPos-iVel*uShutter,1.);
        float d=max(-a.z,.2);b.z=min(b.z,-.2);
        vec4 ca=projectionMatrix*a,cb=projectionMatrix*b;
        vec2 sa=ca.xy/ca.w*vec2(uAspect,1.),sb=cb.xy/cb.w*vec2(uAspect,1.);
        vec2 dir=sa-sb;float len=length(dir);dir=len>1e-4?dir/len:vec2(1.,0.);
        float near=smoothstep(3.6,1.,d);
        float r=(.0044+.0095*pow(iSeed.w,4.))*(1.+near*.7)*projectionMatrix[1][1]/d;
        len=min(len,r*13.);
        float h=len*.5+r;vL=h/r;vQ=position.xy*vec2(vL,1.);vH=position.x*.5+.5;
        vec2 o=sa-dir*len*.5+dir*position.x*h+vec2(-dir.y,dir.x)*position.y*r;
        gl_Position=vec4(o/vec2(uAspect,1.)*ca.w,ca.z,ca.w);if(-a.z<.25)gl_Position=vec4(2.,2.,2.,1.);
        vC=iSeed.z<.62?vec3(1.,.58,.24):iSeed.z<.8?vec3(.62,.42,1.):vec3(1.,.84,.68);
        float tw=.7+.3*sin(uT*(3.+iSeed.y*7.)+iSeed.x*60.);
        vA=(.35+.65*iSeed.y)*smoothstep(0.,.1,iAge)*smoothstep(1.,.75,iAge)*tw*uOn*mix(1.,.45,near)*inversesqrt(1.+.12*(vL-1.));
      }`,
      fragmentShader: `varying vec3 vC;varying float vA,vL,vH;varying vec2 vQ;
      void main(){float d=length(vec2(max(abs(vQ.x)-(vL-1.),0.),vQ.y));float a=smoothstep(1.,.35,d)*vA*mix(1.,.12+.88*vH,min(1.,(vL-1.)*.4));if(a<.01)discard;
      gl_FragColor=vec4(vC*(1.15+2.2*smoothstep(.55,0.,d)),a);}`,
    }));
    this.mesh.frustumCulled = false;
  }

  private spawn(i: number, home: THREE.Vector3, wide: number) {
    const r = Math.cbrt(this.rand()) * wide, a = this.rand() * 6.283, y = this.rand() * 2 - 1, q = Math.sqrt(1 - y * y), k = i * 3;
    this.pos[k] = home.x + Math.cos(a) * q * r * 1.35; this.pos[k + 1] = home.y + y * r * 0.85 - 0.25; this.pos[k + 2] = home.z + Math.sin(a) * q * r;
    this.vel[k] = this.vel[k + 1] = this.vel[k + 2] = 0;
  }

  step({ dt, t, home, pull, follow, eye, rush, ground }: SparkForces) {
    const { pos: p, vel: v, seed: s, age, n } = this;
    if (!this.born) { this.born = true; for (let i = 0; i < n; i++) { this.spawn(i, home, 3.6); age[i] = this.rand(); } }
    const ax = eye.x - home.x, ay = eye.y - home.y, az = eye.z - home.z, al = Math.hypot(ax, ay, az) || 1, ease = 1 - Math.exp(-dt * 2.4);
    for (let i = 0; i < n; i++) {
      const k = i * 3, q = i * 4, s0 = s[q]!, s1 = s[q + 1]!, s2 = s[q + 2]!, s3 = s[q + 3]!;
      if (rush < 0.02) { age[i]! += dt * (0.035 + 0.09 * s1); if (age[i]! > 1) { age[i] = 0; this.spawn(i, home, 2.6 + s2 * 1.6); } }
      let x = p[k]!, y = p[k + 1]!, z = p[k + 2]!, vx = v[k]!, vy = v[k + 1]!, vz = v[k + 2]!;
      // air: two layers of swirl, always divergence-free so they never pile up
      const f = 0.85, g = 2.1, w = t * 0.22;
      const cx = Math.sin(z * f + w) + Math.cos(y * f - w) + 0.5 * (Math.sin(z * g - w * 2) + Math.cos(y * g + 1.7));
      const cy = Math.sin(x * f + w * 0.7) + Math.cos(z * f) + 0.5 * (Math.sin(x * g + 2.1) + Math.cos(z * g + w * 2));
      const cz = Math.sin(y * f) + Math.cos(x * f + w) + 0.5 * (Math.sin(y * g + w) + Math.cos(x * g - 0.6));
      // each keeps its own place in the swarm, so the pointer gathers a cloud and not a dot
      const lead = follow * (s3 < 0.8 ? 0.6 + 0.4 * s0 : 0.12), loose = (1.5 + 2.4 * s1) * (1 - 0.35 * follow);
      const ox = (s0 - 0.5) * loose * 1.5, oy = (s1 - 0.5) * loose, oz = (s2 - 0.5) * loose;
      const gx = home.x + (pull.x - home.x) * lead + ox, gy = home.y + (pull.y - home.y) * lead + oy, gz = home.z + (pull.z - home.z) * lead + oz;
      const away = Math.abs(gx - x) + Math.abs(gy - y) + Math.abs(gz - z); // strays hurry home
      const hold = (1 + Math.max(0, away - 6) * 0.16) * (0.25 + (0.3 + 1.1 * s0) * (0.2 + follow)) * (1 - rush), air = 0.2 + 0.34 * s2;
      vx += ((gx - x) * hold + cx * air - vx) * ease; vy += ((gy - y) * hold + cy * air + 0.05 - vy) * ease; vz += ((gz - z) * hold + cz * air - vz) * ease;
      // the mark is solid
      const mx = x - home.x, my = y - home.y, mz = z - home.z, ell = Math.sqrt(mx * mx * 0.4 + my * my + mz * mz * 1.6) || 1;
      if (ell < 1) { const k2 = ((1 - ell) * 7 * dt) / ell; vx += mx * k2; vy += my * k2; vz += mz * k2; }
      if (rush > 0.01) { // past the lens and on, each at its own pace
        const fl = Math.hypot(mx, my, mz) || 1, u = rush * (0.25 + 1.3 * s1) * 16 * dt;
        vx += ((ax / al) * (0.8 + s0 * 1.2) + (mx / fl) * 0.7 + (s2 - 0.5) * 1.3) * u; vy += ((ay / al) * 0.9 + (my / fl) * 0.6 + (s0 - 0.5) * 1.3) * u; vz += ((az / al) * (0.8 + s0 * 1.2) + (mz / fl) * 0.5) * u;
      }
      x += vx * dt; y += vy * dt; z += vz * dt;
      if (rush > 0.4) { const dx = x - home.x, dy = y - home.y, dz = z - home.z, d = Math.hypot(dx, dy, dz); if (d > 15) { const c = 15 / d; x = home.x + dx * c; y = home.y + dy * c; z = home.z + dz * c; vx *= 0.9; vy *= 0.9; vz *= 0.9; } }
      if (y < 1.6) { const fl = ground(x, z) + 0.03; if (y < fl) { y = fl; vy = Math.abs(vy) * 0.45; } }
      p[k] = x; p[k + 1] = y; p[k + 2] = z; v[k] = vx; v[k + 1] = vy; v[k + 2] = vz;
    }
    this.posA.needsUpdate = this.velA.needsUpdate = this.ageA.needsUpdate = true;
  }
}
