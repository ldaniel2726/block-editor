import { test, expect } from '@playwright/test';

test('undo, redo and branching edits', async ({ page }) => {
  await page.goto('./');
  const spacer = page.getByRole('button', { name: 'Spacer', exact: true });
  const canvas = page.locator('main [data-block-type=spacer]');
  await spacer.click();
  await page.getByTitle('Visszavonás').click();
  await expect(canvas).toHaveCount(0);
  await page.getByTitle('Újra').click();
  await expect(canvas.first()).toBeVisible();
  await page.getByTitle('Visszavonás').click();
  await spacer.click();
  await expect(page.getByTitle('Újra')).toBeDisabled();
});
