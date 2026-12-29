import { expect, test, type Page } from '@playwright/test';
import { mockApiRoutes } from './utils/mockApi';

/**
 * The home page and every opening's, as one board: what only a real browser shows, which
 * is layout, scrolling, history and touch. The logic is in BoardHomePage.test.
 */
const HOME = '/';
/** The one to play on. A phone has another further down, for its plans. */
const board = (page: Page) => page.getByTestId('explorer-board').first();
const opening = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name, exact: true });
/** Vienna Gambit: a name in two halves, plans, videos and plenty of replies. */
const VIENNA = 'rnbqkb1r/pppp1ppp/5n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR b KQkq - 0 3';
const at = (fen: string, hash = '') => `/opening/${encodeURIComponent(fen)}${hash}`;
const navigation = (page: Page) =>
  page.getByRole('navigation').filter({ hasText: 'Analyse' }).last();
const share = async (page: Page) => {
  await page.getByRole('button', { name: 'Share and position tools' }).click();
  await page.getByRole('button', { name: 'Share this position' }).click();
};
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Owner, 2026-12-29: with something saved, everything on that tab sat higher. */
const staysPut = async (page: Page, sizes: { width: number; height: number }[]) => {
  await page.addInitScript(() => {
    const saved = ['Caro-Kann Defense', 'French Defense', 'Slav Defense', 'Dutch'].map(
      (name, n) => ({
        fen: `rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 ${n + 2}`,
        name,
        eco: 'C00',
        moves: '1. e4 e6',
        savedAt: n,
      })
    );
    localStorage.setItem('chess-repertoire', JSON.stringify(saved));
  });
  const tops = async (tab: string) => {
    const button = page.getByRole('button', { name: tab, exact: true });
    await button.click();
    const tile = page.getByRole('region', { name: tab, exact: true }).locator('a > div').first();
    const at = [button, tile, page.getByRole('button', { name: /^Browse all/ })];
    return Promise.all(at.map(async (it) => Math.round((await it.boundingBox())!.y)));
  };
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto(HOME);
    const kind = await tops('Classical');
    expect(await tops('Your repertoire'), `${size.width} wide`).toEqual(kind);
    expect(await tops('Gambits'), `${size.width} wide`).toEqual(kind);
  }
};

test.beforeEach(async ({ page }) => {
  await mockApiRoutes(page);
});

