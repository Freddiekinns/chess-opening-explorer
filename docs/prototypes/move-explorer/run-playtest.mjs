/**
 * Plays the prototype as six kinds of visitor, at phone and computer size, then
 * wanders through random positions looking for faults. Run from the repo root,
 * after build-data.mjs:
 *
 *   node docs/prototypes/move-explorer/run-playtest.mjs
 *
 * Needs Playwright's Chromium (npx playwright install chromium), or the path of any
 * Chromium in PLAYTEST_BROWSER. It serves the
 * folder itself and takes chess.js from node_modules, so it works in a cloud
 * session with no other network access. Pictures go to the shots/ folder,
 * which Git ignores. Exits with 1 if a question goes unanswered or a page breaks.
 *
 * These are simulated visitors. They show what is missing, hidden or broken,
 * not whether anyone enjoys it.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const here = path.dirname(fileURLToPath(import.meta.url));
const shots = path.join(here, 'shots');
const chessEntry = createRequire(import.meta.url).resolve('chess.js');
const chessModule = path.join(chessEntry.split(/[\\/]dist[\\/]/)[0], 'dist/esm/chess.js');
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
};

if (!fs.existsSync(path.join(here, 'positions.json'))) {
  console.error('No data yet. Run: node docs/prototypes/move-explorer/build-data.mjs');
  process.exit(1);
}
fs.mkdirSync(shots, { recursive: true });

const server = http.createServer((request, response) => {
  const name = path.basename(new URL(request.url, 'http://localhost').pathname) || 'index.html';
  const file = path.join(here, name);
  if (!types[path.extname(name)] || !fs.existsSync(file)) return response.writeHead(404).end();
  response.writeHead(200, { 'Content-Type': types[path.extname(name)] });
  fs.createReadStream(file).pipe(response);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = `http://127.0.0.1:${server.address().port}/index.html`;

/** Random moves and tabs. Returns anything that looks broken. */
function wander(games) {
  // what scrolls: the page on a computer, the panel under the board on a phone
  const panel = document.querySelector(innerWidth < 960 ? '#panel' : 'main');
  const faults = new Set();
  let views = 0;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  for (let game = 0; game < games; game++) {
    document.querySelector('#moves [data-go="0"]')?.click();
    for (let move = 0; move < 13; move++) {
      views++;
      document.getAnimations().forEach((animation) => animation.finish());
      const at = window.explorer.S.line.slice(0, window.explorer.S.i).join(' ') || 'the start';
      if (panel.scrollWidth > panel.clientWidth + 1) faults.add(`too wide after ${at}`);
      for (const row of document.querySelectorAll('.mrow:not(.ghost)')) {
        const text = row.querySelector('.t');
        if (text.offsetHeight > row.offsetHeight)
          faults.add(`text taller than its row after ${at}`);
      }
      if (/undefined|NaN|\bnull\b|Infinity/.test(document.querySelector('main').innerText))
        faults.add(`bad text at ${at}`);
      if (move % 3 === 2)
        pick([...document.querySelectorAll('.jump button:not(:disabled)')])?.click();
      if (!document.querySelector('.mrow'))
        document.querySelector('.jump [data-to=moves]')?.click();
      const next = [...document.querySelectorAll('.mrow[data-play]')].slice(0, 5);
      if (!next.length) break;
      pick(next).click();
    }
  }
  return { views, faults: [...faults] };
}

const browser = await chromium.launch({
  executablePath: process.env.PLAYTEST_BROWSER || undefined,
});
let failed = false;
const sizes = [
  ['small-computer', { viewport: { width: 1024, height: 768 } }],
  ['short-computer', { viewport: { width: 1280, height: 640 } }],
  ['phone', { viewport: { width: 375, height: 660 }, hasTouch: true, isMobile: true }],
  ['computer', { viewport: { width: 1366, height: 820 } }],
];
await Promise.all(
  sizes.map(async ([size, options]) => {
    const page = await (await browser.newContext(options)).newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('https://cdn.jsdelivr.net/npm/chess.js*/**', (route) =>
      route.fulfill({ path: chessModule, contentType: 'text/javascript' })
    );
    await page.goto(address, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.explorer);
    await page.addScriptTag({ path: path.join(here, 'playtest.js') });
    await page.screenshot({ path: path.join(shots, `${size}-start.png`) });

    const clock = [Date.now()];
    const test = await page.evaluate((name) => window.playtest(name), size);
    clock.push(Date.now());
    const space = await page.evaluate(() => window.fill());
    clock.push(Date.now());
    const walk = await page.evaluate(wander, 20);
    for (const part of ['moves', 'plans']) {
      await page.evaluate((id) => {
        const { NAMES, jump } = window.explorer;
        jump(NAMES.find((opening) => opening.n === 'Italian Game'));
        document.querySelector(`.jump [data-to="${id}"]`)?.click();
      }, part);
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(shots, `${size}-${part}.png`) });
    }

    clock.push(Date.now());
    const missed = test.out.filter((line) => !line.includes('on screen'));
    if (missed.length || walk.faults.length || errors.length) failed = true;
    console.log(
      [
        `\n${size} (${test.size})`,
        ...test.out.map((line) => `  ${line}`),
        `  Seconds: visitors, space, wandering: ${clock
          .slice(1)
          .map((t, i) => Math.round((t - clock[i]) / 1000))
          .join(', ')}`,
        `  ${space.names}`,
        ...Object.entries(space.parts).map(([id, text]) => `  ${id}: ${text}`),
        `  Wandered through ${walk.views} positions: ${walk.faults.length} faults, ${errors.length} errors`,
        ...[...walk.faults.slice(0, 5), ...errors.slice(0, 5)].map((line) => `  ! ${line}`),
      ].join('\n')
    );
  })
);
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
