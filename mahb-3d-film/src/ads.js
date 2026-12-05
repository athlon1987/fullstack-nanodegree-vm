// Animated, fictional ad creatives that play on the 3D screens (no real brands).
import * as THREE from 'three';
import { canvasTexture, fract, clamp } from './lib.js';

const F = (w, s) => `${w} ${Math.round(s)}px "Inter Display", Inter, sans-serif`;

function cover(ctx, w, h, stops, angle = 0) {
  const g = ctx.createLinearGradient(0, 0, w * Math.cos(angle) + 0.001, h * Math.sin(angle) + h * (1 - Math.abs(Math.cos(angle))));
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
function radial(ctx, x, y, r, c0, c1 = 'rgba(0,0,0,0)') {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function text(ctx, s, x, y, size, weight = 700, color = '#fff', align = 'left', spacing = 0) {
  ctx.font = F(weight, size); ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(s, x, y);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
}
// A naturalistic hibiscus (Bunga Raya): five ruffled, veined petals overlapping in a pinwheel, a deep crimson
// throat, and the long staminal column with its pollen-laden anthers and five velvety stigma pads.
// Painted once per colour into an offscreen sprite and then stamped (rotated / scaled) into the ads.
const hibiscusCache = new Map();
function mixHex(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (p, sh) => (p >> sh) & 255;
  const m = sh => Math.round(ch(pa, sh) + (ch(pb, sh) - ch(pa, sh)) * k);
  return `rgb(${m(16)},${m(8)},${m(0)})`;
}
function hibiscusSprite(col) {
  if (hibiscusCache.has(col)) return hibiscusCache.get(col);
  const S = 900, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'); const R = S * 0.42;
  x.translate(S / 2, S / 2);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const throat = mixHex(col, '#1a0004', 0.75), deep = mixHex(col, '#3a0010', 0.45), light = mixHex(col, '#ff5a40', 0.32), edge = mixHex(col, '#a8001a', 0.25);

  // petal outline (pointing up the -y axis), with a ruffled, slightly asymmetric outer edge
  const petalPts = () => {
    const pts = [];
    const wob = [rnd(), rnd(), rnd(), rnd()];
    const W = R * (0.6 + 0.05 * wob[0]);
    pts.push([0, R * 0.02]);
    for (let i = 1; i <= 14; i++) { const u = i / 14; pts.push([W * Math.pow(Math.sin(u * Math.PI / 2), 1.3) * (0.98 + 0.03 * wob[1]), -R * 0.62 * u]); }
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI;
      const ruffle = 1 + 0.045 * Math.sin(a * 9 + wob[2] * 6) + 0.025 * Math.sin(a * 17 + wob[3] * 9) + 0.02 * (rnd() - 0.5);
      const rx = W * ruffle, ry = R * 0.42 * ruffle;
      pts.push([Math.cos(a) * rx, -R * 0.62 - Math.sin(a) * ry]);
    }
    for (let i = 14; i >= 1; i--) { const u = i / 14; pts.push([-W * Math.pow(Math.sin(u * Math.PI / 2), 1.3), -R * 0.62 * u]); }
    return pts;
  };
  const tracePetal = pts => {
    x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    x.closePath();
  };

  for (let k = 0; k < 5; k++) {
    x.save();
    x.rotate((k / 5) * Math.PI * 2 + 0.12 * (rnd() - 0.5));
    x.translate(R * 0.07, 0);          // pinwheel overlap
    x.rotate(-0.12);
    const pts = petalPts(); const petalPath = () => tracePetal(pts);
    // soft shadow cast onto the petal underneath
    x.save(); x.shadowColor = 'rgba(40,0,8,0.55)'; x.shadowBlur = R * 0.07; x.shadowOffsetX = R * 0.02; x.shadowOffsetY = R * 0.02;
    petalPath(); x.fillStyle = col; x.fill(); x.restore();
    petalPath(); x.save(); x.clip();
    // body colour: dark eye at the base, saturated mid, lighter translucent rim
    let g = x.createRadialGradient(0, 0, 0, 0, -R * 0.3, R * 1.05);
    g.addColorStop(0, throat); g.addColorStop(0.14, deep); g.addColorStop(0.34, col); g.addColorStop(0.7, light); g.addColorStop(0.92, col); g.addColorStop(1, edge);
    x.fillStyle = g; x.fillRect(-R, -R * 1.2, R * 2, R * 1.4);
    // cross-shading so each petal reads as a cupped surface
    g = x.createLinearGradient(-R * 0.6, 0, R * 0.6, 0);
    g.addColorStop(0, 'rgba(60,0,10,0.32)'); g.addColorStop(0.45, 'rgba(255,255,255,0.0)'); g.addColorStop(0.7, 'rgba(255,220,225,0.10)'); g.addColorStop(1, 'rgba(60,0,10,0.25)');
    x.fillStyle = g; x.fillRect(-R, -R * 1.2, R * 2, R * 1.4);
    // fan of fine veins
    for (let i = 0; i < 60; i++) {
      const a = -Math.PI / 2 + (i / 59 - 0.5) * 1.95 + 0.02 * (rnd() - 0.5);
      const L = R * (0.6 + 0.45 * rnd());
      x.beginPath(); x.moveTo(0, 0);
      const bend = 0.3 * (rnd() - 0.5);
      x.quadraticCurveTo(Math.cos(a + bend) * L * 0.5, Math.sin(a + bend) * L * 0.5, Math.cos(a) * L, Math.sin(a) * L);
      const vg = x.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L);
      if (i % 2) { vg.addColorStop(0, 'rgba(60,0,10,0.32)'); vg.addColorStop(0.6, 'rgba(90,0,18,0.12)'); vg.addColorStop(1, 'rgba(90,0,18,0)'); }
      else { vg.addColorStop(0, 'rgba(255,170,150,0)'); vg.addColorStop(0.5, 'rgba(255,170,150,0.07)'); vg.addColorStop(1, 'rgba(255,170,150,0)'); }
      x.strokeStyle = vg; x.lineWidth = R * (i % 2 ? 0.005 : 0.004); x.stroke();
    }
    // a few soft folds in the ruffled outer half
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (rnd() - 0.5) * 1.5;
      const r0 = R * 0.45, r1 = R * 1.05;
      const lg = x.createLinearGradient(Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1);
      lg.addColorStop(0, 'rgba(70,0,12,0)'); lg.addColorStop(1, 'rgba(70,0,12,0.22)');
      x.strokeStyle = lg; x.lineWidth = R * (0.015 + 0.02 * rnd());
      x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); x.stroke();
    }
    // satin sheen
    const hx = R * (0.25 * (rnd() - 0.5)), hy = -R * (0.62 + 0.1 * rnd());
    const hg = x.createRadialGradient(hx, hy, 0, hx, hy, R * 0.42);
    hg.addColorStop(0, 'rgba(255,225,215,0.22)'); hg.addColorStop(1, 'rgba(255,225,215,0)');
    x.fillStyle = hg; x.fillRect(-R, -R * 1.2, R * 2, R * 1.4);
    // darker translucent rim
    x.strokeStyle = 'rgba(120,0,20,0.35)'; x.lineWidth = R * 0.02; petalPath(); x.stroke();
    x.restore();
    x.restore();
  }
  // glowing deep throat
  let g = x.createRadialGradient(0, 0, 0, 0, 0, R * 0.3);
  g.addColorStop(0, 'rgba(40,0,8,0.85)'); g.addColorStop(0.6, 'rgba(70,0,14,0.35)'); g.addColorStop(1, 'rgba(70,0,14,0)');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 0.3, 0, 7); x.fill();
  for (let i = 0; i < 5; i++) {   // the dark star of the eye, running into each petal
    x.save(); x.rotate((i / 5) * Math.PI * 2 + 0.25);
    const sg = x.createLinearGradient(0, 0, 0, -R * 0.36);
    sg.addColorStop(0, 'rgba(30,0,6,0.7)'); sg.addColorStop(1, 'rgba(30,0,6,0)');
    x.fillStyle = sg; x.beginPath(); x.moveTo(-R * 0.05, 0); x.quadraticCurveTo(-R * 0.03, -R * 0.2, 0, -R * 0.36); x.quadraticCurveTo(R * 0.03, -R * 0.2, R * 0.05, 0); x.fill();
    x.restore();
  }

  // staminal column, arching out of the throat
  const ang = -0.95, len = R * 0.95;
  x.save(); x.rotate(ang);
  x.save(); x.shadowColor = 'rgba(30,0,6,0.6)'; x.shadowBlur = R * 0.04; x.shadowOffsetX = R * 0.02; x.shadowOffsetY = R * 0.03;
  x.beginPath(); x.moveTo(0, -R * 0.032); x.quadraticCurveTo(len * 0.5, -R * 0.075, len, -R * 0.016); x.lineTo(len, R * 0.016); x.quadraticCurveTo(len * 0.5, -R * 0.02, 0, R * 0.032); x.closePath();
  const tg = x.createLinearGradient(0, -R * 0.03, 0, R * 0.03);
  tg.addColorStop(0, mixHex(col, '#ffe0e6', 0.55)); tg.addColorStop(0.5, mixHex(col, '#ffffff', 0.2)); tg.addColorStop(1, deep);
  x.fillStyle = tg; x.fill(); x.restore();
  // anthers on short filaments along the upper column
  for (let i = 0; i < 46; i++) {
    const u = 0.5 + 0.4 * (i / 45) + 0.02 * (rnd() - 0.5);
    const px = len * u, py = -R * 0.045 * Math.sin(u * Math.PI);
    const fa = (rnd() - 0.5) * Math.PI * 1.6 - Math.PI / 2 * (i % 2 ? 1 : -1);
    const fl = R * (0.03 + 0.03 * rnd());
    const ax = px + Math.cos(fa) * fl, ay = py + Math.sin(fa) * fl;
    x.strokeStyle = mixHex(col, '#ffffff', 0.35); x.lineWidth = R * 0.004; x.beginPath(); x.moveTo(px, py); x.lineTo(ax, ay); x.stroke();
    const pg = x.createRadialGradient(ax - R * 0.005, ay - R * 0.005, 0, ax, ay, R * 0.02);
    pg.addColorStop(0, '#fff6c2'); pg.addColorStop(0.5, '#ffc83a'); pg.addColorStop(1, '#c97a00');
    x.fillStyle = pg; x.beginPath(); x.ellipse(ax, ay, R * 0.02, R * 0.014, fa, 0, 7); x.fill();
  }
  // five velvety stigma pads at the tip
  for (let i = 0; i < 5; i++) {
    const a = (i / 5 - 0.5) * 1.9;
    const sx = len + Math.cos(a) * R * 0.065, sy = Math.sin(a) * R * 0.065;
    x.strokeStyle = deep; x.lineWidth = R * 0.006; x.beginPath(); x.moveTo(len, 0); x.lineTo(sx, sy); x.stroke();
    const sg = x.createRadialGradient(sx - R * 0.005, sy - R * 0.005, 0, sx, sy, R * 0.022);
    sg.addColorStop(0, mixHex(col, '#ffffff', 0.25)); sg.addColorStop(0.6, deep); sg.addColorStop(1, throat);
    x.fillStyle = sg; x.beginPath(); x.arc(sx, sy, R * 0.026, 0, 7); x.fill();
  }
  x.restore();
  hibiscusCache.set(col, c);
  return c;
}
function hibiscus(ctx, x, y, r, rot, col = '#e0101f') {
  const spr = hibiscusSprite(col), d = r * 2 / 0.84;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(spr, -d / 2, -d / 2, d, d); ctx.restore();
}
function hibiscusMotif(ctx, x, y, r, rot, col = '#e8123c', centre = '#ffd34d') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  for (let i = 0; i < 5; i++) {
    ctx.save(); ctx.rotate((i / 5) * Math.PI * 2);
    const g = ctx.createLinearGradient(0, 0, 0, -r);
    g.addColorStop(0, '#7a0018'); g.addColorStop(0.35, col); g.addColorStop(1, '#ff6a7d');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(r * 0.75, -r * 0.25, r * 0.7, -r * 1.05, 0, -r);
    ctx.bezierCurveTo(-r * 0.7, -r * 1.05, -r * 0.75, -r * 0.25, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = centre; ctx.lineWidth = r * 0.05; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.15, -r * 0.75); ctx.stroke();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = centre; ctx.beginPath(); ctx.arc(r * 0.15 + Math.cos(i) * r * 0.07, -r * 0.75 + Math.sin(i) * r * 0.07, r * 0.035, 0, 7); ctx.fill(); }
  ctx.restore();
}
function plane(ctx, x, y, s, rot, col = '#fff') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(60, 0); ctx.quadraticCurveTo(70, -4, 60, -6); ctx.lineTo(-50, -5); ctx.lineTo(-62, -24); ctx.lineTo(-70, -24); ctx.lineTo(-64, -4);
  ctx.lineTo(-64, 4); ctx.lineTo(-70, 24); ctx.lineTo(-62, 24); ctx.lineTo(-50, 5); ctx.lineTo(60, 6); ctx.quadraticCurveTo(70, 4, 60, 0); ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, -5); ctx.lineTo(-14, -60); ctx.lineTo(-24, -60); ctx.lineTo(-8, -5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, 5); ctx.lineTo(-14, 60); ctx.lineTo(-24, 60); ctx.lineTo(-8, 5); ctx.fill();
  ctx.restore();
}
function towers(ctx, x, base, h, col) {
  // stylised twin towers skyline silhouette
  ctx.fillStyle = col;
  for (const dx of [-h * 0.16, h * 0.16]) {
    const tw = h * 0.12;
    ctx.beginPath();
    ctx.moveTo(x + dx - tw / 2, base);
    for (let k = 0; k < 6; k++) { const y = base - h * (0.12 + k * 0.13); const ww = tw / 2 * (1 - k * 0.1); ctx.lineTo(x + dx - ww, y); ctx.lineTo(x + dx - ww * 0.86, y - h * 0.02); }
    ctx.lineTo(x + dx, base - h * 1.02);
    for (let k = 5; k >= 0; k--) { const y = base - h * (0.12 + k * 0.13); const ww = tw / 2 * (1 - k * 0.1); ctx.lineTo(x + dx + ww * 0.86, y - h * 0.02); ctx.lineTo(x + dx + ww, y); }
    ctx.lineTo(x + dx + tw / 2, base); ctx.fill();
  }
  ctx.fillRect(x - h * 0.16, base - h * 0.47, h * 0.32, h * 0.025);
}