test.describe('desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('a piece dragged on the board opens what it reaches', async ({ page }) => {
    await page.goto(HOME);
    const box = (await board(page).boundingBox())!;
    const at = (file: number, rank: number) =>
      [
        box.x + ((file + 0.5) * box.width) / 8,
        box.y + ((8 - rank + 0.5) * box.height) / 8,
      ] as const;
    // The rules of chess load once the page is idle.
    await expect(async () => {
      await page.mouse.move(...at(4, 2));
      await page.mouse.down();
      await page.mouse.move(...at(4, 3), { steps: 3 });
      await page.mouse.move(...at(4, 4), { steps: 3 });
      await page.mouse.up();
      await expect(opening(page, "King's Pawn Game")).toBeVisible({ timeout: 1000 });
    }).toPass();
    await page.getByRole('button', { name: /^Play c5,/ }).click();
    await expect(opening(page, 'Sicilian Defense')).toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect(opening(page, "King's Pawn Game")).toBeVisible();
    // However far the line went, Back is where it began.
    await page.goBack();
    await expect(opening(page, 'Find an opening to explore')).toBeVisible();
  });

  test('practice takes the board over without moving it', async ({ page }) => {
    await page.goto(`${HOME}#e4-e5-Nf3-Nc6-Bc4-white`);
    await expect(opening(page, 'Italian Game')).toBeVisible();
    const before = (await board(page).boundingBox())!;
    await page.getByRole('button', { name: 'Practice' }).click();
    const practice = page.getByRole('region', { name: 'Practise Italian Game' });
    const after = (await practice.locator('[id*="board"]').first().boundingBox())!;
    expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(after.width - before.width)).toBeLessThanOrEqual(1);
    await page.goBack();
    await expect(opening(page, 'Italian Game')).toBeVisible();
  });

  test('saved openings are in the search box, not in the bar beside it', async ({ page }) => {
    await page.goto(`${HOME}#e4-e6-black`);
    await expect(opening(page, 'French Defense')).toBeVisible();
    const bar = page.getByRole('banner');
    await expect(bar.getByRole('navigation').getByRole('link')).toHaveText(['Explore', 'Analyse']);
    await page.getByRole('button', { name: 'Save to repertoire' }).click();
    await bar.getByPlaceholder('Find an opening').click();
    await expect(bar.getByRole('heading', { name: 'Your repertoire' })).toBeVisible();
    await expect(bar.getByText('French Defense').first()).toBeVisible();
  });

  test('nothing moves between your repertoire and the kinds of opening', async ({ page }) => {
    await staysPut(page, [
      { width: 1440, height: 900 },
      { width: 1024, height: 900 },
    ]);
  });

  test('saying an opening is saved leaves Practice clear', async ({ page }) => {
    await page.goto(at(VIENNA));
    const practise = page.getByRole('button', { name: 'Practice', exact: true });
    await expect(practise).toBeVisible();
    await page.getByRole('button', { name: 'Save to repertoire' }).click();
    const toast = (await page
      .getByRole('status')
      .filter({ hasText: /^Added/ })
      .boundingBox())!;
    const button = (await practise.boundingBox())!;
    expect(toast.x).toBeGreaterThan(button.x + button.width);
  });

  // At 2560 wide the board was 1120px and the column beside it 432px. Owner, 2026-12-29: 860px,
  // which is 856 in whole-pixel squares (board-edges.spec).
  test('a big screen leaves the column beside the board its room', async ({ page }) => {
    await page.setViewportSize({ width: 2560, height: 1300 });
    for (const url of [HOME, at(VIENNA)]) {
      await page.goto(url);
      const { x, width } = (await board(page).boundingBox())!;
      expect(width).toBe(856);
      // The page is centred, so it ends as far from the right as the board starts from the left.
      expect(2560 - 2 * x - width).toBeGreaterThan(650);
    }
  });

  test('a shared link opens what was on screen', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(`${HOME}#e4-e6-d4-black`);
    await page.getByRole('tab', { name: 'Plans' }).click();
    await share(page);
    await expect(page.getByText('Link copied')).toBeVisible();
    const link = await page.evaluate(() => navigator.clipboard.readText());

    const friend = await context.newPage();
    await mockApiRoutes(friend);
    await friend.goto(link);
    await expect(opening(friend, 'French Defense: Normal Variation')).toBeVisible();
    await expect(friend.getByRole('tab', { name: 'Plans' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    await expect(friend.locator('[aria-current=step]')).toHaveText('2. d4');
  });

  test('search opens an opening on the board', async ({ page }) => {
    await page.goto(HOME);
    await page.getByPlaceholder('Search by name or moves').fill('french');
    await page.getByPlaceholder('Search by name or moves').press('Enter');
    await expect(page).toHaveURL(/\/opening\/rnbqkbnr%2Fpppp?/);
  });

  test('one search box at a time: the bar takes over once the page has scrolled', async ({
    page,
  }) => {
    await page.goto(HOME);
    const bar = page.getByRole('banner').getByPlaceholder('Find an opening');
    await expect(page.getByPlaceholder('Search by name or moves')).toBeVisible();
    await expect(bar).toBeHidden();
    await page.getByRole('button', { name: /^Browse all openings/ }).click();
    await expect(bar).toBeVisible();
    await page.goto(`${HOME}#e4-e6-black`);
    await expect(opening(page, 'French Defense')).toBeVisible();
    await expect(bar).toBeVisible();
  });

  for (const size of [
    { width: 1024, height: 768 },
    { width: 1280, height: 633 },
    { width: 1366, height: 768 },
    { width: 1920, height: 950 },
  ]) {
    test(`the first screen holds every way on at ${size.width}×${size.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.goto(HOME);
      const browse = page.getByRole('button', { name: /^Browse all openings/ });
      await expect(browse).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: 'Turn the board round' })).toBeInViewport({
        ratio: 1,
      });
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });
  }
});

test.describe('phone', () => {
  test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

  test('a pick opens at the top, and Back returns to where it was', async ({ page }) => {
    await page.goto(HOME);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    const pick = page.getByRole('link', { name: /Queen's Gambit Declined/ });
    await expect(page.getByRole('button', { name: 'Filters' })).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 90));
    const from = await page.evaluate(() => window.scrollY);
    expect(from).toBeGreaterThan(50);
    await pick.tap();
    await expect(opening(page, "Queen's Gambit Declined")).toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.goBack();
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - from))
      .toBeLessThan(3);
    await expect(pick).toBeVisible();
  });

  test('the navigation stays, with every way on clear of it', async ({ page }) => {
    await page.goto(HOME);
    const nav = page.getByRole('navigation').filter({ hasText: 'Analyse' }).last();
    const clear = async (y: number) => expect(y).toBeLessThan((await nav.boundingBox())!.y);
    await expect(nav).toBeInViewport({ ratio: 1 });
    const browse = page.getByRole('button', { name: /^Browse all openings/ });
    for (const [width, height] of [
      [375, 667],
      [390, 664],
      [360, 640],
    ]) {
      await page.setViewportSize({ width, height });
      const box = (await browse.boundingBox())!;
      await clear(box.y + box.height - 1);
    }
    await page.goto(`${HOME}#e4-e6-black`);
    await expect(opening(page, 'French Defense')).toBeVisible();
    await expect(nav).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('tablist')).toHaveCount(0);
    await nav.getByRole('link', { name: 'Analyse' }).tap();
    await expect(page).toHaveURL(/\/analyse$/);
  });

  test('an opening arrives with its name, board, overview, results and next moves', async ({
    page,
  }) => {
    await page.goto(at(VIENNA));
    await expect(opening(page, 'Vienna Game: Vienna Gambit')).toBeVisible();
    for (const [width, height] of [
      [375, 667],
      [390, 664],
      [360, 640],
    ]) {
      await page.setViewportSize({ width, height });
      const edge = (await navigation(page).boundingBox())!.y;
      const bottom = async (it: ReturnType<Page['locator']>) => {
        const box = (await it.boundingBox())!;
        return box.y + box.height;
      };
      await expect(board(page)).toBeInViewport({ ratio: 1 });
      expect(await bottom(page.getByRole('button', { name: /Read more/ }))).toBeLessThan(edge);
      expect(await bottom(page.getByText(/^White \d+%$/))).toBeLessThan(edge);
      const next = page.getByRole('heading', { level: 2, name: 'Black to move' });
      expect((await next.boundingBox())!.y).toBeLessThan(edge);
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    }
  });

  test('stepping through a line never moves the board or the page', async ({ page }) => {
    // Eleven moves a side, past the end of the names, with names long and short.
    const line =
      'e4-c5-Nf3-d6-d4-cxd4-Nxd4-Nf6-Nc3-a6-Bg5-e6-f4-Be7-Qf3-Qc7-OOO-Nbd7-g4-b5-Bxf6-Nxf6';
    await page.goto(`${HOME}#${line}-white`);
    const current = page.locator('[aria-current=step]');
    await expect(current).toHaveText('Nxf6');
    const before = (await board(page).boundingBox())!;
    for (let i = 0; i < 12; i++) {
      await page.getByRole('button', { name: 'Previous move' }).tap();
      await expect(current).toBeInViewport({ ratio: 1 });
      expect(await board(page).boundingBox()).toEqual(before);
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });

  // Owner, 2026-12-29.
  test('Start again clears the board, from a row that fits, and Back undoes it', async ({
    page,
  }) => {
    for (const width of [360, 375, 390, 414]) {
      await page.setViewportSize({ width, height: 700 });
      await page.goto(at(VIENNA));
      const again = page.getByRole('button', { name: 'Start again' });
      const from = (await again.boundingBox())!;
      const arrows = (await page.getByRole('button', { name: 'Show arrows' }).boundingBox())!;
      expect(from.x + from.width).toBeLessThan(arrows.x);
      expect(Math.abs(from.y + from.height / 2 - (arrows.y + arrows.height / 2))).toBeLessThan(2);
      expect(await overflow(page)).toBeLessThanOrEqual(0);
      await again.tap();
      await expect(opening(page, 'Play moves on the board')).toBeVisible();
      await expect(board(page)).toBeInViewport({ ratio: 1 });
      await expect(again).toHaveCount(0);
      await page.goBack();
      await expect(opening(page, 'Vienna Game: Vienna Gambit')).toBeVisible();
    }
  });

  test('practice opens where the board is, and closes on the opening', async ({ page }) => {
    await page.goto(at(VIENNA));
    await expect(opening(page, 'Vienna Game: Vienna Gambit')).toBeVisible();
    const before = (await board(page).boundingBox())!;
    await page.getByRole('button', { name: 'Practice' }).tap();
    const practice = page.getByRole('region', { name: /^Practise / });
    const after = (await practice.locator('[id*="board"]').first().boundingBox())!;
    for (const side of ['x', 'y', 'width'] as const) {
      expect(Math.abs(after[side] - before[side])).toBeLessThanOrEqual(1);
    }
    await page.goBack();
    await expect(page.getByRole('button', { name: 'Practice' })).toBeVisible();
  });

  test('a line tapped out on the board is one step back', async ({ page }) => {
    await page.goto(HOME);
    await page.getByRole('link', { name: /^Play moves on the board/ }).tap();
    await expect(opening(page, 'Play moves on the board')).toBeVisible();
    const box = (await board(page).boundingBox())!;
    const tap = (file: number, rank: number) =>
      page.touchscreen.tap(
        box.x + ((file + 0.5) * box.width) / 8,
        box.y + ((8 - rank + 0.5) * box.height) / 8
      );
    // 1.d4 d5, on squares where the arrows' tags come back under the finger.
    await tap(3, 2);
    await tap(3, 4);
    await expect(page.locator('[aria-current=step]')).toHaveText('1. d4');
    await tap(3, 7);
    await tap(3, 5);
    await expect(page.locator('[aria-current=step]')).toHaveText('d5');
    await page.goBack();
    await expect(opening(page, 'Play moves on the board')).toBeVisible();
  });

  test('its sections are a tap away once the board has gone', async ({ page }) => {
    await page.goto(at(VIENNA));
    await expect(opening(page, 'Vienna Game: Vienna Gambit')).toBeVisible();
    const bar = page.getByRole('navigation', { name: 'On this page' });
    await expect(bar).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, 700));
    await expect(bar).toBeVisible();
    await expect(page.getByRole('banner')).toBeHidden();
    await bar.getByRole('button', { name: 'Board' }).tap();
    await expect(board(page)).toBeInViewport({ ratio: 1 });
    await expect(bar).toBeHidden();
  });

  test('a link shared from a tab lands on that section', async ({ page }) => {
    await page.goto(at(VIENNA, '#plans'));
    const bar = page.getByRole('navigation', { name: 'On this page' });
    const heading = page.getByRole('heading', { level: 2, name: 'Common plans' });
    await expect(async () => {
      const top = (await heading.boundingBox())!.y;
      const under = (await bar.boundingBox())!;
      expect(top).toBeGreaterThanOrEqual(under.y + under.height);
      expect(top).toBeLessThan(under.y + under.height + 60);
      await expect(bar.locator('[aria-current]')).toHaveText('Plans', { timeout: 200 });
    }).toPass({ timeout: 5000 });
  });

  test('says what a kind of opening is about, with every way on in view', async ({ page }) => {
    await page.goto(HOME);
    await page.getByRole('button', { name: 'Gambits' }).tap();
    await expect(page.getByText(/^Give up a pawn/)).toBeVisible();
    const browse = (await page.getByRole('button', { name: /^Browse all/ }).boundingBox())!;
    const nav = (await navigation(page).boundingBox())!;
    expect(browse.y + browse.height).toBeLessThanOrEqual(nav.y);
  });

  test('the kind on show is in view after a save puts another before it', async ({ page }) => {
    await page.goto(HOME);
    await page.getByRole('button', { name: 'Gambits' }).tap();
    await page.getByRole('link', { name: /Stafford Gambit/ }).tap();
    await expect(opening(page, "Petrov's Defense: Stafford Gambit")).toBeVisible();
    await page.getByRole('button', { name: 'Save to repertoire' }).tap();
    await page.getByRole('link', { name: 'Explore' }).last().tap();
    await expect(page.getByRole('button', { name: 'Your repertoire' })).toBeAttached();
    // Not 1: at the very end of its row it is an eighth of a pixel past the edge.
    await expect(page.getByRole('button', { name: 'Gambits' })).toBeInViewport({ ratio: 0.99 });
  });

  for (const width of [320, 360]) {
    test(`the controls keep to the page's margin at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      await page.goto(at(VIENNA));
      const practise = page.getByRole('button', { name: 'Practice', exact: true });
      await expect(practise).toBeVisible();
      const { x, width: wide } = (await practise.boundingBox())!;
      expect(x + wide).toBeLessThanOrEqual(width - 15);
    });
  }

  test('a phone on its side shows the whole board', async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto(at(VIENNA));
    await expect(board(page)).toBeInViewport({ ratio: 1 });
  });

  test('a move played from the list brings the board back into view', async ({ page }) => {
    await page.goto(at(VIENNA));
    await expect(opening(page, 'Vienna Game: Vienna Gambit')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 420));
    await page.locator('[data-section=moves] li a:visible').first().tap();
    await expect(board(page)).toBeInViewport({ ratio: 1 });
    await page.goBack();
    await expect(opening(page, 'Vienna Game: Vienna Gambit')).toBeVisible();
  });

  test('the board opens from its button, ready to play on, and Discover is home', async ({
    page,
  }) => {
    await page.goto(HOME);
    await expect(board(page)).toHaveCount(0);
    await page.getByRole('link', { name: /^Play moves on the board/ }).tap();
    await expect(board(page)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('link', { name: /^1\.d4/ })).toBeInViewport();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.getByRole('button', { name: /^Play e4,/ }).tap();
    await expect(opening(page, "King's Pawn Game")).toBeInViewport();
    await page.goBack();
    await expect(opening(page, 'Play moves on the board')).toBeVisible();
    await page.goBack();
    await expect(opening(page, 'Find an opening to explore')).toBeVisible();
  });

  test('search opens over the page, once', async ({ page }) => {
    await page.goto(HOME);
    await expect(page.getByRole('banner').getByRole('button')).toHaveCount(0);
    const field = page.getByPlaceholder('Search by name or moves');
    expect((await field.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await field.tap();
    await expect(page.getByRole('dialog', { name: 'Search openings' })).toBeVisible();
  });

  test('Back after a search is home, not the search again', async ({ page }) => {
    await page.goto(HOME);
    await page.getByPlaceholder('Search by name or moves').tap();
    const search = page.getByRole('dialog', { name: 'Search openings' });
    await search.getByRole('textbox').fill('french');
    await search
      .getByRole('button', { name: /French Defense/ })
      .first()
      .tap();
    await expect(page).toHaveURL(/\/opening\/rnbqkbnr%2Fpppp?/);
    await page.goBack();
    await expect(opening(page, 'Find an opening to explore')).toBeVisible();
    await expect(search).toBeHidden();
    // Nor does passing through with the keyboard open it; Enter does.
    await page.getByPlaceholder('Search by name or moves').focus();
    await expect(search).toBeHidden();
    await page.keyboard.press('Enter');
    await expect(search).toBeVisible();
  });

  test('Discover and Back both leave a search opened over an opening', async ({ page }) => {
    const search = page.getByRole('dialog', { name: 'Search openings' });
    const openSearch = () =>
      page.getByRole('banner').getByRole('button', { name: 'Search openings' }).tap();
    await page.goto(HOME);
    await page.getByRole('link', { name: /Italian Game/ }).tap();
    await openSearch();
    await expect(search).toBeVisible();
    await page.goBack();
    await expect(search).toBeHidden();
    await page.goForward();
    await openSearch();
    await expect(search).toBeVisible();
    await page.getByRole('navigation').last().getByRole('link', { name: 'Explore' }).tap();
    await expect(search).toBeHidden();
    await expect(opening(page, 'Find an opening to explore')).toBeVisible();
  });

  test('nothing moves between your repertoire and the kinds of opening', async ({ page }) => {
    await staysPut(page, [
      { width: 390, height: 844 },
      { width: 375, height: 667 },
      { width: 360, height: 640 },
    ]);
    // Owner, 2026-12-29: with the last three here, the bar at the bottom needs no Repertoire.
    await page.getByRole('button', { name: 'Your repertoire', exact: true }).click();
    await expect(navigation(page).getByRole('link')).toHaveText(['Explore', 'Analyse']);
    await page.getByRole('link', { name: 'See all 4 saved' }).tap();
    await expect(page.getByRole('heading', { level: 1, name: 'Your repertoire' })).toBeVisible();
    await navigation(page).getByRole('link', { name: 'Explore' }).tap();
    await expect(page.getByRole('button', { name: 'Your repertoire' })).toBeVisible();
  });

  test('long saved names leave room for every way on', async ({ page }) => {
    await page.addInitScript(() => {
      const name = "Queen's Gambit Declined: Semi-Tarrasch Defense, Exchange Variation";
      const fen = 'rnbqkbnr/pppp1ppp/4p3/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0';
      const saved = [1, 2, 3, 4].map((n) => ({
        fen: `${fen} ${n}`,
        name,
        eco: 'D41',
        moves: '1. e4 e6',
        savedAt: n,
      }));
      localStorage.setItem('chess-repertoire', JSON.stringify(saved));
    });
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(HOME);
    const browse = (await page.getByRole('button', { name: /^Browse all/ }).boundingBox())!;
    const nav = page.getByRole('navigation').filter({ hasText: 'Analyse' }).last();
    expect(browse.y + browse.height).toBeLessThanOrEqual((await nav.boundingBox())!.y);
  });

  test("Share opens the phone's share sheet with the opening and its link", async ({ page }) => {
    await page.addInitScript(() => {
      navigator.share = async (data) => {
        document.title = JSON.stringify(data);
      };
    });
    await page.goto(`${HOME}#e4-e6-black`);
    await share(page);
    await expect(page).toHaveTitle(/French Defense.*\/opening\/[^#]*"/);
  });

  test('the filters are near, with a way straight there', async ({ page }) => {
    await page.goto(HOME);
    const filters = page.getByRole('button', { name: 'Filters' });
    expect((await filters.boundingBox())!.y).toBeLessThan(2 * 667);
    await page.getByRole('button', { name: /^Browse all openings/ }).tap();
    await expect(filters).toBeInViewport();
  });
});

