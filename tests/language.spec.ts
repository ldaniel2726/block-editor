import { test, expect } from '@playwright/test';

test('English UI keeps saved content when switching back to Hungarian', async ({ page }) => {
  await page.goto('./?lang=en');
  await expect(page.getByRole('searchbox', { name: 'Search blocks' })).toBeVisible();
  await page.getByText('Insert template', { exact: true }).click();
  await page.getByRole('button', { name: 'Portfolio', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Saved' })).toBeVisible();
  await page.getByTitle('Magyar').click();
  await expect(page.getByRole('searchbox', { name: 'Blokk keresése' })).toBeVisible();
  await expect(page.locator('main').getByText('Selected work')).toBeVisible();
});

test('language switch waits for pending changes', async ({ page }) => {
  await page.goto('./');
  await page.locator('#autosave-switch').click();
  await page.getByRole('button', { name: 'Spacer', exact: true }).click();
  await expect(page.getByTitle('English')).toBeDisabled();
});
