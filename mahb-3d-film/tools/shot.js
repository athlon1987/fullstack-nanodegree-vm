// Render stills for review: node tools/shot.js <outdir> <only|all> t1 t2 ...
const { chromium } = require('playwright');
(async () => {
  const [outDir, only, ...times] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('console', m => { const s = m.text(); if (!/GPU stall|GL Driver|TGA loader|PropertyBinding/.test(s)) console.log('console:', s); });
  p.on('pageerror', e => console.log('pageerror:', e.message));
  const q = only && only !== 'all' ? `?only=${only}` : '';
  await p.goto(`http://localhost:8765/index.html${q}`);
  await p.waitForFunction('window.FILM_READY || window.FILM_ERROR', null, { timeout: 180000 });
  const err = await p.evaluate('window.FILM_ERROR');
  if (err) { console.log('FILM_ERROR', err); await b.close(); process.exit(1); }
  for (const t of times) {
    const t0 = Date.now();
    await p.evaluate(t => (window.renderFilm || window.renderAt)(t), parseFloat(t));
    await p.screenshot({ path: `${outDir}/t${String(t).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 85 });
    console.log('t', t, Date.now() - t0, 'ms');
  }
  await b.close();
})();
