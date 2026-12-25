/*
 * Checks the prototype in a real browser, at computer and phone sizes, and saves
 * pictures to shots/ (Git ignores them). Takes about 30 seconds.
 *
 *   node docs/prototypes/annotated-board/check.mjs           run the checks
 *   node docs/prototypes/annotated-board/check.mjs --serve   just serve it, on port 8802
 *
 * It serves this folder itself and takes chess.js from node_modules, so it works
 * in a cloud session with no other network access (fonts then fall back). If
 * Chromium can't be downloaded, name an installed one in PLAYTEST_BROWSER.
 * Exits with 1 if anything fails.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = path.join(HERE, 'shots');
const TYPES = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  json: 'application/json',
  jpg: 'image/jpeg',
};
const serveOnly = process.argv.includes('--serve');

const server = http.createServer((req, res) => {
  const name = path.basename(req.url.split(/[?#]/)[0]) || 'index.html';
  const type = TYPES[name.split('.').pop()];
  const file = path.join(HERE, name);
  if (!type || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': `${type}; charset=utf-8` }).end(fs.readFileSync(file));
});
await new Promise((ok) => server.listen(serveOnly ? 8802 : 0, '127.0.0.1', ok));
const URL_ = `http://127.0.0.1:${server.address().port}/`;
if (serveOnly) console.log(`Open ${URL_}`);
else await check();

async function check() {
  const { chromium } = await import('playwright');
  const chess = fs.readFileSync(
    path.join(
      path.dirname(createRequire(import.meta.url).resolve('chess.js/package.json')),
      'dist/esm/chess.js'
    )
  );
  fs.mkdirSync(SHOTS, { recursive: true });
  const browser = process.env.PLAYTEST_BROWSER
    ? await chromium.launch({ executablePath: process.env.PLAYTEST_BROWSER })
    : await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  let passed = 0;
  const failures = [];
  const expect = (what, ok, saw = '') => {
    if (ok) passed++;
    else failures.push(`${what}${saw ? ` (saw: ${saw})` : ''}`);
  };

  const open = async (name, width, height, at = '') => {
    const phone = width < 600;
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: phone,
      isMobile: phone,
    });
    await context.route(/cdn\.jsdelivr\.net/, (r) =>
      r.fulfill({ contentType: 'text/javascript', body: chess })
    );
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', (e) => failures.push(`${name}: page error: ${e.message}`));
    await page.goto(`${URL_}#${at}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelector('#page h1, #home h1'));
    await page.waitForTimeout(400);
    return page;
  };
  const title = (p) => p.locator('h1:visible').first().textContent();
  const line = async (p) => (await p.textContent('#line')).replace(/\s+/g, ' ').trim();
  const boardTop = (p) =>
    p.evaluate(() => document.querySelector('#board').getBoundingClientRect().top);
  const shot = (p, name) => p.screenshot({ path: path.join(SHOTS, `${name}.png`) });
  const square = async (p, sq, black = false) => {
    const r = await p.locator('#board').boundingBox();
    let x = sq.charCodeAt(0) - 97;
    let y = 8 - sq[1];
    if (black) [x, y] = [7 - x, 7 - y];
    return [r.x + ((x + 0.5) * r.width) / 8, r.y + ((y + 0.5) * r.height) / 8];
  };

  /* each home page on a computer: filter, open, star, reset, paste a game */
  const home = (name, width, height, option) => async () => {
    const p = await open(name, width, height);
    const root = option === 2 ? '#home' : '#page';
    if (option > 1) await p.click(`#ver [data-v="${option}"]`);
    await p.waitForTimeout(300);
    await shot(p, `${name}-home`);
    await p.selectOption(`${root} [data-f=style]`, 'character:solid');
    await p.selectOption(`${root} [data-f=fam]`, 'french');
    const first = await p.locator(`${root} .found .tile span`).first().textContent();
    expect(
      `${name}: solid French openings start with the French`,
      first === 'French Defense',
      first
    );
    await p.click(`${root} .found .tile`);
    await p.waitForTimeout(1200);
    expect(
      `${name}: a tile opens its opening`,
      (await title(p)) === 'French Defense',
      await title(p)
    );
    await p.click('[data-star]');
    await shot(p, `${name}-opening`);
    await p.click('#reset');
    await p.waitForTimeout(200);
    expect(
      `${name}: reset goes home`,
      (await title(p)).startsWith('Which opening shall we'),
      await title(p)
    );
    expect(
      `${name}: a starred opening is listed`,
      (await p.locator(`${root} .mine .tile`).count()) === 1
    );
    await p.click(`${root} [data-clear]`);
    await p.click(`${root} .links [data-paste]`);
    await p.fill('#pgn', 'hello');
    await p.click('[data-read]');
    expect(`${name}: a bad paste says so`, (await p.locator('.paste p').count()) === 1);
    await p.fill(
      '#pgn',
      '[White "A"]\n\n1. e4 {hi} e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6 5. d3 a6 1-0'
    );
    await p.click('[data-read]');
    await p.waitForTimeout(300);
    expect(
      `${name}: a pasted game finds its opening`,
      (await title(p)).startsWith('Italian Game'),
      await title(p)
    );
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(`${name}: nothing runs off the side`, wide <= 0, `${wide}px`);
  };

  const opening = async () => {
    const p = await open('opening', 1440, 900, 'e4-c6-black');
    expect(
      'three tabs, and a way to the opening page',
      (await p.locator('[data-tab]').count()) === 3 && (await p.locator('.door').isVisible())
    );
    await p.click('[data-tab=plans]');
    expect('the way on is there under the plans too', await p.locator('.door').isVisible());
    await p.evaluate(() => {
      const s = document.querySelector('#tabs');
      s.value = 'on';
      s.dispatchEvent(new Event('change'));
    });
    for (const tab of ['plans', 'watch', 'study', 'moves']) {
      await p.click(`[data-tab=${tab}]`);
      expect(`the ${tab} tab has rows`, (await p.locator('#page .mvs .r').count()) > 0);
      await shot(p, `tab-${tab}`);
    }
    await p.click('[data-sort="1"]');
    const wins = await p.locator('.mvs button.r .n:last-child').allTextContents();
    const nums = wins.map((w) => parseInt(w, 10)).filter((n) => !Number.isNaN(n));
    expect(
      'sorting by wins works',
      nums.every((n, i) => !i || n <= nums[i - 1]),
      nums.join(' ')
    );
    await p.selectOption('#lv', '0');
    expect(
      'player rating changes the count',
      !(await p.textContent('.foot')).includes('9.1 million')
    );
    await p.click('button.r');
    await p.waitForTimeout(300);
    expect('clicking a move plays it', (await line(p)).includes('2.'), await line(p));
  };

  const outOfBook = async () => {
    const p = await open('out of book', 1440, 900, 'e4-e5-h4-a5');
    const text = await p.textContent('.out');
    expect(
      'out of book names the move',
      text.includes('2.h4') && text.includes('alternatives'),
      text
    );
    await p.click('button.r');
    await p.waitForTimeout(200);
    expect('an alternative replaces it', (await line(p)).endsWith('Nf3'), await line(p));
  };

  const board = async () => {
    const p = await open('board', 1440, 900);
    await p.mouse.move(...(await square(p, 'g1')));
    await p.mouse.down();
    await p.mouse.move(...(await square(p, 'f3')), { steps: 5 });
    await p.mouse.up();
    await p.waitForTimeout(300);
    expect('dragging a piece plays it', (await line(p)).endsWith('Nf3'), await line(p));
    await p.fill('#q', 'najdorf');
    await p.press('#q', 'Enter');
    await p.waitForTimeout(2600);
    expect('search opens the opening', (await title(p)).includes('Najdorf'), await title(p));
  };

  const practice = async () => {
    const p = await open('practice', 1440, 900, 'e4-c6-d4-d5-black');
    await p.click('#prac');
    for (const [from, to] of [
      ['e7', 'e5'],
      ['c7', 'c6'],
      ['d7', 'd5'],
    ]) {
      await p.waitForTimeout(900);
      await p.mouse.click(...(await square(p, from, true)));
      await p.mouse.click(...(await square(p, to, true)));
      if (to === 'e5')
        expect(
          'a wrong move is refused',
          (await p.textContent('.say')).includes("isn't in this line")
        );
    }
    await p.waitForTimeout(700);
    expect('practice says the line has ended', (await title(p)).startsWith('End of the line'));
    expect('and offers ways on', (await p.locator('[data-way]').count()) > 0);
    await shot(p, 'practice-end');
    await p.click('[data-quit]');
    expect(
      'and leads back to the opening',
      (await title(p)) === 'Caro-Kann Defense',
      await title(p)
    );
  };

  const phone = async () => {
    const p = await open('phone', 390, 664);
    await p.touchscreen.tap(...(await square(p, 'e4')));
    await p.waitForTimeout(400);
    expect('phone: tapping an arrow plays it', (await line(p)).includes('e4'), await line(p));
    await p.click('#seek');
    await p.fill('#q', 'caro');
    await p.click('#hits button');
    await p.waitForTimeout(1500);
    expect('phone: search works', (await title(p)).startsWith('Caro-Kann'), await title(p));
    expect('phone: a two-move opening can be practised', await p.locator('#prac').isVisible());
    await p.evaluate(() => {
      const s = document.querySelector('#tabs');
      s.value = 'on';
      s.dispatchEvent(new Event('change'));
    });
    await p.click('[data-tab=watch]');
    await p.waitForTimeout(400);
    await shot(p, 'phone-watch');
    if (fs.existsSync(path.join(HERE, 'thumbs.json')))
      expect('phone: videos have pictures', (await p.locator('.pic[style]').count()) > 0);
    await p.click('[data-tab=moves]');
    await p.click('button.r');
    await p.waitForTimeout(300);
    const before = await boardTop(p);
    await p.click('#prac');
    await p.waitForTimeout(800);
    expect(
      'phone: practice does not move the board',
      (await boardTop(p)) === before,
      `${before} to ${await boardTop(p)}`
    );
    await shot(p, 'phone-practice');
  };

  /* 1.e4 is one move: practise it, take a way on, watch the new moves, start again from memory */
  const waysOn = async () => {
    const p = await open('ways on', 390, 664, 'e4');
    const tap = async (sq) => p.touchscreen.tap(...(await square(p, sq)));
    await p.click('#prac');
    await tap('e2');
    await tap('e4');
    await p.waitForTimeout(300);
    const ways = await p.locator('[data-way]').allTextContents();
    expect('ways on: 1.e4 offers 1...e5 first', ways[0]?.includes('1...e5'), ways[0]);
    await shot(p, 'phone-end');
    await tap('e5');
    await p.waitForTimeout(400);
    const name = await title(p);
    expect('ways on: tapping an arrow opens a longer line', ways[0].endsWith(name), name);
    await shot(p, 'phone-learn');
    await p.click('[data-practise]', { timeout: 9000 });
    await p.waitForTimeout(300);
    expect('ways on: then all of it from memory', (await title(p)) === 'From memory');
    await p.click('#prac');
    await p.waitForTimeout(200);
    expect('ways on: Stop leads to that line', (await title(p)) === name, await title(p));
  };

  /* a line nothing goes on from still leads somewhere */
  const lastStop = async () => {
    const p = await open('last stop', 390, 664, 'd4-d5-Nc3-Nf6-Bf4');
    await p.click('#prac');
    for (const [a, b] of [
      ['d2', 'd4'],
      ['b1', 'c3'],
      ['c1', 'f4'],
    ]) {
      await p.touchscreen.tap(...(await square(p, a)));
      await p.touchscreen.tap(...(await square(p, b)));
      await p.waitForTimeout(900);
    }
    expect('last stop: the line ends', (await title(p)) === 'End of the line', await title(p));
    await shot(p, 'phone-last-stop');
    await p.click('[data-reset]');
    await p.waitForTimeout(200);
    expect('last stop: and another opening can be picked', await p.locator('.kinds').isVisible());
  };

  /* phones: search is a box in sight, and its list can be filtered without typing */
  const browse = async () => {
    const p = await open('find', 390, 664);
    expect('find: the box says what it is', await p.locator('#seek span').isVisible());
    expect('find: beside the name of the site', await p.locator('.brand span').isVisible());
    await shot(p, 'phone-home');
    await p.click('[data-browse]');
    expect('find: See all lists openings', (await p.locator('.hit').count()) > 10);
    const typing = await p.evaluate(() => document.activeElement.id === 'q');
    expect('find: and leaves the keyboard down', !typing);
    await shot(p, 'phone-find');
    await p.selectOption('#hits [data-f=style]', 'character:solid');
    await p.selectOption('#hits [data-f=fam]', 'french');
    const first = await p.locator('.hit span').first().textContent();
    expect('find: solid French openings', first.startsWith('French Defense'), first);
    await p.click('#hits [data-clear]');
    await p.fill('#q', 'najdorf');
    const named = await p.locator('.hit span').first().textContent();
    expect('find: typing narrows the list', named.includes('Najdorf'), named);
    await p.click('.hit');
    await p.waitForTimeout(2600);
    expect('find: a result opens', (await title(p)).includes('Najdorf'), await title(p));
    await p.click('[data-star]');
    await p.click('#reset');
    expect('find: a starred opening is listed', (await p.locator('.mine .tile').count()) === 1);
    await p.click('.links [data-paste]');
    await p.fill('#pgn', '1. e4 e5 2. Nf3 Nc6 3. Bc4');
    await p.click('[data-read]');
    await p.waitForTimeout(300);
    expect('find: a pasted game opens', (await title(p)) === 'Italian Game', await title(p));
    await p.click('#reset');
    await p.locator('.kinds [data-style]').first().click();
    const style = await p.locator('#hits [data-f=style]').inputValue();
    expect("find: a kind's See all filters the list", style === 'character:sharp', style);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect('find: nothing runs off the side', wide <= 0, `${wide}px`);
  };

  /* phones: the bar and board stay put, and what matters shows between them and the site's own bar */
  const held = async () => {
    await Promise.all(
      [
        [390, 664],
        [375, 553],
        [360, 640],
        [412, 780],
      ].map(async ([w, h]) => {
        const name = `phone ${w}x${h}`;
        const p = await open(name, w, h);
        const seen = (sel, part = 1) =>
          p.evaluate(
            ([sel, part]) => {
              const r = document.querySelector(sel).getBoundingClientRect(),
                ttl = sel.includes('h1') ? null : document.querySelector('.ttl'),
                top = (ttl || document.querySelector('.left')).getBoundingClientRect().bottom,
                end = document.querySelector('.site').getBoundingClientRect().top || innerHeight;
              return r.top >= top - 1 && r.top + r.height * part <= end + 1
                ? ''
                : `${Math.round(r.top)} to ${Math.round(r.bottom)}, room from ${Math.round(top)} to ${Math.round(end)}`;
            },
            [sel, part]
          );
        const inView = async (what, sel, part) => {
          const off = await seen(sel, part);
          expect(`${name}: ${what}`, !off, off);
        };
        const tops = () =>
          p.evaluate(() =>
            ['header', '#board']
              .map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top))
              .join()
          );
        await inView('Surprise me shows', '[data-lucky]');
        const gap = await p.evaluate(
          () =>
            document.querySelector('#seek').getBoundingClientRect().left -
            document.querySelector('.brand span').getBoundingClientRect().right
        );
        expect(`${name}: search stands clear of the site's name`, gap >= 8, `${gap}px`);
        await inView('the first openings peep in', '.kinds .tile svg', 0.3);
        await shot(p, `phone-home-${w}`);
        await p.click('.kinds .tile');
        await p.waitForTimeout(1800);
        await inView('the name shows', '#page h1');
        await inView('so does the overview', '.about p');
        await shot(p, `phone-opening-${w}`);
        const tabs = (await p.locator('[data-tab]').allTextContents()).join();
        expect(`${name}: three tabs`, tabs === 'Next moves,Plans,Videos', tabs);
        const before = await tops();
        for (const [tab, row] of [
          ['plans', '.plan'],
          ['watch', '.mvs a.r'],
          ['moves', 'button.r:nth-of-type(2)'],
        ]) {
          await p.click(`[data-tab=${tab}]`);
          await p.waitForTimeout(100);
          /* a plan can run to four lines: half of one shows the tab has opened */
          await inView(`${tab} show when chosen`, row, tab === 'plans' ? 0.5 : 1);
          await shot(p, `phone-${tab}-${w}`);
        }
        await p.locator('button.r').nth(1).click();
        await p.waitForTimeout(300);
        await inView('after a move the name still shows', '#page h1');
        await inView('and so do the replies', 'button.r');
        await shot(p, `phone-replies-${w}`);
        const small = await p.evaluate(() =>
          ['#seek', '#prac', '[data-tab]', '#lv', '[data-star]', 'button.r']
            .map((s) => [s, Math.round(document.querySelector(s).getBoundingClientRect().height)])
            .filter(([, n]) => n < 44)
            .join(' ')
        );
        expect(`${name}: buttons are big enough to tap`, !small, small);
        await p.evaluate(() => scrollBy(0, 300));
        await p.waitForTimeout(100);
        expect(`${name}: bar and board stay put`, (await tops()) === before, await tops());
        expect(`${name}: at the top`, before === '0,48', before);
        await p.locator('.others .tile').first().click();
        await p.waitForTimeout(1500);
        await inView('another opening starts from its name', '#page h1');
        await p.click('.brand');
        await p.waitForTimeout(200);
        expect(`${name}: the logo goes home`, await p.locator('.kinds').isVisible());
        expect(`${name}: with the site's own bar`, await p.locator('.site').isVisible());
        const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(`${name}: nothing runs off the side`, wide <= 0, `${wide}px`);
      })
    );
  };

  /* play hundreds of random moves and look for broken text or layout */
  const wander = (name, width, height) => async () => {
    const p = await open(name, width, height, 'e4');
    const bad = await p.evaluate(async () => {
      const $ = (s) => document.querySelector(s);
      const bad = [];
      for (let game = 0; game < 40; game++) {
        while (!$('#back').disabled) $('#back').click();
        for (let ply = 0; ply < 9; ply++) {
          const rows = [...document.querySelectorAll('#page button.r')].slice(0, 5);
          if (!rows.length) break;
          rows[Math.floor(Math.random() * rows.length)].click();
          const page = $('#page');
          if (/undefined|NaN|null/.test(page.textContent)) bad.push(`text ${location.hash}`);
          if (!page.querySelector('h1').textContent) bad.push(`no name ${location.hash}`);
          if (document.documentElement.scrollWidth > innerWidth)
            bad.push(`too wide ${location.hash}`);
          await new Promise((r) => setTimeout(r, 5));
        }
      }
      return bad.slice(0, 5);
    });
    expect(`${name}: 40 random games show nothing broken`, !bad.length, bad.join(', '));
  };

  const jobs = {
    'computer-1': home('computer-1', 1440, 900, 1),
    'computer-2': home('computer-2', 1440, 900, 2),
    'held in place': held,
    'last stop': lastStop,
    'find without typing': browse,
    opening,
    'out of book': outOfBook,
    board,
    practice,
    'ways on': waysOn,
    phone,
    'wander-computer': wander('wander-computer', 1366, 768),
    'wander-phone': wander('wander-phone', 360, 640),
  };
  await Promise.all(
    Object.entries(jobs).map(([name, job]) =>
      job().catch((e) => failures.push(`${name}: stopped early: ${e.message.split('\n')[0]}`))
    )
  );
  await browser.close();
  server.close();
  console.log(
    `${passed} passed, ${failures.length} failed. Pictures are in ${path.relative(process.cwd(), SHOTS)}`
  );
  failures.forEach((f) => console.log(`  FAILED ${f}`));
  process.exitCode = failures.length ? 1 : 0;
}
