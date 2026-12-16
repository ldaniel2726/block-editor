import { test, expect } from '@playwright/test';

test('named copies survive edits to the live draft', async ({ page }) => {
  await page.goto('./');
  const spacer = page.getByRole('button', { name: 'Spacer', exact: true });
  await spacer.click();
  await page.locator('summary').filter({ hasText: 'Fájl' }).click();
  await page.getByLabel('Másolat neve').fill('Landing');
  await page.getByText('Mentés másként').click();
  await expect(page.getByText('Landing', { exact: true })).toBeVisible();
  await page.locator('summary').filter({ hasText: 'Fájl' }).click();
  await spacer.click();
  const rendered = page.locator('[data-block-type=spacer] > [data-block-type=spacer]');
  await expect(rendered).toHaveCount(2);
  await page.reload();
  await expect(rendered).toHaveCount(2);
  await page.getByText('Fájl', { exact: true }).click();
  const copy = page.getByRole('button', { name: 'Landing', exact: true });
  await expect(copy).toBeVisible();
  let prompt = '';
  page.once('dialog', async dialog => {
    prompt = dialog.message();
    await dialog.accept();
  });
  await copy.press('Enter');
  await expect(page.getByLabel('Másolat neve')).toHaveValue('Landing');
  expect(prompt).toContain('Lecseréled');
  await expect(rendered).toHaveCount(1);
});

test('file menu stays in the viewport on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('./');
  await page.getByText('Fájl', { exact: true }).click();
  await expect(page.getByLabel('Másolat neve')).toBeInViewport({ ratio: 1 });
  await expect(page.getByText('Mentés másként')).toBeInViewport({ ratio: 1 });
});
