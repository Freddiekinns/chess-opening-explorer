const { chromium } = require('playwright');
const fen = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const [w,h] of [[375,667],[390,844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(`http://localhost:3000/opening/${encodeURIComponent(fen)}`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(1500);
    const m = async () => p.evaluate(() => {
      const btn = [...document.querySelectorAll('button')].find(e => e.textContent.trim() === 'Practice' && e.offsetParent);
      const nav = [...document.querySelectorAll('nav')].find(n => getComputedStyle(n).position === 'fixed');
      const board = document.querySelector('[data-square]')?.closest('div[style*="grid"], div')?.getBoundingClientRect();
      const sq = [...document.querySelectorAll('[data-square]')].map(s => s.getBoundingClientRect());
      return { practiceBottom: Math.round(btn.getBoundingClientRect().bottom), tabTop: nav ? Math.round(nav.getBoundingClientRect().top) : innerHeight, boardBottom: Math.round(Math.max(...sq.map(r=>r.bottom))), boardW: Math.round(Math.max(...sq.map(r=>r.right)) - Math.min(...sq.map(r=>r.left))) };
    });
    const before = await m();
    await p.evaluate(() => {
      const h1 = document.querySelector('h1');
      const s = document.createElement('p');
      s.style.cssText = 'margin:4px 0 0;font-size:13px;line-height:1.4;color:#e8e0d4';
      s.innerHTML = '<b>White</b> · 1.8M games · White 51% · Black 44%<br>Idea: control the centre with the d4-knight. Most reply 4...Nxd4.';
      h1.parentElement.after(s);
    });
    const after = await m();
    console.log(w+'x'+h, 'before', JSON.stringify(before), 'after', JSON.stringify(after));
    await p.screenshot({ path: `/tmp/claude-0/glance/strip-${w}.png` });
    await p.close();
  }
  await b.close();
})();
