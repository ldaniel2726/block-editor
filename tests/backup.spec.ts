import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('a backup includes pending edits without saving over storage', async ({ page }) => {
  await page.goto('./');
  await page.locator('#autosave-switch').click();
  await page.getByRole('button', { name: 'Spacer', exact: true }).click();
  const file = page.waitForEvent('download');
  await page.getByTitle('JSON letöltése').click();
  const draft = JSON.parse(await readFile(await (await file).path(), 'utf8'));
  expect(draft.version).toBe(0);
  expect(draft.state.blocks[0].type).toBe('spacer');
  expect(await page.evaluate(() => localStorage.getItem('block-editor-storage'))).toBeNull();
});
