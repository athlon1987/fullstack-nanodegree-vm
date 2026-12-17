// Film engine: deterministic timeline, scene cross-fades, bloom and a cinematic grade.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { W, H, lerp, sstep, range, clamp } from './lib.js';
import { loadPeople } from './people.js';


export const DURATION = 117.5;

const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.localClippingEnabled = true;
stage.insertBefore(renderer.domElement, stage.firstChild);

const rtOpts = { type: THREE.HalfFloatType, samples: 4, colorSpace: THREE.LinearSRGBColorSpace };
const accOpts = { type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace };
const rtA = new THREE.WebGLRenderTarget(W, H, accOpts);
const rtB = new THREE.WebGLRenderTarget(W, H, accOpts);

class MixPass extends Pass {
  constructor() {
    super();
    this.material = new THREE.ShaderMaterial({
      uniforms: { tA: { value: rtA.texture }, tB: { value: rtB.texture }, uMix: { value: 0 }, uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }`,
      fragmentShader: `uniform sampler2D tA, tB; uniform float uMix, uTime; varying vec2 vUv;
        void main(){ vec3 a = texture2D(tA, vUv).rgb; vec3 b = texture2D(tB, vUv).rgb;
          // luminance-keyed dissolve: bright parts of the incoming shot burn through first
          float lb = dot(b, vec3(0.3,0.59,0.11));
          float m = smoothstep(0., 1., clamp(uMix*1.35 - 0.35 + lb*0.35*uMix, 0., 1.));
          gl_FragColor = vec4(mix(a, b, m), 1.); }`,
      depthTest: false, depthWrite: false,
    });
    this.fsQuad = new FullScreenQuad(this.material);
  }
  render(renderer, writeBuffer) {
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.fsQuad.render(renderer);
  }
}

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, uTime: { value: 0 }, uFlash: { value: 0 }, uFlashCol: { value: new THREE.Color(1, 0.92, 0.8) },
    uZoom: { value: 0 }, uCA: { value: 0.6 }, uVig: { value: 0.55 }, uGrain: { value: 0.035 }, uFade: { value: 0 }, uFadeCol: { value: new THREE.Color(0.002, 0.008, 0.02) },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime, uFlash, uZoom, uCA, uVig, uGrain, uFade; uniform vec3 uFlashCol, uFadeCol; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
    void main(){
      vec2 c = vUv - 0.5;
      vec3 col = vec3(0.);
      if (uZoom > 0.002) {
        for (int i = 0; i < 16; i++) { float s = 1. - uZoom*float(i)/15.; col += texture2D(tDiffuse, 0.5 + c*s).rgb; }
        col /= 16.;
      } else {
        float k = uCA * 0.012 * dot(c,c);
        col.r = texture2D(tDiffuse, 0.5 + c*(1.+k)).r;
        col.g = texture2D(tDiffuse, vUv).g;
        col.b = texture2D(tDiffuse, 0.5 + c*(1.-k)).b;
      }
      float v = smoothstep(1.05, 0.25, length(c*vec2(1.0,0.85)));
      col *= mix(1., v, uVig);
      col += uFlashCol * uFlash;
      col = mix(col, uFadeCol, uFade);
      float g = hash(vUv*vec2(1920.,1080.) + fract(uTime*7.13)*100.) - 0.5;
      col += g * uGrain * (0.25 + sqrt(max(col.g,0.)) * 0.5);
      gl_FragColor = vec4(max(col, 0.), 1.);
    }`,
};

const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));
const mixPass = new MixPass();
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.8, 0.5, 0.75);
const grade = new ShaderPass(GradeShader);
composer.addPass(mixPass);
composer.addPass(bloom);
composer.addPass(grade);
composer.addPass(new OutputPass());

// Shared context for scenes
const pmrem = new THREE.PMREMGenerator(renderer);
const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

async function loadFont(url) {
  const loader = new TTFLoader();
  loader.reversed = true; // CFF (.otf) outlines wind opposite to TrueType; keeps glyph counters (0, 4, 6, 8, 9) as holes
  const json = await new Promise((res, rej) => loader.load(url, res, undefined, rej));
  return new Font(json);
}

