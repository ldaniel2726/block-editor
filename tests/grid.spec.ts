import { test, expect } from '@playwright/test';

test('nested grid text survives preview', async ({ page }) => {
  await page.addInitScript(() => {
    const blocks = [
      { type: 'grid', id: 'grid1', props: { childBlockIds: ['hello'] } },
      { type: 'text', id: 'hello', parentId: 'grid1', props: { content: '<p>Nested headline</p>' } },
    ];
    localStorage.setItem('block-editor-storage', JSON.stringify({ version: 0, state: { blocks } }));
  });
  await page.goto('./');
  const text = page.locator('[data-block-type="grid"]').getByText('Nested headline');
  await expect(text).toBeVisible();
  await page.getByRole('button', { name: 'Előnézet' }).click();
  await expect(text).toBeVisible();
});
