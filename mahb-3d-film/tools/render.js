// Render every frame of the film headlessly.
// node tools/render.js <framesDir> [workers=3] [fps=24] [from=0] [to=102.5]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [outDir, workersArg = '3', fpsArg = '24', fromArg = '0', toArg = '102.5'] = process.argv.slice(2);
const workers = parseInt(workersArg), fps = parseInt(fpsArg);
const f0 = Math.round(parseFloat(fromArg) * fps), f1 = Math.round(parseFloat(toArg) * fps);
fs.mkdirSync(outDir, { recursive: true });

async function worker(id, frames) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log(`[w${id}] pageerror`, e.message));
  await p.goto('http://localhost:8765/index.html');
  await p.waitForFunction('window.FILM_READY || window.FILM_ERROR', null, { timeout: 300000 });
  const err = await p.evaluate('window.FILM_ERROR');
  if (err) throw new Error(err);
  const t0 = Date.now();
  let n = 0;
  for (const f of frames) {
    const file = path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`);
    if (fs.existsSync(file) && fs.statSync(file).size > 10000) continue;
    await p.evaluate(t => window.renderAt(t), f / fps);
    await p.screenshot({ path: file, type: 'jpeg', quality: 95 });
    if (++n % 48 === 0) console.log(`[w${id}] frame ${f} (${n}/${frames.length}) ${((Date.now() - t0) / n).toFixed(0)} ms/frame`);
  }
  await b.close();
  console.log(`[w${id}] done ${n} frames`);
}

(async () => {
  // only frames still missing, dealt round-robin so heavy passages are shared between workers
  const done = f => { const p = path.join(outDir, `f${String(f).padStart(5, '0')}.jpg`); return fs.existsSync(p) && fs.statSync(p).size > 10000; };
  const all = [];
  for (let f = f0; f < f1; f++) if (!done(f)) all.push(f);
  const jobs = [];
  for (let w = 0; w < workers; w++) jobs.push(worker(w, all.filter((_, i) => i % workers === w)));
  await Promise.all(jobs);
  console.log('ALL DONE');
})().catch(e => { console.error(e); process.exit(1); });
