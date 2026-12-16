import { test, expect } from '@playwright/test';

test('move blocks from the outline without drag and drop', async ({ page }) => {
  await page.goto('./');
  for (const name of ['Spacer', 'Divider']) await page.getByRole('button', { name, exact: true }).click();
  const outline = page.getByRole('navigation', { name: 'Oldalszerkezet' });
  await outline.getByTitle('Feljebb').last().click();
  await page.reload();
  await expect(outline.getByText('1. Divider')).toBeVisible();
});
