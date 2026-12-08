// Spike 29: each placement of the play-through on the opening page, at phone and desktop sizes.
// usage: node fit.js <outdir> [fen]
const { chromium } = require('/home/user/prod/node_modules/playwright');
const out = process.argv[2]; require('fs').mkdirSync(out, { recursive: true });
const FEN = encodeURIComponent(process.argv[3] || 'rnbqkbnr/ppp2ppp/8/3p4/3P4/5N2/PPP2PPP/RNBQKB1R b KQkq - 1 4');
const sizes = [[390, 844], [375, 667], [1280, 800]];
const fits = (process.env.FITS || 'dialog,a,b,c').split(',');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
  for (const fit of fits) for (const [w, h] of sizes) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
    const root = '[data-pt], [data-pt-slot]';
    const geo = async (tag) => {
      const g = await p.evaluate((root) => {
        const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; };
        const pt = document.querySelector('[data-pt]'); const sec = document.querySelector('[data-pt] section, [data-pt-slot] section');
        const nav = [...document.querySelectorAll('nav, footer, div')].find((e) => { const cs = getComputedStyle(e); return cs.position === 'fixed' && e.getBoundingClientRect().bottom >= innerHeight - 1 && e.getBoundingClientRect().height < 120 && e.getBoundingClientRect().width > 300; });
        const fold = nav ? Math.round(nav.getBoundingClientRect().top) : innerHeight;
        const btns = sec ? [...sec.querySelectorAll('button')].map((x) => [x.textContent.trim().slice(0, 24), Math.round(x.getBoundingClientRect().bottom)]) : [];
        return { h1: r(document.querySelector('h1')), board: r(pt?.querySelector('[data-square="a1"]')), panel: r(sec), fold, btns, vh: innerHeight, scrollY: Math.round(scrollY) };
      }, root);
      console.log(fit, w + 'x' + h, tag, JSON.stringify(g));
      await p.screenshot({ path: `${out}/${fit}-${w}-${tag}.png` });
    };
    const q = fit === 'dialog' ? '?lab=playthrough' : `?lab=playthrough&fit=${fit}`;
    await p.goto(`http://localhost:3000/opening/${FEN}${q}`, { waitUntil: 'networkidle' });
    if (fit === 'c') { await p.waitForTimeout(800); await geo('0-page'); }
    if (fit === 'b') await p.locator('[role=tab]', { hasText: 'Practise' }).click();
    else await p.locator('button', { hasText: 'Practice' }).first().click();
    await p.waitForTimeout(1500); await geo('1-start');
    await p.locator('section button', { hasText: 'Play the line' }).click();
    await p.waitForSelector('section button:has-text("Continue"), section button:has-text("Now you play")', { timeout: 30000 });
    await p.waitForTimeout(400); await geo('2-pause');
    if (fit === 'd') {
      const t = p.locator('[data-pt] button', { hasText: 'Test yourself' });
      await t.click(); await p.waitForTimeout(3000); await geo('3-test');
    }
    if (fit === 'c') {
      await p.goBack(); await p.waitForTimeout(800);
      const pz = p.locator('button', { hasText: /^Puzzles$/ });
      console.log('c puzzles button count', await pz.count());
      if (await pz.count()) { await pz.first().click(); await p.waitForTimeout(3000); await geo('3-test'); }
    }
    await p.close();
  }
  await b.close();
})();
