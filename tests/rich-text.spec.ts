import { test, expect } from '@playwright/test';

test('the text editor follows selection and ignores embedded forms', async ({ page }) => {
  await page.addInitScript(() => {
    const blocks = ['First', 'Second'].map(id => ({
      id, type: 'text', props: { content: '<p><strong>' + id + '</strong><input></p>' },
    }));
    localStorage.setItem('block-editor-storage', JSON.stringify({ version: 0, state: { blocks } }));
  });
  await page.goto('./');
  for (const id of ['First', 'Second']) {
    await page.locator('main strong', { hasText: id }).click();
    await expect(page.locator('.tiptap[contenteditable]')).toHaveText(id);
  }
  await expect(page.locator('main [data-block-type=text] input')).toHaveCount(0);
});
