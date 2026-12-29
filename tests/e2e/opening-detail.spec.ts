import { expect, test } from '@playwright/test';
import { mockApiRoutes, testOpenings } from './utils/mockApi';

/** What an opening's page says about it, and its plans drawn on the board. The
 *  rest of the page, and practice, is in home-board.spec. */
const OPENING = `/opening/${encodeURIComponent(testOpenings[0].fen)}`;

test.beforeEach(async ({ page }) => {
  await mockApiRoutes(page);
});

test.describe('on a computer', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('its plans, videos and studies are a tab away', async ({ page }) => {
    await page.goto(OPENING);
    await page.getByRole('tab', { name: /plans/i }).click();
    await expect(page.getByText(/^Seize central space/)).toBeVisible();
    await page.getByRole('tab', { name: 'Videos' }).click();
    await expect(page.getByRole('heading', { name: 'Sicilian Defense Basics' })).toBeVisible();
    await page.getByRole('tab', { name: 'Studies' }).click();
    await expect(page.getByText('Sicilian Defense Essentials')).toBeVisible();
  });

  test('a move in a plan draws on the board, which stays where it is', async ({ page }) => {
    await page.goto(OPENING);
    await page.getByRole('tab', { name: /plans/i }).click();
    const board = page.getByTestId('explorer-board').first();
    const move = page.getByRole('button', { name: 'd4', exact: true }).first();
    await expect(move).toBeVisible();
    const before = await board.boundingBox();
    await move.click();
    await expect(move).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('White pawn from d2 to d4').first()).toBeVisible();
    expect(await board.boundingBox()).toEqual(before);
  });
});

// A tap focuses the button before it clicks, and anything that moves the layout in
// between lands the click on the paragraph instead, so the reference never pins.
test.describe('on a phone', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('a tap in the last plan draws it on a board in view, and moves nothing', async ({
    page,
  }) => {
    await page.goto(OPENING);
    await expect(page.getByText(/Tap an underlined move or square\./)).toBeAttached();
    const reference = page.getByRole('button', { name: '...d5', exact: true });
    // Mid-screen, clear of the sticky board and the fixed bottom navigation.
    await reference.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    const before = (await reference.boundingBox())!.y;
    await reference.tap();

    await expect(reference).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText(/^Black pawn from d6 to d5/)).toBeInViewport();
    await expect(page.getByTestId('explorer-board').nth(1)).toBeInViewport({ ratio: 1 });
    expect(Math.abs((await reference.boundingBox())!.y - before)).toBeLessThanOrEqual(2);
  });
});