// Cut accents: flashes and zoom-blur punches on music hits
const ACCENTS = [
  { t: 15.0, flash: 0.9, zoom: 0.18, pre: 0.25, post: 0.55 },
  { t: 20.6, flash: 0.8, zoom: 0.26, pre: 0.3, post: 0.5 },     // hard cut KLIA -> kerbside on the drop
  { t: 27.6, flash: 0.45, zoom: 0.16, pre: 0.2, post: 0.45 },
  { t: 35.1, flash: 0.35, zoom: 0.2, pre: 0.22, post: 0.45 },
  { t: 43.1, flash: 0.35, zoom: 0.2, pre: 0.22, post: 0.45 },
  { t: 50.6, flash: 0.35, zoom: 0.2, pre: 0.22, post: 0.45 },
  { t: 54.2, flash: 0.3, zoom: 0.24, pre: 0.25, post: 0.4 },
  { t: 57.6, flash: 0.7, zoom: 0.14, pre: 0.2, post: 0.5 },
  { t: 65.1, flash: 0.35, zoom: 0.2, pre: 0.22, post: 0.45 },
  { t: 66.975, flash: 0.3, zoom: 0.22, pre: 0.25, post: 0.4 },  // aerobridge: apron -> inside the bridge
  { t: 69.7875, flash: 0.45, zoom: 0.2, pre: 0.25, post: 0.45 }, // aerobridge -> runway take-off
  { t: 87.0, flash: 1.5, zoom: 0.3, pre: 0.5, post: 0.6 },     // Penang on the drop
  { t: 94.5, flash: 0.7, zoom: 0.14, pre: 0.2, post: 0.5 },
  { t: 100.5, flash: 0.2, zoom: 0.08, pre: 0.15, post: 0.5 },
  { t: 112.0, flash: 0.55, zoom: 0.12, pre: 0.25, post: 0.6 },
];
function accent(t) {
  let f = 0, z = 0;
  for (const a of ACCENTS) {
    const d = t - a.t;
    let e = 0;
    if (d < 0 && d > -a.pre) e = Math.pow(1 + d / a.pre, 2.2);
    else if (d >= 0 && d < a.post) e = Math.pow(1 - d / a.post, 2.0);
    f += e * a.flash; z += e * a.zoom;
  }
  return { f, z };
}

let scenes = [];
let ready = false;

async function init() {
  await document.fonts.ready;
  await Promise.all(['400 20px Inter', '600 20px Inter', '700 20px "Inter Display"', '800 20px "Inter Display"', '500 20px "Inter Display"'].map(f => document.fonts.load(f)));
  const fonts = {
    bold: await loadFont('assets/InterDisplay-Bold.otf'),
    xbold: await loadFont('assets/InterDisplay-ExtraBold.otf'),
  };
  const only0 = new URLSearchParams(location.search).get('only');
  if (!only0 || /k0[678]|s08|s10/.test(only0)) await loadPeople();
  const ctx = { renderer, envMap, fonts };
  const names = ['s01_hero', 's02_globe', 's03_klia', 's06_arrive', 'k06_checkin', 's07_dwell', 'k07_pier', 's08_move', 'k08_satellite', 's10_aerobridge', 's04_beyond', 's05_growing', 's05b_penang', 's09_network', 's11_partner', 's12_build'];
  const only = new URLSearchParams(location.search).get('only');
  scenes = [];
  for (const n of names) {
    if (only && !only.split(',').includes(n.slice(0, 3))) continue;
    let mod;
    try { mod = await import(`./scenes/${n}.js`); } catch (e) { console.warn('scene missing', n, String(e)); continue; }
    scenes.push(await mod.default(ctx));
  }
  // warm up: compile every scene once
  for (const s of scenes) { s.update(0.01, s.start + 0.01); renderer.compile(s.scene, s.camera); }
  ready = true;
  window.FILM_READY = true;
}

// The soundtrack is 128 BPM (bar = 1.875 s). The film is authored in "film time"; this map nudges
// it onto the music so every cut and accent lands on a bar line. Pairs are [film t, music t].
const SYNC = [[0, 0], [15, 15], [20.6, 20.625], [27.6, 28.125], [35.1, 35.625], [43.1, 43.125], [50.6, 50.625], [54.2, 54.375], [57.6, 58.125], [65.1, 65.625], [72.6, 73.125], [81.2, 80.625], [87, 88.125], [94.5, 95.625], [100.5, 101.25], [112, 112.5], [117.5, 117.5]];
function filmTime(T) {
  if (T <= 0) return T;
  for (let i = 1; i < SYNC.length; i++) {
    const [f0, m0] = SYNC[i - 1], [f1, m1] = SYNC[i];
    if (T <= m1) return f0 + (T - m0) * (f1 - f0) / (m1 - m0);
  }
  return T;
}

