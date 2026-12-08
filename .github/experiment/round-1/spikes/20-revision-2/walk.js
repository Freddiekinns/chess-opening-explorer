// Night 12: walk Revision 2 at 390 px in the real app (dev server): Practice → Watch → memory with a
// miss in the parts pass and a slip in the once-through → test. Usage: WT=… OUT=… node walk.js "<fen>" "<moves>" tag
const { chromium } = require('playwright'); const fs = require('fs');
const { Chess } = require(process.env.WT + '/node_modules/chess.js');
const [fen, mv, tag] = process.argv.slice(2); const moves = mv.split(' '); const out = process.env.OUT + '/' + tag + '-';
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto('http://localhost:3000/opening/' + encodeURIComponent(fen) + '?lab=playthrough');
  await pg.getByRole('button', { name: 'Practice' }).click({ timeout: 30000 });
  await pg.getByRole('button', { name: /Play the line/ }).click({ timeout: 30000 });
  for (;;) { const btn = await pg.waitForSelector('button:has-text("Continue"), button:has-text("Now you play it")', { timeout: 60000 });
    const t = await btn.textContent(); if (/Now you play/.test(t)) { await pg.screenshot({ path: out + '1-watch-end.png' }); } await btn.click(); if (/Now you play/.test(t)) break; }
  const side = (await pg.locator('section').innerText()).includes("Play White") ? 'w' : 'b';
  const sq = async (s) => pg.locator(`[data-square="${s}"]`).first().click();
  const txt = async () => (await pg.locator('section').innerText()).replace(/\n/g, ' | ');
  const wrong = (fenNow, good) => new Chess(fenNow).moves({ verbose: true }).find((x) => x.san !== good);
  const play = async (missAt) => { const g = new Chess(); await pg.waitForTimeout(800);
    let mine = 0; for (const m of moves) { if (g.turn() === side) { if (mine === missAt) { const w = wrong(g.fen(), m); await sq(w.from); await sq(w.to); await pg.waitForTimeout(400); console.log('miss', await txt()); if (tag && missAt > 0) await pg.screenshot({ path: out + '2-slip.png' }); }
        const v = new Chess(g.fen()).move(m); await sq(v.from); await sq(v.to); mine++; } g.move(m); await pg.waitForTimeout(700); }
    await pg.waitForTimeout(400); console.log('after pass', await txt()); };
  await play(0); // parts pass with a miss in part 1 → part 1 again
  await pg.waitForTimeout(1500); await play(-1); // part 1 clean, then on through part 2
  await pg.waitForTimeout(1500); await play(3); // once-through with a slip on the 4th move → back to its part
  await pg.waitForTimeout(1500); console.log('state', await txt()); await pg.screenshot({ path: out + '3-back-to-part.png' });
  // finish: replay the part (from where it rewinds) then the whole line
  for (let k = 0; k < 2; k++) { await pg.waitForTimeout(1500); await play(-1); }
  await pg.waitForTimeout(800); console.log('end', await txt()); await pg.screenshot({ path: out + '4-memory-done.png' });
  console.log('errors', errs); await b.close();
})();
