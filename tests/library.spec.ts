import { test, expect } from '@playwright/test';

test('named copies survive edits to the live draft', async ({ page }) => {
  await page.goto('./');
  const spacer = page.getByRole('button', { name: 'Spacer', exact: true });
  await spacer.click();
  await page.locator('summary').filter({ hasText: 'Fájl' }).click();
  await page.getByLabel('Másolat neve').fill('Landing');
  await page.getByText('Mentés másként').click();
  await expect(page.getByText('Landing', { exact: true })).toBeVisible();
  await page.locator('summary').filter({ hasText: 'Fájl' }).click();
  await spacer.click();
  const rendered = page.locator('[data-block-type=spacer] > [data-block-type=spacer]');
  await expect(rendered).toHaveCount(2);
  await page.reload();
  await expect(rendered).toHaveCount(2);
  await page.getByText('Fájl', { exact: true }).click();
  const confirmed = page.waitForEvent('dialog').then(dialog => dialog.accept());
  await page.getByText('Landing', { exact: true }).click();
  await confirmed;
  await expect(rendered).toHaveCount(1);
});
