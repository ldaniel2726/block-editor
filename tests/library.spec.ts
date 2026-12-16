import { test, expect } from '@playwright/test';

test('named copies survive edits to the live draft', async ({ page }) => {
  await page.goto('./');
  const spacer = page.getByRole('button', { name: 'Spacer', exact: true });
  await spacer.click();
  await page.locator('summary').filter({ hasText: 'Fájl' }).click();
  await page.getByLabel('Másolat neve').fill('Landing');
  await page.getByText('Mentés másként').click();
  await expect(page.getByText('Landing', { exact: true })).toBeVisible();
  await spacer.click();
  await page.reload();
  await page.getByText('Fájl', { exact: true }).click();
  page.once('dialog', dialog => dialog.accept());
  await page.getByText('Landing', { exact: true }).click();
  await expect(page.locator('[data-block-type=spacer] > [data-block-type=spacer]')).toHaveCount(1);
});
