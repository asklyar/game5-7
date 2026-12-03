// R07: every subject is playable for both grades (5 = grade 0, 7 = grade 2).
// Each run: start the subject, check a question is shown, answer it correctly,
// expect a catch, and check there are no console errors and no third-party requests.
// Allowed extra host: raw.githubusercontent.com (Pokémon sprites) until S01 self-hosts them.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');

const ALLOWED_HOSTS = ['localhost', '127.0.0.1', 'raw.githubusercontent.com'];
const SUBJECTS = ['math', 'ukr', 'en', 'nature'];
const GRADES = [5, 7];

// Choice modes (ukr, en, nature): find the option whose label is the answer.
async function clickChoice(page, answer) {
  const index = await page.evaluate((a) => {
    const buttons = [...document.querySelectorAll('#enOptions .en-option')];
    return buttons.findIndex((b) => {
      const t = b.textContent.trim();
      return t === a || t.endsWith(' ' + a);
    });
  }, answer);
  expect(index, `option "${answer}" is shown`).toBeGreaterThanOrEqual(0);
  await page.locator('#enOptions .en-option').nth(index).click();
}

async function answerCurrent(page, mode) {
  if (mode === 'math') {
    const correct = await page.evaluate(() => window.question.correct);
    for (const digit of String(correct)) {
      await page.locator('#keypad').getByRole('button', { name: digit, exact: true }).click();
    }
    await page.locator('#keypad .key.check').click();
    return;
  }
  const answer = await page.evaluate((m) => (m === 'en' ? window.question.en : window.question.answer), mode);
  await clickChoice(page, answer);
}

for (const level of GRADES) {
  for (const mode of SUBJECTS) {
    test(`grade ${level === 5 ? 0 : 2} · ${mode}: starts, asks, and a correct answer catches`, async ({ page }) => {
      const errors = [];
      const hosts = new Set();
      page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`); });
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('request', (req) => hosts.add(new URL(req.url()).hostname));

      await openMenu(page);
      await page.getByTestId(`start-${mode}-${level}`).click();
      await expect(page.locator('#game')).toBeVisible();

      await expect(page.locator('#question')).not.toBeEmpty();
      if (mode !== 'math') {
        await expect(page.locator('#enOptions .en-option')).not.toHaveCount(0);
      }

      await answerCurrent(page, mode);

      await expect(page.locator('#feedback')).toHaveText(/Молодець/);
      await expect(page.locator('#overlay')).toHaveClass(/active/);
      await expect(page.locator('#modalName')).not.toBeEmpty();

      expect(errors, errors.join('\n')).toEqual([]);
      const foreign = [...hosts].filter((h) => !ALLOWED_HOSTS.includes(h));
      expect(foreign, `third-party hosts: ${foreign.join(', ')}`).toEqual([]);
    });
  }
}
