// Baseline: the opening page, today's inline Practice, and the play-through dialog, with geometry.
// usage: node base.js <outdir>
const { chromium } = require('/home/user/prod/node_modules/playwright');
const out = process.argv[2]; require('fs').mkdirSync(out, { recursive: true });
const FEN = encodeURIComponent('rnbqkbnr/ppp2ppp/8/3p4/3P4/5N2/PPP2PPP/RNBQKB1R b KQkq - 1 4');
const sizes = [[390, 844], [375, 667], [1280, 800]];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
  for (const [w, h] of sizes) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const geo = async (tag) => {
      const g = await p.evaluate(() => {
        const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
        return { board: r('.chessboard-container'), h1: r('h1'), scrollH: document.documentElement.scrollHeight };
      });
      console.log(w + 'x' + h, tag, JSON.stringify(g));
      await p.screenshot({ path: `${out}/${w}x${h}-${tag}.png` });
    };
    await p.goto(`http://localhost:3000/opening/${FEN}`, { waitUntil: 'networkidle' });
    await geo('page');
    await p.locator('button', { hasText: 'Practice' }).first().click(); await p.waitForTimeout(2500);
    await geo('old-practice');
    await p.goto(`http://localhost:3000/opening/${FEN}?lab=playthrough`, { waitUntil: 'networkidle' });
    await p.locator('button', { hasText: 'Practice' }).first().click(); await p.waitForTimeout(2000);
    await geo('dialog');
    await p.close();
  }
  await b.close();
})();
