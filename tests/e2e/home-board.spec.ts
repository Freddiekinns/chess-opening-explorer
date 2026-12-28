import { expect, test, type Page } from '@playwright/test';
import { mockApiRoutes } from './utils/mockApi';

/**
 * The board home page (`homeSwitch.ts`): what only a real browser shows, which
 * is layout, scrolling, history and touch. The logic is in BoardHomePage.test.
 */
const HOME = '/?lab=home';
const board = (page: Page) => page.getByTestId('explorer-board');
const opening = (page: Page, name: string) =>
  page.getByTestId('opening-panel').getByRole('heading', { level: 2, name });
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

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
    await expect(bar.getByRole('navigation').getByRole('link')).toHaveText(['Discover', 'Analyse']);
    await page.getByRole('button', { name: 'Save to repertoire' }).click();
    await bar.getByPlaceholder('Search openings...').click();
    await expect(bar.getByRole('heading', { name: 'Your repertoire' })).toBeVisible();
    await expect(bar.getByText('French Defense').first()).toBeVisible();
  });

  test('a shared link opens what was on screen', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(`${HOME}#e4-e6-d4-black`);
    await page.getByRole('tab', { name: 'Plans' }).click();
    await page.getByRole('button', { name: 'Share this position' }).click();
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
    await page.getByPlaceholder('Search by name').fill('french');
    await page.getByPlaceholder('Search by name').press('Enter');
    await expect(page).toHaveURL(/#e4-e6-d4-d5-black$/);
  });

  test('one search box at a time: the bar takes over once the page has scrolled', async ({
    page,
  }) => {
    await page.goto(HOME);
    const bar = page.getByRole('banner').getByPlaceholder('Search openings...');
    await expect(page.getByPlaceholder('Search by name')).toBeVisible();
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

  test('the navigation stays, with every way on and the tabs clear of it', async ({ page }) => {
    await page.goto(HOME);
    const nav = page.getByRole('navigation').filter({ hasText: 'Repertoire' }).last();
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
    const tabs = (await page.getByRole('tablist').boundingBox())!;
    await clear(tabs.y + tabs.height - 1);
    await nav.getByRole('link', { name: 'Analyse' }).tap();
    await expect(page).toHaveURL(/\/analyse$/);
  });

  test('how the position scores shows on arrival, above the tabs', async ({ page }) => {
    await page.goto(`${HOME}#e4-e5-Nf3-Nc6-Bc4-white`);
    const panel = page.getByTestId('opening-panel');
    const nav = page.getByRole('navigation').filter({ hasText: 'Repertoire' }).last();
    const white = panel.getByText(/^White \d+%$/);
    await expect(white).toHaveCount(1);
    for (const [width, height] of [
      [375, 667],
      [390, 664],
      [360, 640],
    ]) {
      await page.setViewportSize({ width, height });
      const top = async (it: typeof white) => (await it.boundingBox())!.y;
      expect(await top(white)).toBeLessThan(await top(page.getByRole('tablist')));
      // And the moves still start on the first screen.
      expect(await top(panel.getByRole('button', { name: /^3\.\.\./ }).first())).toBeLessThan(
        (await top(nav)) - 20
      );
    }
  });

  test('the board opens from its button, ready to play on, and Discover is home', async ({
    page,
  }) => {
    await page.goto(HOME);
    await expect(board(page)).toHaveCount(0);
    await page.getByRole('link', { name: /^Find an opening by its moves/ }).tap();
    await expect(board(page)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: /^1\.d4/ })).toBeInViewport();
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.getByRole('button', { name: /^Play e4,/ }).tap();
    await expect(opening(page, "King's Pawn Game")).toBeInViewport();
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Find an opening by its moves'
    );
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pick an opening to explore');
  });

  test('search opens over the page, once', async ({ page }) => {
    await page.goto(HOME);
    await expect(page.getByRole('banner').getByRole('button')).toHaveCount(0);
    const field = page.getByPlaceholder('Search by name');
    expect((await field.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await field.tap();
    await expect(page.getByRole('dialog', { name: 'Search openings' })).toBeVisible();
  });

  test('Back after a search is home, not the search again', async ({ page }) => {
    await page.goto(HOME);
    await page.getByPlaceholder('Search by name').tap();
    const search = page.getByRole('dialog', { name: 'Search openings' });
    await search.getByRole('textbox').fill('french');
    await search
      .getByRole('button', { name: /French Defense/ })
      .first()
      .tap();
    await expect(page).toHaveURL(/#e4-e6-d4-d5-black$/);
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pick an opening to explore');
    await expect(search).toBeHidden();
    // Nor does passing through with the keyboard open it; Enter does.
    await page.getByPlaceholder('Search by name').focus();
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
    await page.getByRole('navigation').last().getByRole('link', { name: 'Discover' }).tap();
    await expect(search).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pick an opening to explore');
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
    const nav = page.getByRole('navigation').filter({ hasText: 'Repertoire' }).last();
    expect(browse.y + browse.height).toBeLessThanOrEqual((await nav.boundingBox())!.y);
  });

  test("Share opens the phone's share sheet with the opening and its link", async ({ page }) => {
    await page.addInitScript(() => {
      navigator.share = async (data) => {
        document.title = JSON.stringify(data);
      };
    });
    await page.goto(`${HOME}#e4-e6-black`);
    await page.getByRole('button', { name: 'Share this position' }).tap();
    await expect(page).toHaveTitle(/French Defense.*#e4-e6-black"/);
  });

  test('the filters are near, with a way straight there', async ({ page }) => {
    await page.goto(HOME);
    const filters = page.getByRole('button', { name: 'Filters' });
    expect((await filters.boundingBox())!.y).toBeLessThan(2 * 667);
    await page.getByRole('button', { name: /^Browse all openings/ }).tap();
    await expect(filters).toBeInViewport();
  });

  test('the board stays in view while the moves scroll under it', async ({ page }) => {
    await page.goto(`${HOME}#e4-c5-black`);
    await expect(page.getByRole('button', { name: /^2\.Nf3/ })).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(board(page)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'Practice' })).toBeInViewport();
  });
});

test.describe('tablet', () => {
  test.use({ viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true });

  test('one kind of pick at a time, the others still in the page', async ({ page }) => {
    await page.goto(HOME);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await expect(page.getByRole('link', { name: /Italian Game/ })).toBeVisible();
    await page.getByRole('button', { name: 'Gambits' }).tap();
    await expect(page.getByRole('link', { name: /King's Gambit/ })).toBeVisible();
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
