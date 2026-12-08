// Plays a whole play-through session like a learner and records each screen.
// usage: node walk.js <url> <outdir> [wrongPlan e.g. "1,whole"]
const { chromium } = require('playwright');
const { Chess } = require('/home/user/prod/node_modules/chess.js');
const fs = require('fs');
const [url, out, W = '390', H = '844', LEVEL = '1400'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const log = (...a) => { fs.appendFileSync(`${out}/log.txt`, a.join(' ') + '\n'); };
const board = (fen) => fen.split(' ')[0];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: +W, height: +H } });
  p.on('console', (m) => m.type() === 'error' && log('CONSOLE', m.text()));
  p.on('pageerror', (e) => log('PAGEERROR', e.message));
  await p.goto(url, { waitUntil: 'networkidle' });
  // the line, from the page's move list via the API
  const fen = decodeURIComponent(new URL(url).pathname.split('/opening/')[1]);
  await p.locator('button', { hasText: 'Practice' }).first().click();
  await p.waitForSelector('[role=region][aria-label^=Practise]');
  const wrongPz = new Set(); let shot = 0, lastText = '', wrongs = 0, steps = 0, memMoves = 0;
  const snap = async (tag) => { shot++;
    const low = await p.evaluate(() => [...document.querySelectorAll('section[aria-live] button')].filter((b) => b.getBoundingClientRect().bottom > innerHeight).map((b) => b.textContent.trim().slice(0, 30)));
    if (low.length) log('BELOW FOLD', tag, JSON.stringify(low)); await p.screenshot({ path: `${out}/${String(shot).padStart(2, '0')}-${tag}.png` }); };
  const placement = () => p.evaluate(() => {
    const rows = [];
    for (let r = 8; r >= 1; r--) { let s = '', e = 0;
      for (const c of 'abcdefgh') { const pc = document.querySelector(`[role=region][aria-label^=Practise] [data-square="${c}${r}"] [data-piece]`);
        if (!pc) { e++; continue; } if (e) { s += e; e = 0; }
        const t = pc.getAttribute('data-piece'); s += t[0] === 'w' ? t[1] : t[1].toLowerCase(); }
      if (e) s += e; rows.push(s); }
    return rows.join('/'); });
  const play = async (from, to) => {
    await p.click(`[role=region][aria-label^=Practise] [data-square="${from}"]`); await p.waitForTimeout(150);
    await p.click(`[role=region][aria-label^=Practise] [data-square="${to}"]`); await p.waitForTimeout(700); };
  // data for answers
  const lineMoves = await p.evaluate(async (f) => {
    const r = await fetch(`/api/openings/page/${encodeURIComponent(f)}`).then((x) => x.json());
    const o = r.data?.opening || r.data || r; return o.moves; }, fen);
  log('MOVES', lineMoves);
  const sans = lineMoves.replace(/\d+\.(\.\.)?/g, ' ').trim().split(/\s+/);
  const g = new Chess(); const fens = [g.fen()]; const ucis = [];
  for (const s of sans) { const m = g.move(s); ucis.push(m.from + m.to); fens.push(g.fen()); }
  const btn = async (re) => { const l = p.locator('section[aria-live] button', { hasText: re }); return (await l.count()) ? l.first() : null; };
  while (steps++ < 400) {
    await p.waitForTimeout(500);
    const text = (await p.locator('section[aria-live]').innerText()).replace(/\s+/g, ' ');
    if (text !== lastText) { log('PANEL', text); lastText = text; }
    let x;
    if ((x = await btn(/Start again/))) { await snap('done');
      const nx = p.locator('section[aria-live] button', { hasText: /\) →$/ });
      if (process.env.NEXT && (await nx.count())) {
        await nx.click(); await p.waitForTimeout(2500);
        log('NEXT url', decodeURIComponent(p.url()), 'dialog', await p.locator('[role=region][aria-label^=Practise]').count(), 'title', await p.locator('[role=region][aria-label^=Practise] h2').innerText().catch(() => '-'));
        await snap('next-open');
        await p.goBack(); await p.waitForTimeout(2000);
        log('BACK url', decodeURIComponent(p.url()), 'dialog', await p.locator('[role=region][aria-label^=Practise]').count(), 'h1', (await p.locator('h1').first().innerText()).replace(/\s+/g, ' '));
      }
      break; }
    if ((x = await btn(/Play the line/))) {
      if (process.env.SELECT) { await p.selectOption('section[aria-live] select', process.env.SELECT); await p.waitForTimeout(1500); process.env.SELECT = ''; continue; }
      await snap('watch-intro'); await x.click(); continue; }
    if ((x = await btn(/^Continue/))) { await snap('watch-pause'); await x.click(); continue; }
    if ((x = await btn(/Now you play it/))) { await snap('watch-end'); await x.click(); continue; }
    if ((x = await btn(/Test yourself|^Finish|Next|puzzles? →|surprises? →/))) {
      if (await x.isDisabled()) continue; await snap('between'); await x.click(); continue; }
    const pl = await placement();
    // memory: position on the line, learner to move
    const i = fens.findIndex((f) => board(f) === pl);
    if (/from memory|whole line in one go/i.test(text) && i >= 0 && i < sans.length) {
      // is it the learner's move? try: only act if the board stays put for a moment
      await p.waitForTimeout(900);
      if ((await placement()) !== pl) continue;
      memMoves++;
      if ((memMoves === 2 && wrongs === 0) || (/whole line/i.test(text) && wrongs === 1)) {
        const c = new Chess(fens[i]); const wrong = c.moves({ verbose: true }).find((m) => m.from + m.to !== ucis[i]);
        await play(wrong.from, wrong.to); wrongs++; await snap('memory-miss'); continue; }
      await play(ucis[i].slice(0, 2), ucis[i].slice(2, 4)); continue;
    }
    // branches: find the branch whose deviation position is on the board
    if (/What if/.test(text)) {
      const m = text.match(/What if \w+ plays ([^ ]+?)\s+instead/);
      for (let k = 0; k < fens.length; k++) { const c = new Chess(fens[k]);
        let mv; try { mv = c.move(m[1].replace(/^\d+\.+/, '')); } catch { continue; }
        if (board(c.fen()) === pl) {
          const data = await p.evaluate(async ([f, lv]) => (await fetch(`/api/openings/play-through/${encodeURIComponent(f)}?level=${lv}`).then((r) => r.json())).data.surprises, [fen, LEVEL]);
          const br = data && data.items.find((it) => it.ply === k);
          if (!br) { log('NO BRANCH DATA for ply', k); break; }
          const rm = c.move(br.reply); c.undo();
          if (process.env.WRONG && !text.includes('Have another') && !text.includes('isn')) { const w = c.moves({ verbose: true }).find((m) => !br.ok.includes(m.san));
            if (w) { await play(w.from, w.to); await snap('surprise-wrong'); break; } }
          await snap('surprise'); await play(rm.from, rm.to); await snap('surprise-answered'); break; } }
      continue; }
    if (/Your move as/.test(text)) {
      const id = (await p.locator('section[aria-live] a[href*="training"]').innerText()).trim();
      const pz = await p.evaluate(async ([f, id, lv]) => { { const d = (await fetch(`/api/openings/play-through/${encodeURIComponent(f)}?level=${lv}`).then((r) => r.json())).data.puzzles;
        if (d) for (const s of ['white', 'black']) for (const q of d[s] || []) if (q.id === id) return q; } return null; }, [fen, id, LEVEL]);
      if (!pz) { log('NO PUZZLE', id); break; }
      const c = new Chess(pz.fen); let done = false;
      for (let k = 0; k < pz.moves.length; k++) { if (board(c.fen()) === pl && k % 2 === 1) {
        if (process.env.WRONG && !wrongPz.has(pz.id + k)) { wrongPz.add(pz.id + k); const w = c.moves({ verbose: true }).find((m) => m.from + m.to !== pz.moves[k].slice(0, 4));
          await play(w.from, w.to); await snap('puzzle-wrong'); done = true; break; }
        await snap('puzzle');
        await play(pz.moves[k].slice(0, 2), pz.moves[k].slice(2, 4)); done = true; break; }
        c.move({ from: pz.moves[k].slice(0, 2), to: pz.moves[k].slice(2, 4), promotion: 'q' }); }
      continue; }
  }
  log('END steps', steps);
  await b.close();
})();
