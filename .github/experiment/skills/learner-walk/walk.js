// The learner walk: plays a whole play-through session on the real app, like a
// learner, and measures every screen. See SKILL.md.
// usage: node walk.js <fen> <outdir> [WxH ...]   (default: the four charter sizes)
// env: BASE (http://localhost:3000), LEVEL (1400), MISS=1 (miss once in memory,
//      each surprise and each puzzle), MORE=1 (drill the extra puzzles), NEXT=1
//      (open the next line at the end), CHESS (path to chess.js)
const { chromium } = require('playwright');
const { Chess } = require(process.env.CHESS || '/home/user/ob/node_modules/chess.js');
const fs = require('fs');

const [fenArg, out, ...sizeArgs] = process.argv.slice(2);
const BASE = process.env.BASE || 'http://localhost:3000';
const LEVEL = process.env.LEVEL || '1400';
const SIZES = (sizeArgs.length ? sizeArgs : ['375x667', '390x844', '768x1024', '1280x800']).map(
  (s) => s.split('x').map(Number)
);
fs.mkdirSync(out, { recursive: true });
const summary = [];

async function walk(browser, W, H) {
  const tag = `${W}x${H}`;
  const dir = `${out}/${tag}`;
  fs.mkdirSync(dir, { recursive: true });
  const issues = [];
  const lines = [];
  const log = (...a) => lines.push(a.join(' '));
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', (e) => issues.push(`page error: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && log('console error:', m.text()));
  const url = `${BASE}/opening/${encodeURIComponent(fenArg)}?lab=${process.env.LAB || 'playthrough'}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  const title = (await page.locator('h1').first().innerText()).trim();
  log('PAGE', title);

  const api = (path) => page.evaluate((p) => fetch(p).then((r) => r.json()), path);
  // The line under practice; loaded again when a way on opens another page.
  let sans, fens, ucis, test;
  const load = async (fen) => {
    const opening = await api(`/api/openings/page/${encodeURIComponent(fen)}`);
    const o = opening.data?.opening || opening.data || opening;
    sans = o.moves.replace(/\d+\.(\.\.)?/g, ' ').trim().split(/\s+/);
    let testFen = fen;
    // ?lab=longer: a short line plays on past its name (night 13).
    if (process.env.LAB === 'longer' && sans.length < 8) {
      const on = (await api(`/api/openings/practice-line/${encodeURIComponent(fen)}?level=${LEVEL}`)).data;
      if (on) { sans.push(...on.moves); testFen = on.testFen; }
    }
    const g = new Chess();
    fens = [g.fen()];
    ucis = [];
    for (const s of sans) {
      const m = g.move(s);
      ucis.push(m.from + m.to);
      fens.push(g.fen());
    }
    test = (await api(`/api/openings/play-through/${encodeURIComponent(testFen)}?level=${LEVEL}`)).data;
  };
  await load(fenArg);

  await page.locator('button', { hasText: /^Practi[cs]e/ }).first().click();
  const root = page.locator('[role=region][aria-label^="Practise"]');
  await root.waitFor();
  // Wide sizes put Watch's stops in the card under the move list, not in the section.
  const panel = page.locator('section[aria-live], [class*="_stop_"]');
  const panelText = async () => (await panel.allInnerTexts()).join(' ').replace(/\s+/g, ' ');

  const placement = () =>
    root.evaluate((r) => {
      const rows = [];
      for (let rk = 8; rk >= 1; rk--) {
        let s = '';
        let e = 0;
        for (const c of 'abcdefgh') {
          const pc = r.querySelector(`[data-square="${c}${rk}"] [data-piece]`);
          if (!pc) { e++; continue; }
          if (e) { s += e; e = 0; }
          const t = pc.getAttribute('data-piece');
          s += t[0] === 'w' ? t[1] : t[1].toLowerCase();
        }
        if (e) s += e;
        rows.push(s);
      }
      return rows.join('/');
    });
  const boardWidth = () =>
    root.evaluate((r) => Math.round(r.querySelector('[data-square="a1"]').getBoundingClientRect().width * 8));
  const widths = new Set();
  let shot = 0;
  let last = '';
  const snap = async (name) => {
    // The fold: the viewport, or the top of a fixed bar at the bottom if one shows.
    const geo = await page.evaluate(() => {
      let fold = innerHeight;
      for (const el of document.querySelectorAll('nav, footer, [class*="ottom"]')) {
        const cs = getComputedStyle(el);
        const b = el.getBoundingClientRect();
        if (cs.position === 'fixed' && cs.display !== 'none' && cs.visibility !== 'hidden' && b.height > 0 && b.bottom >= innerHeight - 2 && b.top > innerHeight / 2)
          fold = Math.min(fold, b.top);
      }
      const btns = [...document.querySelectorAll('section[aria-live], [class*="_stop_"]')].flatMap((e) => [...e.querySelectorAll('button, select')]);
      return {
        fold,
        low: btns.filter((b) => b.getBoundingClientRect().bottom > fold).map((b) => (b.textContent || b.getAttribute('aria-label') || '').trim().slice(0, 40)),
        offRight: btns.filter((b) => b.getBoundingClientRect().right > innerWidth).length,
        scrollW: document.documentElement.scrollWidth,
      };
    });
    // Does the step's button stay put if the learner scrolls? The walk keeps the
    // app's own scroll; a button below the fold is an issue.
    if (geo.low.length) issues.push(`${name}: below the fold (${geo.fold}px): ${geo.low.join(' | ')}`);
    if (geo.offRight) issues.push(`${name}: ${geo.offRight} control(s) off the right edge`);
    if (geo.scrollW > W + 1) issues.push(`${name}: page scrolls sideways (${geo.scrollW}px)`);
    widths.add(await boardWidth());
    shot++;
    await page.screenshot({ path: `${dir}/${String(shot).padStart(2, '0')}-${name}.png` });
  };
  const play = async (from, to) => {
    await root.locator(`[data-square="${from}"]`).click();
    await page.waitForTimeout(150);
    await root.locator(`[data-square="${to}"]`).click();
    await page.waitForTimeout(700);
  };
  const btn = async (re) => {
    const l = panel.locator('button', { hasText: re });
    return (await l.count()) ? l.first() : null;
  };
  const missed = new Set();
  let memMoves = 0;
  let steps = 0;
  let drilled = false;
  let wayTaken = false;
  let x;
  while (steps++ < 400) {
    await page.waitForTimeout(450);
    const text = (await panelText());
    if (text !== last) { log('PANEL', text); last = text; }
    // ?lab=lineend: the line's end offers the ways on (night 14). WAY=n takes the
    // nth, once; then the test, if there is one, or the walk ends here.
    if (/end of the line/.test(text)) {
      await page.waitForTimeout(1500); // the ways on and the puzzles arrive
      await snap(wayTaken ? 'line-end-2' : 'line-end');
      const ways = panel.locator('li button');
      log('WAYS', (await ways.allInnerTexts()).join(' || ').replace(/\n/g, ' / ') || 'none');
      const n = Number(process.env.WAY || 0);
      if (n && !wayTaken && (await ways.count()) >= n) {
        wayTaken = true;
        await ways.nth(n - 1).click();
        await page.waitForTimeout(600);
        await snap('going-on');
        const fen = decodeURIComponent(new URL(page.url()).pathname.split('/opening/')[1]);
        log('WENT ON', fen, (await page.locator('h1').first().innerText()).trim());
        await load(fen);
        continue;
      }
      if ((x = await btn(/^Test yourself|^Try /)) && (await x.isEnabled())) { await x.click(); continue; }
      break;
    }
    if ((x = await btn(/more puzzles? →/)) && process.env.MORE && !drilled) {
      drilled = true; await snap('done-more'); await x.click(); continue;
    }
    if ((x = await btn(/^Start again/))) {
      await snap('done');
      const nx = panel.locator('button', { hasText: /\) →$/ });
      if (process.env.NEXT && (await nx.count())) {
        await nx.click();
        await page.waitForTimeout(2500);
        log('NEXT', decodeURIComponent(page.url()));
        await snap('next-open');
        await page.goBack();
        await page.waitForTimeout(2000);
        log('BACK', decodeURIComponent(page.url()), 'practising:', await root.count());
      }
      const door = panel.locator('p', { hasText: 'against it:' }).locator('xpath=following-sibling::button');
      if (process.env.BRANCH) {
        if (!(await door.count())) log('BRANCH none');
        else {
          log('BRANCH', (await door.innerText()).trim());
          await door.click();
          await page.waitForTimeout(2500);
          log('BRANCH opened', decodeURIComponent(page.url()), 'practising:', await root.count(), '|', (await panelText()).slice(0, 120));
          await snap('branch-open');
        }
      }
      break;
    }
    if (process.env.FAST && (x = await btn(/^Know it already/))) { await snap('watch-intro'); await x.click(); continue; }
    if ((x = await btn(/Watch the line$|Play the line/))) { await snap('watch-intro'); await x.click(); continue; }
    if ((x = await btn(/^Continue/))) { await snap('watch-pause'); await x.click(); continue; }
    if ((x = await btn(/Now you play it/))) { await snap('watch-end'); await x.click(); continue; }
    if ((x = await btn(/^Test yourself|^Finish|^Next|puzzles? →|surprises? →/))) {
      if (await x.isDisabled()) continue;
      await snap('between'); await x.click(); continue;
    }
    const pl = await placement();
    const i = fens.findIndex((f) => f.split(' ')[0] === pl);
    if (/from memory|whole line in one go/i.test(text) && i >= 0 && i < sans.length) {
      await page.waitForTimeout(900);
      if ((await placement()) !== pl) continue; // the opponent's move, playing itself
      memMoves++;
      if (process.env.MISS && memMoves === 2 && !missed.has('mem')) {
        missed.add('mem');
        const w = new Chess(fens[i]).moves({ verbose: true }).find((m) => m.from + m.to !== ucis[i]);
        await play(w.from, w.to); await snap('memory-miss'); continue;
      }
      await play(ucis[i].slice(0, 2), ucis[i].slice(2, 4));
      continue;
    }
    if (/What if/.test(text) && test?.surprises) {
      let done = false;
      for (const br of test.surprises.items) {
        const c = new Chess(fens[br.ply]);
        c.move(br.dev);
        if (c.fen().split(' ')[0] !== pl) continue;
        if (process.env.MISS && !missed.has(`b${br.ply}`)) {
          missed.add(`b${br.ply}`);
          const w = c.moves({ verbose: true }).find((m) => !br.ok.includes(m.san));
          if (w) { await play(w.from, w.to); await snap('surprise-miss'); done = true; break; }
        }
        const m = c.move(br.reply);
        await snap('surprise'); await play(m.from, m.to); done = true; break;
      }
      if (!done) await page.waitForTimeout(500);
      continue;
    }
    // A longer puzzle's later moves say "What's your next move?" (fixed night 5).
    if (/Your move as|your next move/.test(text)) {
      const id = (await panel.locator('a[href*="training"]').innerText()).trim();
      const pz = [...test.puzzles.white, ...test.puzzles.black].find((q) => q.id === id);
      if (!pz) { issues.push(`puzzle ${id} not in the API answer`); break; }
      const c = new Chess(pz.fen);
      for (let k = 0; k < pz.moves.length; k++) {
        if (k % 2 === 1 && c.fen().split(' ')[0] === pl) {
          if (process.env.MISS && !missed.has(id + k)) {
            missed.add(id + k);
            const w = c.moves({ verbose: true }).find((m) => m.from + m.to !== pz.moves[k].slice(0, 4));
            await play(w.from, w.to); await snap('puzzle-miss'); break;
          }
          await snap('puzzle'); await play(pz.moves[k].slice(0, 2), pz.moves[k].slice(2, 4)); break;
        }
        c.move({ from: pz.moves[k].slice(0, 2), to: pz.moves[k].slice(2, 4), promotion: pz.moves[k][4] || 'q' });
      }
      continue;
    }
  }
  if (steps >= 400) issues.push('stuck: 400 steps without reaching the finish');
  // Escape and Back: both leave practice and stay on the page.
  const here = page.url();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  if (await root.count()) issues.push('Escape did not close practice');
  await page.locator('button', { hasText: /^Practi[cs]e/ }).first().click();
  await page.waitForTimeout(800);
  await page.goBack();
  await page.waitForTimeout(1200);
  if (await root.count()) issues.push('Back did not close practice');
  if (!page.url().includes('/opening/')) issues.push(`Back left the page: ${page.url()}`);
  if (widths.size > 1) issues.push(`board width changed between screens: ${[...widths].join(', ')} px`);
  log('ISSUES', issues.length ? issues.join('\n  ') : 'none');
  fs.writeFileSync(`${dir}/log.txt`, lines.join('\n') + '\n');
  summary.push({ size: tag, title, screens: shot, boardWidths: [...widths], issues, from: here });
  await page.close();
}

(async () => {
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  // Sizes side by side: a whole session is a minute or so each.
  await Promise.all(SIZES.map(async ([W, H]) => {
    try { await walk(browser, W, H); } catch (e) { summary.push({ size: `${W}x${H}`, issues: [`walk crashed: ${e.message.split('\n')[0]}`] }); }
  }));
  await browser.close();
  fs.writeFileSync(`${out}/summary.json`, JSON.stringify(summary, null, 2));
  for (const s of summary) console.log(s.size, s.screens ?? '-', 'screens;', s.issues.length ? s.issues.join(' / ') : 'no issues');
})();