// Motion blur: each frame averages several sub-frames across a 180° shutter
const rtOne = new THREE.WebGLRenderTarget(W, H, rtOpts);
const blit = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms: { t: { value: null }, w: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D t; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(t, vUv).rgb*w, 1.); }`,
  blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true,
}));
let MB = parseInt(new URLSearchParams(location.search).get('mb') || '6');
function samplesAt(t) { return t > 0.15 && t < 4.0 ? Math.max(MB, 12) : MB; }

function renderScene(S, target, T, tc, N) {
  renderer.autoClear = false;
  renderer.setRenderTarget(target); renderer.clear();
  const shutter = 0.5 / 24;
  for (let i = 0; i < N; i++) {
    const ti = N === 1 ? tc : Math.min(S.end - 1e-4, Math.max(S.start, filmTime(T + ((i + 0.5) / N - 0.5) * shutter)));
    S.update(ti - S.start, ti);
    renderer.setRenderTarget(rtOne); renderer.clear(); renderer.render(S.scene, S.camera);
    renderer.setRenderTarget(target);
    blit.material.uniforms.t.value = rtOne.texture; blit.material.uniforms.w.value = 1 / N;
    blit.render(renderer);
  }
  S.update(tc - S.start, tc); // leave the HTML overlay at the frame's centre time
  renderer.autoClear = true;
}

// T is video (music) time in seconds
function renderAt(T) {
  if (!ready) return false;
  const t = filmTime(T);
  const N = samplesAt(t);
  const active = scenes.filter(s => t >= s.start && t < s.end);
  for (const s of scenes) if (!active.includes(s)) s.layer.style.display = 'none';
  let A = active[0], B = active[1];
  if (!A) A = scenes[scenes.length - 1];
  for (const s of active) s.layer.style.display = 'block';
  renderScene(A, rtA, T, t, N);
  let mix = 0;
  if (B) {
    renderScene(B, rtB, T, t, N);
    mix = range(t, B.start, A.end);
    A.layer.style.opacity = (1 - sstep(0.0, 0.6, mix)).toFixed(3);
    B.layer.style.opacity = sstep(0.4, 1.0, mix).toFixed(3);
  } else {
    A.layer.style.opacity = '1';
  }
  renderer.setRenderTarget(null);
  mixPass.material.uniforms.uMix.value = mix;
  const bA = A.bloom || [0.8, 0.5, 0.75], bB = B ? (B.bloom || bA) : bA;
  bloom.strength = lerp(bA[0], bB[0], mix);
  bloom.radius = lerp(bA[1], bB[1], mix);
  bloom.threshold = lerp(bA[2], bB[2], mix);
  const ac = accent(t);
  const u = grade.uniforms;
  u.uTime.value = T;
  u.uFlash.value = ac.f;
  u.uZoom.value = ac.z;
  // gentle fade in at the head and out at the very tail
  u.uFade.value = Math.max(1 - range(T, 0, 0.6), range(T, DURATION - 0.45, DURATION));
  composer.render();
  return true;
}
// render a still at film time (for review tools)
window.renderFilm = t => { let lo = 0, hi = DURATION; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (filmTime(m) < t) lo = m; else hi = m; } return renderAt((lo + hi) / 2); };
window.setMB = n => { MB = n; };
window.renderAt = renderAt;
window.FILM_DURATION = DURATION;

init().catch(e => { console.error('INIT FAILED', e && e.stack || e); window.FILM_ERROR = String(e && e.stack || e); });

// Interactive preview: index.html?play  (or ?t=12.5 for a still)
const qs = new URLSearchParams(location.search);
if (qs.has('t')) {
  const t = parseFloat(qs.get('t'));
  const iv = setInterval(() => { if (ready) { clearInterval(iv); window.renderFilm(t); } }, 50);
}
if (qs.has('play')) {
  const audio = new Audio('assets/soundtrack.m4a');
  const iv = setInterval(() => {
    if (!ready) return;
    clearInterval(iv);
    document.body.addEventListener('click', () => audio.play(), { once: true });
    const loop = () => { renderAt(audio.currentTime || 0); requestAnimationFrame(loop); };
    loop();
  }, 50);
}
