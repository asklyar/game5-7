// R05: settings are reachable from the menu and the game, the sound
// default is OFF, and the choices persist across a reload.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');

test('fresh profile: sound is off; settings open from the menu', async ({ page }) => {
  await openMenu(page);
  const sound = await page.evaluate(() => window.PM.settings.get('sound'));
  expect(sound).toBe(false);

  await page.locator('#pmSettingsBtnMenu').click();
  await expect(page.locator('#pmSettingsOverlay')).toHaveClass(/active/);
  await expect(page.locator('input[data-setting-key="sound"]')).not.toBeChecked();
  await page.getByRole('button', { name: 'Готово' }).click();
  await expect(page.locator('#pmSettingsOverlay')).not.toHaveClass(/active/);
});

test('settings are reachable in the game and persist after reload', async ({ page }) => {
  await openMenu(page);
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();

  await page.locator('#pmSettingsBtnGame').click();
  await page.locator('input[data-setting-key="sound"]').check();
  await page.locator('input[data-setting-key="animations"]').uncheck();
  await page.getByRole('button', { name: 'Готово' }).click();

  await page.reload();
  expect(await page.evaluate(() => window.PM.settings.get('sound'))).toBe(true);
  expect(await page.evaluate(() => window.PM.settings.get('animations'))).toBe(false);
  await expect(page.locator('body')).toHaveClass(/no-anim/);
});