// Electric supercar (fictional brand): low mid-engine side profile facing left.
// Unit coords: x 0..1 nose to tail, y up from the ground; sx stretches it horizontally.
function supercar(ctx, x0, base, len, sx = 1) {
  ctx.save(); ctx.translate(x0, base); ctx.scale(len * sx, len);
  const px = 1 / len;   // one canvas pixel in unit space
  const Q = (cx, cy, x, y) => ctx.quadraticCurveTo(cx, -cy, x, -y), Lt = (x, y) => ctx.lineTo(x, -y);
  const WF = 0.2, WR = 0.79, WY = 0.074, TR = 0.078;
  // ground shadow
  ctx.save(); ctx.scale(1, 0.06); const sh = ctx.createRadialGradient(0.5, 0, 0, 0.5, 0, 0.62);
  sh.addColorStop(0, 'rgba(0,0,0,.8)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0.5, 0, 0.62, 0, 7); ctx.fill(); ctx.restore();
  // body
  const body = () => {
    ctx.beginPath(); ctx.moveTo(0.0, -0.1); Lt(0.015, 0.052); Lt(WF - 0.097, 0.05);
    ctx.arc(WF, -WY, 0.097, Math.PI, 2 * Math.PI); Lt(WF + 0.1, 0.048); Lt(WR - 0.1, 0.048);
    ctx.arc(WR, -WY, 0.099, Math.PI, 2 * Math.PI); Lt(WR + 0.1, 0.05); Lt(0.975, 0.062); Lt(0.996, 0.12); Lt(0.992, 0.178);
    Q(0.95, 0.2, 0.86, 0.206); Q(0.79, 0.222, 0.71, 0.224); Q(0.62, 0.262, 0.53, 0.262); Q(0.44, 0.26, 0.37, 0.2);
    Q(0.3, 0.188, 0.21, 0.196); Q(0.12, 0.192, 0.06, 0.15); Q(0.015, 0.125, 0.0, 0.1); ctx.closePath();
  };
  const g = ctx.createLinearGradient(0, -0.27, 0, -0.04);
  g.addColorStop(0, '#ff7560'); g.addColorStop(0.22, '#ee1a1e'); g.addColorStop(0.6, '#b80b10'); g.addColorStop(1, '#4a0306');
  body(); ctx.fillStyle = g; ctx.fill();
  // glasshouse
  const gl = ctx.createLinearGradient(0.4, -0.26, 0.68, -0.2);
  gl.addColorStop(0, '#1a2230'); gl.addColorStop(0.42, '#55667f'); gl.addColorStop(0.52, '#0c1018'); gl.addColorStop(1, '#05070b');
  ctx.beginPath(); ctx.moveTo(0.39, -0.207); Q(0.45, 0.25, 0.53, 0.252); Q(0.62, 0.25, 0.675, 0.218); Lt(0.6, 0.212); Lt(0.4, 0.207); ctx.closePath(); ctx.fillStyle = gl; ctx.fill();
  ctx.fillStyle = '#b80b10'; ctx.fillRect(0.575, -0.252, 0.01, 0.045);
  // side intake ahead of the rear wheel, door line
  const ig = ctx.createLinearGradient(0.58, 0, 0.69, 0); ig.addColorStop(0, 'rgba(18,2,3,0)'); ig.addColorStop(1, '#140203');
  ctx.beginPath(); ctx.moveTo(0.56, -0.165); Q(0.65, 0.185, 0.69, 0.168); Lt(0.688, 0.115); Q(0.63, 0.11, 0.56, 0.165); ctx.closePath(); ctx.fillStyle = ig; ctx.fill();
  ctx.strokeStyle = 'rgba(60,0,0,.6)'; ctx.lineWidth = 1.5 * px;
  ctx.beginPath(); ctx.moveTo(0.4, -0.2); Q(0.38, 0.12, 0.42, 0.06); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0.31, -0.085); Q(0.5, 0.09, 0.68, 0.078); ctx.stroke();
  // highlights along the fenders
  ctx.strokeStyle = 'rgba(255,225,215,.8)'; ctx.lineWidth = 2.5 * px; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0.05, -0.14); Q(0.14, 0.19, 0.22, 0.193); Q(0.3, 0.186, 0.36, 0.198); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0.72, -0.219); Q(0.8, 0.217, 0.86, 0.203); Q(0.94, 0.196, 0.985, 0.176); ctx.stroke();
  // lights
  ctx.lineWidth = 3 * px; ctx.strokeStyle = '#f4fbff'; ctx.shadowColor = '#bfe6ff'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(0.025, -0.118); Lt(0.115, 0.152); ctx.stroke();
  ctx.strokeStyle = '#ff3a30'; ctx.shadowColor = '#ff2020';
  ctx.beginPath(); ctx.moveTo(0.99, -0.17); Lt(0.995, 0.13); ctx.stroke(); ctx.shadowBlur = 0;
  // wheels
  for (const wx of [WF, WR]) {
    ctx.fillStyle = '#08080a'; ctx.beginPath(); ctx.arc(wx, -WY, TR, 0, 7); ctx.fill();
    const rr = TR * 0.7, rg = ctx.createRadialGradient(wx - rr * 0.25, -WY - rr * 0.3, rr * 0.05, wx, -WY, rr);
    rg.addColorStop(0, '#aeb4bc'); rg.addColorStop(0.6, '#5d636c'); rg.addColorStop(1, '#202328');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(wx, -WY, rr, 0, 7); ctx.fill();
    ctx.fillStyle = '#121418';
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(wx + Math.cos(a) * rr * 0.28, -WY + Math.sin(a) * rr * 0.28); ctx.lineTo(wx + Math.cos(a + 0.2) * rr * 0.95, -WY + Math.sin(a + 0.2) * rr * 0.95); ctx.lineTo(wx + Math.cos(a + 0.42) * rr * 0.95, -WY + Math.sin(a + 0.42) * rr * 0.95); ctx.fill(); }
    ctx.fillStyle = '#e0b400'; ctx.beginPath(); ctx.ellipse(wx + rr * 0.45, -WY - rr * 0.25, rr * 0.1, rr * 0.24, 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#8d939b'; ctx.beginPath(); ctx.arc(wx, -WY, rr * 0.16, 0, 7); ctx.fill();
  }
  ctx.restore();
}

