import { test, expect } from '@playwright/test';

test('phone panels leave space for the canvas', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Blokkok', exact: true }).click();
  await page.getByRole('button', { name: 'Spacer', exact: true }).click();
  await expect(page.locator('main [data-block-type=spacer]').first()).toBeVisible();
  await page.getByText('Beállítások', { exact: true }).click();
  await expect(page.locator('aside input:visible').first()).toBeVisible();
  await page.getByText('Vászon', { exact: true }).click();
  await page.getByTitle('Switch to Preview Mode').click();
  await expect(page.getByText('Blokkok', { exact: true })).toBeHidden();
  await page.getByTitle('Switch to Editing Mode').click();
  await expect(page.getByText('Vászon', { exact: true })).toBeVisible();
});
