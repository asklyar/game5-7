// E04: per-kid profiles. Two kids of the same grade keep separate collections.
const { test, expect } = require('@playwright/test');
const { createKid, openMenu, activeRecord } = require('./profiles-helper');

function solve(text) {
  const m = text.match(/(\d+)\s*([+−×])\s*(\d+)/);
  const a = Number(m[1]); const b = Number(m[3]);
  return m[2] === '+' ? a + b : m[2] === '−' ? a - b : a * b;
}

async function catchOneMath(page) {
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();
  const correct = solve((await page.locator('#question').textContent()).trim());
  await page.locator('#enOptions .en-option').filter({ hasText: new RegExp('^' + correct + '$') }).click();
  await expect(page.locator('#overlay')).toHaveClass(/active/);
  await page.getByRole('button', { name: 'Далі!' }).click();
}

test('fresh start asks who plays and creates a kid', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto('/');
  await expect(page.locator('#profiles')).toHaveClass(/active/);
  await expect(page.locator('#profileForm')).toBeVisible();
  await createKid(page, { name: 'Аня', grade: 0 });
  await expect(page.locator('#profileSwitch')).toHaveText(/Аня/);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('two kids of the same grade keep separate collections', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  await catchOneMath(page);
  expect((await activeRecord(page)).caught).toBeGreaterThan(0);
  await page.getByRole('button', { name: '🏠 Меню' }).click();

  // Add a second kid of the same grade from the switcher.
  await page.locator('#profileSwitch').click();
  await expect(page.locator('#profiles')).toHaveClass(/active/);
  await page.locator('#profileAdd').click();
  await createKid(page, { name: 'Іван', grade: 0 });
  await page.getByTestId('start-math-5').click();
  // U01: the "caught" counter text is gone from the game screen; the bottom strip shows the collection.
  await expect(page.locator('#caughtStripGame .strip-empty')).toBeVisible();
  await page.getByRole('button', { name: '🏠 Меню' }).click();

  // Back to the first kid: her catch is still there.
  await page.locator('#profileSwitch').click();
  await page.locator('.kid-card', { hasText: 'Аня' }).click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#caughtStripGame .strip-icon')).toHaveCount(1);
});

test('names are shown as text, never as markup', async ({ page }) => {
  await openMenu(page, { name: '<b>Аня</b>', grade: 0 });
  // Angle brackets are stripped on input; the name is plain text.
  await expect(page.locator('#profileSwitch')).toContainText('Аня');
  await expect(page.locator('#profileSwitch b')).toHaveCount(0);
  await expect(page.locator('#profileSwitch')).not.toContainText('<');
});

test('existing per-grade saves become profiles and the old keys stay', async ({ page }) => {
  const legacy0 = { collection: { '1': 0 }, score: 3, caught: 3 };
  // Seed old saves before the app ever runs (a same-origin page without app scripts).
  await page.goto('/404.html');
  await page.evaluate((v) => localStorage.setItem('pokemath_profile_g0', JSON.stringify(v)), legacy0);
  await page.evaluate(() => localStorage.setItem('pokemath_profile_g2', JSON.stringify({ collection: {}, score: 0, caught: 0 })));
  await page.goto('/');

  await expect(page.locator('#profiles')).toHaveClass(/active/);
  await expect(page.locator('.kid-card')).toHaveCount(2);
  await expect(page.locator('.kid-card', { hasText: 'Гравець 0 клас' })).toBeVisible();
  await expect(page.locator('.kid-card', { hasText: 'Гравець 2 клас' })).toBeVisible();

  await page.locator('.kid-card', { hasText: 'Гравець 0 клас' }).click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#caughtStripGame .strip-icon')).toHaveCount(1);  // U01: legacy save has 1 Pokémon (counter text removed)

  const old = await page.evaluate(() => JSON.parse(localStorage.getItem('pokemath_profile_g0')));
  expect(old).toEqual(legacy0);
});

test('a fifth kid is refused and the add button hides at four', async ({ page }) => {
  await openMenu(page, { name: 'Один', grade: 0 });
  for (const n of ['Два', 'Три', 'Чотири']) {
    await page.locator('#profileSwitch').click();
    await page.locator('#profileAdd').click();
    await createKid(page, { name: n, grade: 2 });
  }
  await page.locator('#profileSwitch').click();
  await expect(page.locator('.kid-card')).toHaveCount(4);
  await expect(page.locator('#profileAddRow')).toBeHidden();
  await expect(page.locator('#profileFull')).toBeVisible();
});