const designs = [
  // 0 Selamat Datang
  (ctx, w, h, t) => {
    cover(ctx, w, h, ['#6a0a22', '#c8102e', '#ff5a1f'], 0);
    radial(ctx, w * 0.75, h * 0.4, h * 0.9, 'rgba(255,200,120,0.55)');
    const s = Math.min(w, h);
    hibiscus(ctx, w * 0.82, h * 0.55, s * 0.33, t * 0.25);
    hibiscus(ctx, w * 0.95, h * 0.1, s * 0.18, -t * 0.3 + 1, '#ea1a30');
    text(ctx, 'Selamat Datang', w * 0.07, h * 0.48, s * 0.17, 800, '#fff');
    text(ctx, 'WELCOME TO MALAYSIA', w * 0.07, h * 0.62, s * 0.06, 600, 'rgba(255,230,200,0.9)', 'left', s * 0.012);
  },
  // 1 Your brand here
  (ctx, w, h, t) => {
    cover(ctx, w, h, ['#0b0f2a', '#132b7a']);
    for (let i = 0; i < 7; i++) {
      const x = (fract(t * 0.18 + i / 7) * 1.6 - 0.3) * w;
      const g = ctx.createLinearGradient(x - w * 0.2, 0, x + w * 0.2, 0);
      g.addColorStop(0, 'rgba(255,122,46,0)'); g.addColorStop(0.5, `rgba(255,${120 + i * 15},46,0.55)`); g.addColorStop(1, 'rgba(255,122,46,0)');
      ctx.fillStyle = g; ctx.save(); ctx.translate(x, h / 2); ctx.rotate(-0.5); ctx.fillRect(-w * 0.2, -h, w * 0.08, h * 2); ctx.restore();
    }
    const s = Math.min(w, h);
    text(ctx, 'YOUR BRAND', w / 2, h * 0.47, s * 0.2, 800, '#fff', 'center');
    text(ctx, 'HERE', w / 2, h * 0.72, s * 0.2, 800, '#ff7a2e', 'center');
    text(ctx, '104.5m journeys a year', w / 2, h * 0.88, s * 0.06, 500, 'rgba(255,255,255,0.8)', 'center');
  },
  // 2 Luxury watch
  (ctx, w, h, t) => {
    cover(ctx, w, h, ['#050505', '#2a2116', '#050505'], 0.2);
    const s = Math.min(w, h), cx = w * 0.7, cy = h * 0.5, r = s * 0.36;
    radial(ctx, cx, cy, r * 1.8, 'rgba(255,190,100,0.35)');
    const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    g.addColorStop(0, '#fff1c9'); g.addColorStop(0.5, '#b8862e'); g.addColorStop(1, '#fff1c9');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#0e1a2e'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.86, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e8c98a'; ctx.lineWidth = s * 0.008;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7); ctx.lineTo(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8); ctx.stroke(); }
    const hand = (a, l, wd) => { ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); ctx.stroke(); };
    hand(1.9 + t * 0.02, r * 0.45, s * 0.02); hand(5.3 + t * 0.2, r * 0.65, s * 0.012); ctx.strokeStyle = '#ff7a2e'; hand(t * 2, r * 0.72, s * 0.005);
    text(ctx, 'TIMELESS', w * 0.07, h * 0.47, s * 0.13, 300, '#f3dca5', 'left', s * 0.02);
    text(ctx, 'Duty free, airside', w * 0.07, h * 0.6, s * 0.055, 500, 'rgba(243,220,165,0.8)');
  },
  // 3 Perfume
  (ctx, w, h, t) => {
    cover(ctx, w, h, ['#2b0a3d', '#a3427a', '#ffc1d6'], 1.0);
    const s = Math.min(w, h), cx = w * 0.72, cy = h * 0.58;
    radial(ctx, cx, cy, s * 0.7, 'rgba(255,230,240,0.6)');
    for (let i = 0; i < 18; i++) { const a = i * 2.4 + t * 0.3; const rr = s * (0.25 + 0.15 * fract(i * 0.37)); ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.2 * Math.sin(t * 2 + i)})`; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr - fract(t * 0.1 + i * 0.1) * s * 0.3, s * 0.008, 0, 7); ctx.fill(); }
    const bw = s * 0.34, bh = s * 0.4;
    const g = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.3, 'rgba(255,170,200,0.75)'); g.addColorStop(0.7, 'rgba(200,80,140,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0.4)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, s * 0.05); ctx.fill();
    ctx.fillStyle = '#d9b26a'; ctx.fillRect(cx - bw * 0.18, cy - bh / 2 - s * 0.12, bw * 0.36, s * 0.12);
    text(ctx, 'Eau de Orchid', w * 0.06, h * 0.45, s * 0.12, 300, '#fff');
    text(ctx, 'THE NEW FRAGRANCE', w * 0.06, h * 0.57, s * 0.045, 600, 'rgba(255,255,255,0.85)', 'left', s * 0.01);
  },
  // 4 Fly further
  (ctx, w, h, t) => {
    cover(ctx, w, h, ['#062a6b', '#1c79d6', '#9fd7ff'], 1.4);
    const s = Math.min(w, h);
    radial(ctx, w * 0.82, h * 0.25, s * 0.6, 'rgba(255,235,200,0.85)');
    for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,255,255,0.35)'; const x = (fract(0.1 * t + i * 0.27) * 1.4 - 0.2) * w; ctx.beginPath(); ctx.ellipse(x, h * (0.7 + i * 0.07), s * 0.4, s * 0.05, 0, 0, 7); ctx.fill(); }
    const px = (0.25 + 0.5 * fract(t * 0.12)) * w;
    plane(ctx, px, h * (0.45 - 0.15 * fract(t * 0.12)), s / 260, -0.25);
    text(ctx, 'Fly further.', w * 0.06, h * 0.32, s * 0.15, 800, '#fff');
    text(ctx, 'New routes from KUL', w * 0.06, h * 0.44, s * 0.055, 500, 'rgba(255,255,255,0.85)');
  },
  // 5 Always on (telco)
  (ctx, w, h, t) => {
    cover(ctx, w, h, ['#02040c', '#06163a']);
    const s = Math.min(w, h);
    ctx.lineWidth = s * 0.006;
    for (let k = 0; k < 9; k++) {
      ctx.strokeStyle = `hsla(${190 + k * 8},100%,${55 + k * 3}%,${0.25 + k * 0.07})`;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) { const y = h * 0.62 + Math.sin(x / w * 7 + t * 1.5 + k * 0.5) * h * 0.12 * (1 - k * 0.07) + k * 4; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
    }
    text(ctx, 'Always on.', w * 0.06, h * 0.34, s * 0.16, 800, '#e9fbff');
    text(ctx, 'Seamless roaming, gate to gate', w * 0.06, h * 0.46, s * 0.055, 500, 'rgba(150,230,255,0.9)');
  },
  // 6 Kopi
  (ctx, w, h, t) => {
    cover(ctx, w, h, ['#1d0d05', '#6b3a17', '#d99a55'], 0.9);
    const s = Math.min(w, h), cx = w * 0.72, cy = h * 0.6;
    radial(ctx, cx, cy, s * 0.6, 'rgba(255,200,140,0.5)');
    ctx.fillStyle = '#f4ead9'; ctx.beginPath(); ctx.moveTo(cx - s * 0.17, cy - s * 0.16); ctx.lineTo(cx + s * 0.17, cy - s * 0.16); ctx.lineTo(cx + s * 0.13, cy + s * 0.2); ctx.lineTo(cx - s * 0.13, cy + s * 0.2); ctx.fill();
    ctx.fillStyle = '#7a4320'; ctx.fillRect(cx - s * 0.155, cy - s * 0.02, s * 0.31, s * 0.08);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = s * 0.012;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let y = 0; y < s * 0.2; y += 4) { const x = cx - s * 0.06 + i * s * 0.06 + Math.sin(y / 14 + t * 3 + i) * s * 0.015; y === 0 ? ctx.moveTo(x, cy - s * 0.2 - y) : ctx.lineTo(x, cy - s * 0.2 - y); } ctx.stroke(); }
    text(ctx, 'Kopi,', w * 0.06, h * 0.36, s * 0.15, 800, '#fff3e0');
    text(ctx, 'perfected.', w * 0.06, h * 0.52, s * 0.15, 800, '#ffb36b');
  },
  // 7 Refreshing drink
  (ctx, w, h, t) => {
    cover(ctx, w, h, ['#ff3b6b', '#ff8aa8', '#ffe0e8'], 1.2);
    const s = Math.min(w, h), cx = w * 0.7, cy = h * 0.55;
    for (let i = 0; i < 26; i++) { const y = (1 - fract(t * 0.25 + i * 0.13)) * h; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(cx + Math.sin(i * 3.1) * s * 0.35, y, s * (0.008 + 0.012 * fract(i * 0.71)), 0, 7); ctx.fill(); }
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.2 * Math.sin(t * 0.8));
    const g = ctx.createLinearGradient(-s * 0.1, 0, s * 0.1, 0);
    g.addColorStop(0, '#9b0f35'); g.addColorStop(0.35, '#ff5f87'); g.addColorStop(0.55, '#ffd3de'); g.addColorStop(1, '#b0123c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-s * 0.1, -s * 0.24, s * 0.2, s * 0.48, s * 0.03); ctx.fill();
    ctx.fillStyle = '#ddd'; ctx.fillRect(-s * 0.09, -s * 0.26, s * 0.18, s * 0.03);
    ctx.restore();
    text(ctx, 'Stay', w * 0.06, h * 0.38, s * 0.15, 800, '#fff');
    text(ctx, 'refreshed.', w * 0.06, h * 0.54, s * 0.15, 800, '#fff');
  },
  // 8 Discover Malaysia (batik + skyline)
  (ctx, w, h, t) => {
    cover(ctx, w, h, ['#00343f', '#00706b', '#f2b84b'], 1.3);
    const s = Math.min(w, h);
    radial(ctx, w * 0.72, h * 0.75, s * 0.8, 'rgba(255,210,120,0.6)');
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 6; i++) hibiscusMotif(ctx, (i % 3) * w * 0.4 + w * 0.1, Math.floor(i / 3) * h * 0.6 + h * 0.2, s * 0.22, t * 0.1 + i, '#ffe9b0', '#ffffff');
    ctx.globalAlpha = 1;
    towers(ctx, w * 0.74, h * 1.0, h * 0.75, 'rgba(10,30,40,0.85)');
    text(ctx, 'Discover', w * 0.06, h * 0.36, s * 0.14, 300, '#fff');
    text(ctx, 'Malaysia', w * 0.06, h * 0.52, s * 0.16, 800, '#fff');
  },
];


// Extra creatives addressed by name, kept out of the numbered set so the programmatic grid stays unchanged
const named = {
  // electric supercar launch (fictional brand)
  ev: (ctx, w, h, t) => {
    cover(ctx, w, h, ['#050506', '#1a0507', '#3a070b'], 0.2);
    const s = Math.min(w, h);
    radial(ctx, w * 0.62, h * 0.62, s * 0.95, 'rgba(255,60,40,0.32)');
    // speed streaks
    for (let i = 0; i < 16; i++) {
      const y = h * (0.3 + 0.55 * fract(i * 0.618)), x = (1 - fract(t * 0.35 + i * 0.37)) * w * 1.4 - w * 0.2, l = w * (0.12 + 0.2 * fract(i * 0.41));
      const g = ctx.createLinearGradient(x, 0, x + l, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.2, `rgba(255,${190 + i * 4},${170 + i * 4},${0.12 + 0.2 * fract(i * 0.29)})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(x, y, l, Math.max(1, s * 0.004));
    }
    // glossy floor
    const fl = ctx.createLinearGradient(0, h * 0.86, 0, h); fl.addColorStop(0, 'rgba(255,255,255,0.10)'); fl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fl; ctx.fillRect(0, h * 0.86, w, h * 0.14);
    supercar(ctx, w * 0.42, h * 0.88, Math.min(w * 0.48, h * 1.7), 1.12);
    text(ctx, 'RAZZO', w * 0.06, h * 0.22, s * 0.065, 700, '#ffffff', 'left', s * 0.03);
    text(ctx, 'Pure electric.', w * 0.06, h * 0.42, s * 0.12, 800, '#fff');
    text(ctx, 'Pure emotion.', w * 0.06, h * 0.56, s * 0.12, 800, '#ff3b30');
    text(ctx, '0–100 km/h in 2.1 s', w * 0.06, h * 0.68, s * 0.05, 500, 'rgba(255,225,215,0.85)');
  },
};

