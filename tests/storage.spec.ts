import { test, expect, type Page } from '@playwright/test';

const spacer = (page: Page) => page.getByRole('button', { name: 'Spacer', exact: true });
const blocks = (page: Page) => page.locator('[data-block-type="spacer"] > [data-block-type="spacer"]');
const save = (page: Page) => page.getByRole('button', { name: 'Mentés', exact: true });
const toggle = (page: Page) => page.locator('#autosave-switch');

test('auto-save survives reload, manual edits require Save', async ({ page }) => {
  await page.goto('./');
  await spacer(page).click();
  await expect(page.locator('header').getByRole('status')).toHaveText('Mentve');
  await page.reload();
  await expect(blocks(page)).toHaveCount(1);

  await toggle(page).click();
  await spacer(page).click();
  await expect(page.locator('header').getByRole('status')).toHaveText('Nincs mentve');
  await page.reload();
  await expect(save(page)).toBeVisible();
  await expect(blocks(page)).toHaveCount(1);

  await spacer(page).click();
  await save(page).click();
  await expect(page.locator('header').getByRole('status')).toHaveText('Mentve');
  await page.reload();
  await expect(blocks(page)).toHaveCount(2);
  await spacer(page).click();
  await toggle(page).click();
  await page.reload();
  await expect(blocks(page)).toHaveCount(3);
});

test('old drafts load without rewriting them on selection', async ({ page }) => {
  const draft = JSON.stringify({ state: {
    blocks: [{ type: 'spacer', id: 'existing', props: { height: 75 } }],
    pageSlug: 'first-page', selectedBlockId: null,
  }, version: 0 });
  await page.addInitScript(value => localStorage.setItem('block-editor-storage', value), draft);
  await page.goto('./');
  await expect(blocks(page)).toHaveCSS('height', '75px');
  await blocks(page).click();
  expect(await page.evaluate(() => localStorage.getItem('block-editor-storage'))).toBe(draft);
});

test('a failed write is visible and can be retried', async ({ page }) => {
  await page.goto('./');
  await expect(spacer(page)).toBeVisible();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'block-editor-storage') {
        Storage.prototype.setItem = original;
        throw new DOMException('Full', 'QuotaExceededError');
      }
      original.call(this, key, value);
    };
  });
  await spacer(page).click();
  await expect(page.locator('header').getByRole('status')).toHaveText('Sikertelen mentés');
  await save(page).click();
  await page.reload();
  await expect(blocks(page)).toHaveCount(1);
});

test('does not replace an unreadable draft', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('block-editor-storage', '{'));
  await page.goto('./');
  await spacer(page).click();
  await expect(page.locator('header').getByRole('status')).toContainText('szünetel');
  expect(await page.evaluate(() => localStorage.getItem('block-editor-storage'))).toBe('{');
});
