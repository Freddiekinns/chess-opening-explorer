// Night 13: click through tree2.html at 390 px: at each split pick the first option, miss once in
// round 1, then answer every round until clean. Screenshots: the first pick, a miss, round ends, clean.
const { chromium } = require('playwright'); const { Chess } = require(process.env.WT + '/node_modules/chess.js');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto('http://localhost:8766/'); const out = process.argv[2] + '/';
  const sq = (s) => pg.click(`td[data-square="${s}"]`); let shots = 0, picks = 0, missed = false, rounds = 0;
  for (let i = 0; i < 200; i++) {
    await pg.waitForTimeout(1000);
    const st = await pg.evaluate(() => { const n = S.node; const w = n.opts ? S.want(n) : null;
      return { fen: n.fen, exp: w ? w.san : null, pick: !!document.querySelector('.pick'), again: !!document.getElementById('again'),
        done: document.body.innerText.includes('Every position clean'), sub: document.getElementById('sub').textContent }; });
    if (st.done) { await pg.screenshot({ path: out + '5-clean.png' }); console.log('clean:', st.sub, 'picks', picks); break; }
    if (st.pick) { picks++; if (picks <= 2) await pg.screenshot({ path: out + `${picks}-pick.png` }); await pg.click('.pick'); continue; }
    if (st.again) { rounds++; if (shots < 1) { shots++; await pg.screenshot({ path: out + '4-round-end.png' }); } await pg.click('#again'); continue; }
    if (!st.exp) continue;
    const v = new Chess(st.fen).move(st.exp);
    if (!missed) { const w = new Chess(st.fen).moves({ verbose: true }).find((x) => x.san !== st.exp); await sq(w.from); await sq(w.to); await sq(w.from); await sq(w.to); missed = true; await pg.waitForTimeout(300); await pg.screenshot({ path: out + '3-miss.png' }); }
    await sq(v.from); await sq(v.to);
  }
  console.log('rounds', rounds, 'errors', errs); await b.close();
})();