export const AD_COUNT = designs.length;

export function makeAd(id, w = 1024, h = 512) {
  const ct = canvasTexture(w, h);
  const draw = typeof id === 'string' ? named[id] : designs[id % designs.length];
  let last = -1;
  const ad = {
    tex: ct.tex, canvas: ct.canvas,
    update(t) {
      if (Math.abs(t - last) < 1e-6) return;
      last = t;
      ct.ctx.save(); draw(ct.ctx, w, h, t); ct.ctx.restore();
      ct.tex.needsUpdate = true;
    },
  };
  ad.update(0);
  return ad;
}

// Static atlas of several creatives (for the programmatic grid)
export function adAtlas(cols = 4, rows = 3, cw = 320, ch = 180) {
  const ct = canvasTexture(cols * cw, rows * ch);
  for (let i = 0; i < cols * rows; i++) {
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const x = c.getContext('2d');
    designs[i % designs.length](x, cw, ch, i * 1.7);
    ct.ctx.drawImage(c, (i % cols) * cw, Math.floor(i / cols) * ch);
  }
  ct.tex.needsUpdate = true;
  return { tex: ct.tex, cols, rows };
}

// emissive screen material: shows ad with a little scanline/sheen, brightness controllable
export function screenMaterial(tex, intensity = 1.6) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, uI: { value: intensity }, uOn: { value: 1 }, uTime: { value: 0 }, uSheen: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float uI, uOn, uTime, uSheen; varying vec2 vUv;
      void main(){ vec3 c = texture2D(map, vUv).rgb; c = pow(c, vec3(2.2));
        float sheen = smoothstep(0.06,0.0,abs(fract(vUv.x*0.5 - vUv.y*0.25 - uTime*0.12)-0.5));
        float edge = smoothstep(0.0,0.02,vUv.x)*smoothstep(1.0,0.98,vUv.x)*smoothstep(0.0,0.03,vUv.y)*smoothstep(1.0,0.97,vUv.y);
        vec3 off = vec3(0.004,0.008,0.02);
        gl_FragColor = vec4(mix(off, c*uI + sheen*0.3*uSheen, uOn)*mix(0.6,1.,edge), 1.); }`,
  });
}