test.describe('tablet', () => {
  test.use({ viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true });

  for (const width of [768, 820, 900, 1024]) {
    test(`the controls keep to the board's side at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1024 });
      await page.goto(at(VIENNA));
      const practise = page.getByRole('button', { name: 'Practice', exact: true });
      await expect(practise).toBeVisible();
      const button = (await practise.boundingBox())!;
      const squares = (await board(page).boundingBox())!;
      expect(button.x + button.width).toBeLessThanOrEqual(squares.x + squares.width + 1);
      const last = page.getByRole('tab', { name: 'Master games' });
      await expect(last).toBeInViewport({ ratio: 1 });
    });
  }

  test('one kind of pick at a time, the others still in the page', async ({ page }) => {
    await page.goto(HOME);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await expect(page.getByRole('link', { name: /Italian Game/ })).toBeVisible();
    await page.getByRole('button', { name: 'Gambits' }).tap();
    await expect(page.getByRole('link', { name: /Vienna Gambit/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Italian Game/ })).toBeHidden();
    expect(await page.locator('a[href^="/opening/"]').count()).toBeGreaterThanOrEqual(15);
  });

  test('a swipe that starts on a piece scrolls the home page', async ({ page }) => {
    await page.goto(HOME);
    await expect(page.getByRole('link', { name: 'Sicilian Defense' }).first()).toBeAttached();
    const box = (await board(page).boundingBox())!;
    const client = await page.context().newCDPSession(page);
    await client.send('Input.synthesizeScrollGesture', {
      x: box.x + (3.5 * box.width) / 8,
      y: box.y + (7.5 * box.height) / 8,
      yDistance: -200,
    });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  });
});
