import { test, expect } from '@playwright/test';

test('palette search ignores accents and clears on Escape', async ({ page }) => {
  await page.goto('./');
  const search = page.getByRole('searchbox');
  await search.fill('szoveg');
  await expect(page.getByRole('button', { name: 'Szöveges Tartalom' })).toBeVisible();
  await search.fill('xyzxyz');
  await expect(page.getByText('Nincs találat.')).toBeVisible();
  await search.press('Escape');
  await expect(page.getByRole('button', { name: 'Spacer' })).toBeVisible();
});
