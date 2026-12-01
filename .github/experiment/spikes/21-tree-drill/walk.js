// Night 12: click through tree.html at 390 px: a miss in round 1, then answer every round until clean.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto('http://localhost:8765/'); const out = process.argv[2] + '/';
  const sq = (s) => pg.click(`td[data-square="${s}"]`);
  let shots = 0, missed = false;
  for (let i = 0; i < 120; i++) {
    await pg.waitForTimeout(1100);
    const st = await pg.evaluate(() => ({ you: S.node.you, fen: S.node.fen, again: !!document.getElementById('again'), done: document.body.innerText.includes('Every position clean'), text: document.body.innerText }));
    if (st.done) { await pg.screenshot({ path: out + '4-clean.png' }); console.log('clean after', st.text.match(/round \d+/)[0]); break; }
    if (st.again) { if (shots < 3) await pg.screenshot({ path: out + `${++shots}-round-end.png` }); await pg.click('#again'); continue; }
    if (!st.you) continue;
    // Resolve the move's squares with chess.js in node.
    const { Chess } = require(process.env.WT + '/node_modules/chess.js');
    const v = new Chess(st.fen).move(st.you);
    if (!missed) { const w = new Chess(st.fen).moves({ verbose: true }).find((x) => x.san !== st.you); await sq(w.from); await sq(w.to); await sq(w.from); await sq(w.to); missed = true; await pg.waitForTimeout(300); await pg.screenshot({ path: out + '0-miss.png' }); }
    await sq(v.from); await sq(v.to);
  }
  console.log('errors', errs); await b.close();
})();
