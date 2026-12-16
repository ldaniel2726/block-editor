import { test, expect } from '@playwright/test';

test('restore only well-formed documents', async ({ page }) => {
  await page.goto('./');
  await page.getByText('Fájl', { exact: true }).click();
  const upload = (blocks: unknown[]) => page.locator('input[type=file]').setInputFiles({
    name: 'draft.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 0, state: { blocks } })),
  });
  await upload([{ type: 'spacer', id: 'one', props: { height: 72 } }]);
  const spacer = page.locator('[data-block-type=spacer] > [data-block-type=spacer]');
  await expect(spacer).toHaveCSS('height', '72px');
  await upload([{ type: 'grid', id: 'g', parentId: 'g', props: { childBlockIds: ['g'] } }]);
  await expect(page.getByRole('alert').filter({ hasText: 'Érvénytelen' })).toBeVisible();
  await expect(spacer).toHaveCSS('height', '72px');
});
