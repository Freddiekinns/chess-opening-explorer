const { chromium } = require('playwright');
const fen = process.argv[2], out = process.argv[3];
(async () => {
  const b = await chromium.launch();
  for (const [w,h] of [[390,844],[1280,800]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(`http://localhost:3000/opening/${encodeURIComponent(fen)}`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(2500);
    const r = await p.evaluate(() => {
      const H = document.documentElement.scrollHeight;
      const els = [...document.querySelectorAll('h1,h2,h3,[aria-label],section')].filter(e => e.offsetParent);
      const seen = new Set(); const rows = [];
      for (const e of els) {
        const t = (e.tagName.match(/^H/) ? e.textContent : (e.getAttribute('aria-label') || e.querySelector('h2,h3')?.textContent || '')).trim().slice(0,60);
        if (!t || seen.has(t)) continue; seen.add(t);
        const y = e.getBoundingClientRect().top + scrollY;
        rows.push([Math.round(y), (y/H).toFixed(2), e.tagName, t]);
      }
      rows.sort((a,b)=>a[0]-b[0]);
      return { H, rows: rows.slice(0,60) };
    });
    console.log(`== ${w}x${h} page height ${r.H} (${(r.H/h).toFixed(1)} screens)`);
    for (const row of r.rows) console.log(row.join('\t'));
    await p.screenshot({ path: `${out}/fold-${w}.png` });
    await p.close();
  }
  await b.close();
})();
