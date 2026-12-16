import { test, expect } from '@playwright/test';

test('inserting a template is one undoable edit', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Spacer', exact: true }).click();
  await page.getByText('Sablon hozzáadása').click();
  await page.getByRole('button', { name: 'Esemény' }).click();
  await expect(page.locator('main').getByText('Budapest Design Meetup')).toBeVisible();
  await page.getByTitle('Visszavonás').click();
  await expect(page.locator('main [data-block-type=hero]')).toHaveCount(0);
  await expect(page.locator('main [data-block-type=spacer]').first()).toBeVisible();
});
