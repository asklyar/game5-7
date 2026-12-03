// Hints: the hint button shows for a choice question, reveals the text, and is hidden when hints are off.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');

test('ukr question: hint button reveals a hint; hidden when hints are switched off', async ({ page }) => {
  await openMenu(page);
  await page.getByTestId('start-ukr-5').click();
  await expect(page.locator('#hintBtn')).toBeVisible();
  await page.locator('#hintBtn').click();
  await expect(page.locator('#hintText')).toBeVisible();
  await expect(page.locator('#hintText')).not.toBeEmpty();

  await page.locator('#pmSettingsBtnGame').click();
  await page.locator('input[data-setting-key="hints"]').uncheck();
  await page.getByRole('button', { name: 'Готово' }).click();
  await page.getByRole('button', { name: /Меню/ }).click();
  await page.getByTestId('start-ukr-5').click();
  await expect(page.locator('#hintBtn')).toBeHidden();
});
