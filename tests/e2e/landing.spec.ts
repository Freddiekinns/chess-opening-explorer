import { expect, test } from '@playwright/test';
import { mockApiRoutes, testOpenings } from './utils/mockApi';

test.describe('landing page', () => {
  test.beforeEach(async ({ page }) => {
    await mockApiRoutes(page);
  });

  test('search navigates to opening details', async ({ page }) => {
    await page.goto('/');

    const searchInput = page.getByRole('main').getByPlaceholder('Search by name or moves');
    await searchInput.fill('Sicilian');

    const suggestion = page
      .locator('.search-suggestions')
      .getByRole('button', { name: /Sicilian Defense/ })
      .first();
    await expect(suggestion).toBeVisible();
    await suggestion.click();

    const encodedFen = encodeURIComponent(testOpenings[0].fen);
    await expect(page).toHaveURL(new RegExp(`/opening/${encodedFen}`));
    await expect(page.getByRole('heading', { level: 1, name: /^Sicilian Defense/ })).toBeVisible();
  });

  test('surprise me selects a random opening', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('main').getByPlaceholder('Search by name or moves').click();
    await page
      .getByRole('button', { name: /Surprise me/ })
      .first()
      .click();

    // mockApi's /random returns testOpenings[1]
    const encodedFen = encodeURIComponent(testOpenings[1].fen);
    await expect(page).toHaveURL(new RegExp(`/opening/${encodedFen}`));
  });
});
