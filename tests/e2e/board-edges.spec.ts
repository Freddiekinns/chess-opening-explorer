import { expect, test, type Page } from '@playwright/test';
import { mockApiRoutes } from './utils/mockApi';

/**
 * Squares that aren't a whole number of screen pixels: the lines between them must still be
 * straight. Drawn as one gradient, they stepped by a pixel at every square (860 px board,
 * 107.5 px squares), which only the pixels show.
 */

/** Nothing on ranks 5 and 6 but the pieces, which the picture leaves out. */
const VIENNA = 'rnbqkb1r/pppp1ppp/5n2/4p3/4PP2/2N5/PPPP2PP/R1BQKBNR b KQkq - 0 3';

/** Where the colour changes along ranks 6 and 5, and down each file between them. */
async function edges(page: Page) {
  await page.goto(`/opening/${encodeURIComponent(VIENNA)}`);
  const board = page.getByTestId('explorer-board').first();
  // Longer than usual: these can be the first pages a cold dev server draws.
  await expect(board.locator('svg').first()).toBeVisible({ timeout: 20_000 });
  const shot = await board.screenshot({
    animations: 'disabled',
    style: '[data-testid="explorer-board"] :is(svg, span, button) { visibility: hidden }',
  });
  return page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, image.width, image.height).data;
    const red = (x: number, y: number) => pixels[(Math.round(y) * image.width + Math.round(x)) * 4];
    const changes = (from: number, to: number, at: (n: number) => number) => {
      const found: number[] = [];
      for (let n = Math.round(from) + 1; n < to; n++) {
        if (Math.abs(at(n) - at(n - 1)) > 6) found.push(n);
      }
      return found;
    };
    const square = image.width / 8;
    // Clear of the screenshot's own edge, which a part pixel can blend.
    const along = (row: number) =>
      changes(square / 2, square * 7.5, (x) => red(x, square * (row + 0.5)));
    return {
      rank6: along(2),
      rank5: along(3),
      files: Array.from({ length: 8 }, (_, file) =>
        changes(square * 2.5, square * 3.5, (y) => red(square * (file + 0.5), y))
      ),
    };
  }, shot.toString('base64'));
}

test.beforeEach(async ({ page }) => {
  await mockApiRoutes(page);
});

// No 2.625, an Android phone's: Playwright stretches the page for a part scale, where a real
// screen lays it out in its own pixels. Chromium with --force-device-scale-factor draws it sharp.
for (const { name, ...use } of [
  { name: 'a big screen', viewport: { width: 2560, height: 1271 }, deviceScaleFactor: 1 },
  { name: 'a laptop', viewport: { width: 1366, height: 650 }, deviceScaleFactor: 1 },
  { name: 'Windows at 125%', viewport: { width: 1536, height: 730 }, deviceScaleFactor: 1.25 },
  { name: 'a phone', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 },
]) {
  test.describe(name, () => {
    test.use(use);

    test('the lines between squares are straight and sharp', async ({ page }) => {
      const { rank6, rank5, files } = await edges(page);
      expect(rank6).toHaveLength(7);
      expect(rank5).toEqual(rank6);
      expect(files[0]).toHaveLength(1);
      for (const file of files) expect(file).toEqual(files[0]);
    });
  });
}

test.describe('at 100%', () => {
  test.use({ viewport: { width: 2560, height: 1271 } });

  test('every square is a whole number of pixels, so its piece is drawn alike', async ({
    page,
  }) => {
    await page.goto('/');
    const main = page.getByTestId('explorer-board').first();
    const small = page.locator('a > div[aria-hidden="true"]').first();
    for (const board of [main, small]) {
      const { width } = (await board.boundingBox())!;
      expect(width % 8).toBe(0);
    }
  });
});
