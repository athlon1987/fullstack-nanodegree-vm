// HTML typography overlay. Every animation is a pure function of time so frames render deterministically.
import { clamp, range, ease } from './lib.js';

export const ROOT = document.getElementById('ui');

export function mk(parent, cls = '', html = '', style = {}) {
  const e = document.createElement('div');
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  Object.assign(e.style, style);
  (parent || ROOT).appendChild(e);
  return e;
}

export function layer() {
  const l = mk(ROOT, 'layer');
  l.style.display = 'none';
  return l;
}

// split text into word spans for staggered reveals
export function splitWords(el) {
  const words = el.textContent.split(/(\s+)/);
  el.innerHTML = '';
  const spans = [];
  for (const w of words) {
    if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(' ')); continue; }
    const outer = document.createElement('span');
    outer.className = 'wmask';
    const inner = document.createElement('span');
    inner.className = 'w';
    inner.textContent = w;
    outer.appendChild(inner);
    el.appendChild(outer);
    spans.push(inner);
  }
  el._words = spans;
  return spans;
}

// in/out envelope: rises in at tIn, leaves at tOut
export function env(t, tIn, tOut = 1e9, din = 0.6, dout = 0.45) {
  const a = ease.outCubic(range(t, tIn, tIn + din));
  const b = 1 - ease.inCubic(range(t, tOut - dout, tOut));
  return Math.min(a, b);
}

export function setFade(el, t, tIn, tOut = 1e9, opts = {}) {
  const { din = 0.7, dout = 0.45, dy = 26, blur = 10, scale = 0 } = opts;
  const a = ease.outCubic(range(t, tIn, tIn + din));
  const b = ease.inCubic(range(t, tOut - dout, tOut));
  const o = Math.min(a, 1 - b);
  el.style.opacity = o.toFixed(3);
  const y = (1 - a) * dy - b * dy * 0.5;
  const s = 1 + (1 - a) * scale;
  el.style.transform = `translate3d(0,${y.toFixed(2)}px,0) scale(${s.toFixed(4)})`;
  const bl = (1 - a) * blur + b * blur * 0.6;
  el.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : 'none';
  el.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
  return o;
}

// word-by-word masked rise
export function revealWords(el, t, tIn, tOut = 1e9, stagger = 0.055, dur = 0.7) {
  const ws = el._words || splitWords(el);
  const out = ease.inCubic(range(t, tOut - 0.45, tOut));
  ws.forEach((w, i) => {
    const a = ease.outQuint(range(t, tIn + i * stagger, tIn + i * stagger + dur));
    w.style.transform = `translate3d(0,${((1 - a) * 105).toFixed(1)}%,0)`;
    w.style.opacity = (Math.min(1, a * 1.4) * (1 - out)).toFixed(3);
  });
  el.style.visibility = t < tIn - 0.01 || out >= 1 ? 'hidden' : 'visible';
  el.style.filter = out > 0.01 ? `blur(${(out * 8).toFixed(2)}px)` : 'none';
}

export function place(el, x, y, anchor = 'center') {
  let tx = '-50%', ty = '-50%';
  if (anchor === 'left') tx = '0%';
  if (anchor === 'right') tx = '-100%';
  if (anchor === 'top') ty = '0%';
  if (anchor === 'topleft') { tx = '0%'; ty = '0%'; }
  if (anchor === 'bottomleft') { tx = '0%'; ty = '-100%'; }
  el.style.left = `${x.toFixed(1)}px`;
  el.style.top = `${y.toFixed(1)}px`;
  el.style.translate = `${tx} ${ty}`;
}

