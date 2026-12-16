import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('HTML export contains the page without editor scripts', async ({ page }) => {
  await page.goto('./');
  await page.getByText('Szöveges Tartalom', { exact: true }).click();
  await page.getByTitle('Switch to Preview Mode').click();
  await expect(page.locator('[data-canvas] > [data-block-type=text]')).toBeVisible();
  const file = page.waitForEvent('download');
  await page.getByTitle('HTML export').click();
  const html = await readFile(await (await file).path(), 'utf8');
  expect(html).toContain('This is a sample text block.');
  expect(html).toContain('<style>');
  expect(html).not.toMatch(/<script|Delete block|data-block-id/);
});
