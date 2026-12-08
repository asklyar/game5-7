// E06 voice prompts: the speak button follows the "voice" setting and the device's
// voices. speechSynthesis is mocked here (headless devices rarely ship a uk-UA
// voice), so both branches — a device WITH and WITHOUT a Ukrainian voice — are tested.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');

// Installs a mock speechSynthesis before any page script runs.
async function mockSynthesis(page, { withUkVoice }) {
  await page.addInitScript(({ withUkVoice }) => {
    const voices = withUkVoice
      ? [{ lang: 'uk-UA', name: 'Ukrainian', default: true }]
      : [{ lang: 'en-US', name: 'English', default: true }];
    window.__spoken = [];
    window.__cancelled = 0;
    const synth = {
      getVoices: () => voices,
      speak: (u) => { window.__spoken.push({ text: u.text, lang: u.lang }); },
      cancel: () => { window.__cancelled += 1; },
      addEventListener: () => {},
      removeEventListener: () => {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    window.SpeechSynthesisUtterance = function (text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.voice = null;
      this.onerror = null;
    };
  }, { withUkVoice });
}

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

async function spoken(page) {
  return page.evaluate(() => window.__spoken.slice());
}

async function setVoiceSetting(page, on) {
  await page.locator('#pmSettingsBtnGame').click();
  const input = page.locator('input[data-setting-key="voice"]');
  if (await input.isChecked() !== on) await input.setChecked(on);
  await page.getByRole('button', { name: 'Готово' }).click();
}

test('voice OFF by default: no speak button on the question', async ({ page }) => {
  const errors = watchErrors(page);
  await mockSynthesis(page, { withUkVoice: true });
  await openMenu(page);
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toHaveClass(/active/);
  await expect(page.locator('#speakBtn')).toBeHidden();
  expect(await spoken(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test('voice ON: the speak button appears on each question and reads the prompt aloud', async ({ page }) => {
  const errors = watchErrors(page);
  await mockSynthesis(page, { withUkVoice: true });
  await openMenu(page);
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toHaveClass(/active/);

  await setVoiceSetting(page, true);
  await expect(page.locator('#speakBtn')).toBeVisible();
  await page.locator('#speakBtn').click();

  const said = await spoken(page);
  expect(said.length).toBe(1);
  expect(said[0].lang).toBe('uk-UA');
  expect(said[0].text).toBe(await page.locator('#question').textContent());
  expect(errors).toEqual([]);
});

test('no uk voice on the device: the speak button stays hidden and the module degrades silently', async ({ page }) => {
  const errors = watchErrors(page);
  await mockSynthesis(page, { withUkVoice: false });
  await openMenu(page);
  await page.getByTestId('start-ukr-5').click();
  await expect(page.locator('#game')).toHaveClass(/active/);

  await setVoiceSetting(page, true);
  // The device has no Ukrainian voice, so the button never appears.
  await expect(page.locator('#speakBtn')).toBeHidden();
  expect(await spoken(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test('settings shows the "no voice" state when the device has no Ukrainian voice', async ({ page }) => {
  const errors = watchErrors(page);
  await mockSynthesis(page, { withUkVoice: false });
  await openMenu(page);

  await page.locator('#pmSettingsBtnMenu').click();
  await expect(page.locator('#pmSettingsOverlay')).toHaveClass(/active/);
  await expect(page.locator('.pm-setting-note')).toHaveText('Голос недоступний на цьому пристрої');
  await page.getByRole('button', { name: 'Готово' }).click();
  await expect(page.locator('#pmSettingsOverlay')).not.toHaveClass(/active/);
  expect(errors).toEqual([]);
});
