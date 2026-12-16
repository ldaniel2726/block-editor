import { test, expect } from '@playwright/test';

test('duplicating a grid remaps both sides of the parent relationship', async ({ page }) => {
  await page.addInitScript(() => {
    const blocks = [
      { id: 'grid', type: 'grid', props: { childBlockIds: ['child'] } },
      { id: 'child', type: 'spacer', parentId: 'grid', props: {} },
    ];
    localStorage.setItem('block-editor-storage', JSON.stringify({ version: 0, state: { blocks, selectedBlockId: 'grid' } }));
  });
  await page.goto('./');
  await page.getByTitle('Másolat készítése').click();
  const { blocks, selectedBlockId } = await page.evaluate(() => JSON.parse(localStorage.getItem('block-editor-storage')!).state);
  expect(blocks).toHaveLength(4);
  expect(blocks[1].id).toBe(selectedBlockId);
  expect(blocks[2].parentId).toBe(selectedBlockId);
  expect(blocks[1].props.childBlockIds).toEqual([blocks[2].id]);
  expect(blocks[2].id).not.toBe('child');
});
