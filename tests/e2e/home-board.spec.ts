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
    await page.getByPlaceholder('Search openings...').first().fill('french');
    await page.getByPlaceholder('Search openings...').first().press('Enter');
    await expect(page).toHaveURL(/#e4-e6-d4-d5-black$/);
  });
});

test.describe('phone', () => {
  test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true });

  test('a pick opens at the top, and Back returns to where it was', async ({ page }) => {
    await page.goto(HOME);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.getByRole('button', { name: 'Solid' }).tap();
    const pick = page.getByRole('link', { name: /Slav Defense/ });
    await pick.scrollIntoViewIfNeeded();
    const from = await page.evaluate(() => window.scrollY);
    expect(from).toBeGreaterThan(50);
    await pick.tap();
    await expect(opening(page, 'Slav Defense')).toBeInViewport();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.goBack();
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - from))
      .toBeLessThan(3);
    await expect(pick).toBeVisible();
  });

  test('the navigation stays, with the picks and the tabs clear of it', async ({ page }) => {
    await page.goto(HOME);
    const nav = page.getByRole('navigation').filter({ hasText: 'Repertoire' }).last();
    const clear = async (y: number) => expect(y).toBeLessThan((await nav.boundingBox())!.y);
    await expect(nav).toBeInViewport({ ratio: 1 });
    await clear((await page.getByRole('button', { name: 'Classical' }).boundingBox())!.y);
    await page.goto(`${HOME}#e4-e6-black`);
    await expect(opening(page, 'French Defense')).toBeVisible();
    await expect(nav).toBeInViewport({ ratio: 1 });
    const tabs = (await page.getByRole('tablist').boundingBox())!;
    await clear(tabs.y + tabs.height - 1);
    await nav.getByRole('link', { name: 'Analyse' }).tap();
    await expect(page).toHaveURL(/\/analyse$/);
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

  test('the filters are near: one kind of pick at a time, and a way straight there', async ({
    page,
  }) => {
    await page.goto(HOME);
    const filters = page.getByRole('button', { name: 'Filters' });
    expect((await filters.boundingBox())!.y).toBeLessThan(2 * 667);
    await expect(page.getByRole('link', { name: /Italian Game/ })).toBeVisible();
    await page.getByRole('button', { name: 'Gambits' }).tap();
    await expect(page.getByRole('link', { name: /King's Gambit/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Italian Game/ })).toBeHidden();
    // Hidden, not gone: a crawler renders the phone page and follows these.
    expect(await page.locator('a[href^="/opening/"]').count()).toBeGreaterThanOrEqual(15);
    await page.getByRole('button', { name: 'Browse all' }).tap();
    await expect(filters).toBeInViewport();
  });

  test('a swipe that starts on a piece scrolls the home page', async ({ page }) => {
    await page.goto(HOME);
    const box = (await board(page).boundingBox())!;
    const client = await page.context().newCDPSession(page);
    await client.send('Input.synthesizeScrollGesture', {
      x: box.x + (3.5 * box.width) / 8,
      y: box.y + (7.5 * box.height) / 8,
      yDistance: -200,
    });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  });

  test('the board stays in view while the moves scroll under it', async ({ page }) => {
    await page.goto(`${HOME}#e4-c5-black`);
    await expect(page.getByRole('button', { name: /^2\.Nf3/ })).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect(board(page)).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole('button', { name: 'Practice' })).toBeInViewport();
  });
});
