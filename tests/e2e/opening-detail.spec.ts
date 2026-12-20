import { expect, test } from '@playwright/test';
import { mockApiRoutes, testOpenings } from './utils/mockApi';

test.describe('opening detail', () => {
  test.beforeEach(async ({ page }) => {
    await mockApiRoutes(page);
  });

  test('renders sections, tree navigator, and practice mode', async ({ page }) => {
    const encodedFen = encodeURIComponent(testOpenings[0].fen);
    await page.goto(`/opening/${encodedFen}`);

    await expect(
      page.getByRole('heading', { level: 1, name: testOpenings[0].name, exact: true })
    ).toBeVisible();

    // Full-width sections
    await expect(page.getByRole('heading', { name: 'Common plans' })).toBeVisible();
    await expect(page.getByText('control the center and develop quickly')).toBeVisible();

    await expect(page.getByRole('heading', { name: 'Learning resources' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sicilian Defense Basics' })).toBeVisible();
    await expect(page.getByText('Sicilian Defense Essentials')).toBeVisible();

    // Tree navigator shows sibling lines
    // The alternatives start closed behind a labelled button, and open on click
    const alternatives = page.getByRole('button', {
      name: /^Instead of 2\.\.\.d6 · \d+ other moves?$/,
    });
    await expect(alternatives).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByText('Sicilian Defense: Alapin').first()).toBeHidden();
    await alternatives.click();
    await expect(alternatives).toHaveCount(0);
    await expect(page.getByText('Sicilian Defense: Alapin').first()).toBeVisible();

    // Practice opens the play-through and closes back to the page
    await page.getByRole('button', { name: 'Practice' }).click();
    await expect(page.getByRole('region', { name: /^Practise / })).toBeVisible();
    await page.getByRole('button', { name: 'Close practice' }).click();
    await expect(page.getByRole('button', { name: 'Practice' })).toBeVisible();
  });

  test('desktop shows a diagram of the position beside Common plans', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/opening/${encodeURIComponent(testOpenings[0].fen)}`);

    const diagram = page.getByRole('figure', { name: 'Position after 2...d6' });
    await expect(diagram).toBeVisible();

    const plan = page.getByText('control the center and develop quickly');
    const diagramBox = await diagram.boundingBox();
    const planBox = await plan.boundingBox();
    expect(diagramBox && planBox && diagramBox.x + diagramBox.width <= planBox.x).toBe(true);
  });

  test('clicking a move in a plan draws it and says it under the diagram', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/opening/${encodeURIComponent(testOpenings[0].fen)}`);

    const diagram = page.getByRole('figure', { name: 'Position after 2...d6' });
    await expect(diagram).toContainText('Position after 2...d6');
    await expect(
      page.getByText('Select an underlined move or square to see it on the board')
    ).toBeVisible();

    await page.getByRole('button', { name: 'd4', exact: true }).click();
    await expect(diagram).toContainText('White pawn from d2 to d4');
  });

  test('picking references on desktop never changes the diagram height', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/opening/${encodeURIComponent(testOpenings[0].fen)}`);

    const diagram = page.getByRole('figure', { name: 'Position after 2...d6' });
    await expect(diagram).toContainText('Position after 2...d6');
    await expect(
      page.getByText('Select an underlined move or square to see it on the board')
    ).toBeVisible();
    const before = (await diagram.boundingBox())!.height;
    await page.getByRole('button', { name: 'd4', exact: true }).click();
    await expect(diagram).toContainText('White pawn from d2 to d4');
    expect((await diagram.boundingBox())!.height).toBeCloseTo(before, 1);
    await page.getByRole('button', { name: 'd4 square', exact: true }).hover();
    await expect(diagram).toContainText('The d4 square');
    expect((await diagram.boundingBox())!.height).toBeCloseTo(before, 1);
  });

  test('Clear unpins the reference on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/opening/${encodeURIComponent(testOpenings[0].fen)}`);

    await expect(page.getByRole('button', { name: 'Clear' })).toHaveCount(0);
    await page.getByRole('button', { name: 'd4', exact: true }).click();
    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(page.getByRole('button', { name: 'd4', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    await expect(page.getByRole('button', { name: 'Clear' })).toHaveCount(0);
  });

  test('mobile shows one board above the plans, inviting a tap', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/opening/${encodeURIComponent(testOpenings[0].fen)}`);

    await expect(page.getByText('control the center and develop quickly')).toBeVisible();
    await expect(page.getByRole('figure')).toHaveCount(1);
    await expect(page.getByRole('figure')).toContainText(
      'Tap an underlined move or square to see it here.'
    );
  });
});

// On a phone the diagram sits above the plans. A tap focuses the button before
// it clicks, and anything that moves the layout in between lands the click on
// the paragraph instead, so the reference never pins.
test.describe('opening detail on a touch screen', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('tapping a reference in the last plan group pins it and shows its board', async ({
    page,
  }) => {
    await mockApiRoutes(page);
    await page.goto(`/opening/${encodeURIComponent(testOpenings[0].fen)}`);

    const reference = page.getByRole('button', { name: 'd4 square', exact: true });
    await reference.scrollIntoViewIfNeeded();
    await reference.tap();

    await expect(reference).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('d4 square: The d4 square', { exact: true })).toBeInViewport();
  });

  test('pinning a reference below an open board keeps the tapped button in place', async ({
    page,
  }) => {
    await mockApiRoutes(page);
    await page.goto(`/opening/${encodeURIComponent(testOpenings[0].fen)}`);

    await page.getByRole('button', { name: 'd4', exact: true }).tap();
    await expect(page.getByRole('figure')).toBeVisible();

    const reference = page.getByRole('button', { name: 'd4 square', exact: true });
    // Mid-screen, clear of the sticky board and the fixed bottom navigation:
    // scrollIntoViewIfNeeded can leave it under the nav bar, and the tap's own
    // scroll to reach it then reads as the layout moving.
    await reference.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    const before = (await reference.boundingBox())!.y;
    await reference.tap();

    await expect(reference).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('figure')).toHaveCount(1);
    const after = (await reference.boundingBox())!.y;
    expect(Math.abs(after - before)).toBeLessThanOrEqual(2);
  });
});
