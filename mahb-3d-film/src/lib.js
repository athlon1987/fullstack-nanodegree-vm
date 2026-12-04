// Shared helpers: maths, easing, deterministic randomness, textures, screen projection.
import * as THREE from 'three';

export const W = 1920, H = 1080;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (x, a, b) => clamp((x - a) / (b - a));
export const sstep = (a, b, x) => { const t = range(x, a, b); return t * t * (3 - 2 * t); };
export const fract = x => x - Math.floor(x);
export const ease = {
  outCubic: t => 1 - Math.pow(1 - t, 3),
  inCubic: t => t * t * t,
  inOutCubic: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inOutExpo: t => t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
  outBack: t => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  outQuint: t => 1 - Math.pow(1 - t, 5),
};
// eased progress of x through [a,b]
export const ep = (x, a, b, fn = ease.outCubic) => fn(range(x, a, b));

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const COL = {
  navy: new THREE.Color('#041026'),
  navy2: new THREE.Color('#0a2552'),
  blue: new THREE.Color('#1f7bff'),
  cyan: new THREE.Color('#58c8ff'),
  ice: new THREE.Color('#bfe9ff'),
  orange: new THREE.Color('#ff7a2e'),
  gold: new THREE.Color('#ffb648'),
  white: new THREE.Color('#ffffff'),
};

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  if (draw) draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { canvas: c, ctx, tex };
}

let _glow;
export function glowTexture() {
  if (_glow) return _glow;
  _glow = canvasTexture(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(255,255,255,0.75)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.18)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }).tex;
  _glow.colorSpace = THREE.NoColorSpace;
  return _glow;
}

export function glowSprite(color, size, opacity = 1) {
  const m = new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  const s = new THREE.Sprite(m);
  s.scale.set(size, size, 1);
  return s;
}

// Big gradient backdrop sphere
export function backdrop(top = '#0b2a5e', bottom = '#020814', glowCol = '#1d5fbf', glowPos = new THREE.Vector3(0, 0.1, -1), glowAmt = 0.6, glowPow = 6) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      top: { value: new THREE.Color(top) }, bottom: { value: new THREE.Color(bottom) },
      glow: { value: new THREE.Color(glowCol) }, gdir: { value: glowPos.clone().normalize() }, gamt: { value: glowAmt }, gpow: { value: glowPow },
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 top, bottom, glow; uniform vec3 gdir; uniform float gamt; uniform float gpow; varying vec3 vDir;
      void main(){ float h = clamp(vDir.y*0.5+0.5,0.,1.); vec3 c = mix(bottom, top, smoothstep(0.2,0.85,h));
      float g = pow(max(dot(normalize(vDir), gdir),0.), gpow); c += glow * g * gamt; gl_FragColor = vec4(c,1.); }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), mat);
  m.frustumCulled = false;
  m.renderOrder = -10;
  return m;
}

// project world position into 1920x1080 overlay pixels
const _v = new THREE.Vector3();
export function toScreen(pos, camera) {
  _v.copy(pos).project(camera);
  return { x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H, z: _v.z, on: _v.z < 1 };
}

// Floating dust / bokeh particles (deterministic, animated in shader)
export function dust(count = 600, spread = [40, 20, 40], color = '#9cc7ff', size = 0.08, seed = 7) {
  const r = rng(seed);
  const pos = new Float32Array(count * 3), ph = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (r() - 0.5) * spread[0];
    pos[i * 3 + 1] = (r() - 0.5) * spread[1];
    pos[i * 3 + 2] = (r() - 0.5) * spread[2];
    ph[i] = r() * 100;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uSize: { value: size }, uOpacity: { value: 1 } },
    vertexShader: `attribute float ph; uniform float uTime; uniform float uSize; varying float vA;
      void main(){ vec3 p = position; p.y += sin(uTime*0.3+ph)*0.6; p.x += cos(uTime*0.2+ph*1.3)*0.5;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = uSize * 900. / -mv.z; vA = 0.5+0.5*sin(uTime*0.8+ph*3.); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vA;
      void main(){ float d = length(gl_PointCoord-0.5); float a = smoothstep(0.5,0.0,d); gl_FragColor = vec4(uColor, a*a*vA*uOpacity*0.7); }`,
  });
  const p = new THREE.Points(g, mat);
  p.frustumCulled = false;
  return p;
}

// Songket-inspired geometric pattern (Malaysian woven textile motif)
export function songketTexture(size = 512, line = 'rgba(255,190,90,0.9)', bg = 'rgba(0,0,0,0)') {
  return canvasTexture(size, size, (ctx, w) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, w);
    ctx.strokeStyle = line; ctx.lineWidth = w / 170;
    const n = 4, s = w / n;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
      const cx = i * s, cy = j * s;
      // eight-pointed star (bunga tabur)
      ctx.beginPath();
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2, rr = k % 2 ? s * 0.16 : s * 0.34;
        ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.07, 0, Math.PI * 2); ctx.stroke();
      // diamond lattice between motifs
      const dx = cx + s / 2, dy = cy + s / 2;
      ctx.beginPath(); ctx.moveTo(dx, dy - s * 0.22); ctx.lineTo(dx + s * 0.22, dy); ctx.lineTo(dx, dy + s * 0.22); ctx.lineTo(dx - s * 0.22, dy); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(dx, dy - s * 0.1); ctx.lineTo(dx + s * 0.1, dy); ctx.lineTo(dx, dy + s * 0.1); ctx.lineTo(dx - s * 0.1, dy); ctx.closePath(); ctx.stroke();
    }
  });
}

export function latLonToVec3(lat, lon, r) {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

export async function loadJSON(url) { return (await fetch(url)).json(); }
export function loadTexture(url) {
  return new Promise(res => new THREE.TextureLoader().load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }));
}

// simple dark asphalt / terrazzo texture
export function noiseTexture(size = 512, base = [20, 24, 32], amp = 14, seed = 3) {
  const r = rng(seed);
  const t = canvasTexture(size, size, (ctx, w, h) => {
    const img = ctx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const n = (r() - 0.5) * amp;
      img.data[i * 4] = base[0] + n; img.data[i * 4 + 1] = base[1] + n; img.data[i * 4 + 2] = base[2] + n; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }).tex;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
