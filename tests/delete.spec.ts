import { test, expect } from '@playwright/test';

test('deleting a parent removes its descendants but keeps siblings', async ({ page }) => {
  await page.addInitScript(() => {
    const blocks = [
      { id: 'a', type: 'grid', props: { childBlockIds: ['b'] } },
      { id: 'b', type: 'container', parentId: 'a', props: { childBlockIds: ['c'] } },
      { id: 'c', type: 'spacer', parentId: 'b', props: {} },
      { id: 'd', type: 'spacer', props: {} },
    ];
    localStorage.setItem('block-editor-storage', JSON.stringify({ version: 0, state: { blocks, selectedBlockId: 'a' } }));
  });
  await page.goto('./');
  await page.getByRole('button', { name: 'Delete block', exact: true }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('block-editor-storage')!).state);
  expect(saved.blocks.map((block: { id: string }) => block.id)).toEqual(['d']);
  expect(saved.selectedBlockId).toBeNull();
});