// Callout block used by section scenes: an airport-signage tag (plane glyph + kicker), white headline, grey subline
const PLANE = '<svg viewBox="0 0 24 24"><path fill="#ff8a3d" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
export function callout(parent, kicker, head, sub, opts = {}) {
  const c = mk(parent, 'callout', '', opts.style || {});
  const tag = mk(c, 'tag');
  const ico = mk(tag, 'ico', PLANE);
  const k = mk(tag, 'kicker', kicker);
  const h = mk(c, 'chead', head);
  const s = sub ? mk(c, 'csub', sub) : null;
  splitWords(h);
  c.update = (t, tIn, tOut = 1e9) => {
    const vis = t > tIn - 0.05 && t < tOut + 0.05;
    c.style.visibility = vis ? 'visible' : 'hidden';
    const g = ease.outExpo(range(t, tIn, tIn + 0.8));
    const go = ease.inCubic(range(t, tOut - 0.45, tOut));
    // the tag opens from its centre
    const cx = ((1 - g) * 50).toFixed(2);
    tag.style.clipPath = `inset(0 ${cx}% 0 ${cx}% round 40px)`;
    tag.style.opacity = (Math.min(1, g * 3) * (1 - go)).toFixed(3);
    ico.style.transform = `rotate(${((1 - ease.outCubic(range(t, tIn, tIn + 0.9))) * -90).toFixed(1)}deg)`;
    setFade(k, t, tIn + 0.2, tOut, { dy: 0, blur: 3, din: 0.5 });
    k.style.letterSpacing = `${(0.16 - 0.09 * ease.outCubic(range(t, tIn, tIn + 1.2))).toFixed(3)}em`;
    revealWords(h, t, tIn + 0.15, tOut);
    if (s) setFade(s, t, tIn + 0.55, tOut, { dy: 14, blur: 6 });
  };
  return c;
}

// Sources are no longer shown on screen; kept as a no-op so scenes stay simple
export function footnote(parent, text) {
  const f = mk(parent, 'foot', text);
  f.update = (t, tIn, tOut) => setFade(f, t, tIn, tOut, { dy: 0, blur: 0, din: 0.8 });
  return f;
}

export function countText(v, decimals = 1) {
  return v.toFixed(decimals);
}

export { clamp, range, ease };

// ---- Format pins: what is in place today vs an artist's impression
// A solid dot marks a format already installed; a hollow ring marks an artist's impression.
// Edit this table to change how any format is marked.
export const FORMAT_STATUS = {
  'LED gantry': 'concept',
  'Roadside spectaculars': 'existing',
  'Kerbside lightboxes': 'existing',
  'Digital fascia screens': 'existing',
  '3D digital display': 'concept',
  'Hanging digital banners': 'existing',
  'Synchronised digital corridor': 'concept',
  'Train wrap': 'existing',
  'Digital tunnel panels': 'concept',
  'In-car screens': 'concept',
  'Immersive LED halo': 'concept',
  'LED fascia ribbon': 'concept',
  'Aerobridge wrap': 'existing',
  'Aerobridge digital panels': 'concept',
};
const DOT_SOLID = '<span style="display:inline-block;width:14px;height:14px;border-radius:7px;background:#ff7a2e;margin-right:12px;box-shadow:0 0 14px #ff7a2e;vertical-align:1px"></span>';
const DOT_RING = '<span style="display:inline-block;width:10px;height:10px;border-radius:7px;border:2px solid #ff9a55;margin-right:12px;box-shadow:0 0 10px rgba(255,122,46,.6);vertical-align:1px"></span>';
export function formatPin(parent, text) {
  const concept = FORMAT_STATUS[text] === 'concept';
  return mk(parent, 'label', (concept ? DOT_RING : DOT_SOLID) + text, { font: "700 30px 'Inter Display'", textShadow: '0 2px 12px rgba(0,0,0,.85)', whiteSpace: 'nowrap' });
}
// tiny corner key shown during the journey scenes
export function statusKey(parent) {
  const sm = s => s.replace('width:14px;height:14px', 'width:9px;height:9px').replace('width:10px;height:10px', 'width:6px;height:6px').replace('margin-right:12px', 'margin-right:7px').replace(/box-shadow:[^;]+;/, '');
  return mk(parent, '', `${sm(DOT_SOLID)}In place today<span style="display:inline-block;width:22px"></span>${sm(DOT_RING)}Artist's impression`,
    { right: '56px', bottom: '40px', font: '500 17px Inter', color: 'rgba(225,234,250,.62)', letterSpacing: '.02em', whiteSpace: 'nowrap', textShadow: '0 1px 8px rgba(0,8,30,.9)' });
}
