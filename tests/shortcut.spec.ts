import { test, expect } from '@playwright/test';

test('keyboard history respects form focus', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Spacer', exact: true }).click();
  const spacer = page.locator('main [data-block-type=spacer]').first();
  await page.keyboard.press('Control+z');
  await expect(spacer).toHaveCount(0);
  await page.keyboard.press('Control+Shift+z');
  await expect(spacer).toBeVisible();
  await page.getByRole('searchbox').focus();
  await page.keyboard.press('Control+z');
  await expect(spacer).toBeVisible();
});
