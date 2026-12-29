import { expect, test } from '@playwright/test';
import { mockApiRoutes, testOpenings } from './utils/mockApi';

/**
 * Regression test for TASK007: a grid track of `1fr` is `minmax(auto, 1fr)`, so
 * one long line of moves could make an opening's page wider than the phone. Only
 * with all of the page drawn: its videos and studies are the widest text on it.
 */
test.use({ viewport: { width: 375, height: 812 } });

test('an opening’s page is no wider than the phone', async ({ page }) => {
  await mockApiRoutes(page);
  await page.goto(`/opening/${encodeURIComponent(testOpenings[0].fen)}`);
  await expect(page.getByRole('heading', { level: 1, name: /^Sicilian Defense/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sicilian Defense Basics' })).toBeVisible();
  await expect(page.getByText('Sicilian Defense Essentials')).toBeVisible();

  const spare = await page.evaluate(
    () => document.documentElement.clientWidth - document.documentElement.scrollWidth
  );
  expect(spare).toBeGreaterThanOrEqual(0);
});
