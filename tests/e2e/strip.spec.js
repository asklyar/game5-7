// E11: caught-Pokémon strip on menu and game. Per kid, catch order, no overlap.
const { test, expect } = require('@playwright/test');
const { createKid, openMenu } = require('./profiles-helper');

function solve(text) {
  const m = text.match(/(\d+)\s*([+−×])\s*(\d+)/);
  const a = Number(m[1]); const b = Number(m[3]);
  return m[2] === '+' ? a + b : m[2] === '−' ? a - b : a * b;
}

async function catchOneMath(page) {
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();
  const correct = solve((await page.locator('#question').textContent()).trim());
  for (const d of String(correct)) {
    await page.locator('#keypad').getByRole('button', { name: d, exact: true }).click();
  }
  await page.locator('#keypad .key.check').click();
  await expect(page.locator('#overlay')).toHaveClass(/active/);
  await page.getByRole('button', { name: 'Далі!' }).click();
}

async function stripNames(page) {
  return page.locator('.caught-strip:visible .strip-icon').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
}

async function goMenu(page) {
  await page.getByRole('button', { name: '🏠 Меню' }).click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
}

test('strip is empty for a new kid, then grows by one icon per catch', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await openMenu(page, { name: 'Аня', grade: 0 });
  await expect(page.locator('.caught-strip:visible .strip-empty')).toBeVisible();
  expect(await stripNames(page)).toEqual([]);

  await catchOneMath(page);
  await goMenu(page);
  const first = await stripNames(page);
  expect(first.length).toBe(1);

  await page.getByTestId('start-math-5').click();
  await expect(page.locator('.caught-strip:visible .strip-icon')).toHaveCount(1);
  await page.getByRole('button', { name: '🏠 Меню' }).click();
  expect(errors, errors.join('\n')).toEqual([]);
});

test('a new catch appends one icon at the end, without reload', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  await catchOneMath(page);
  await goMenu(page);
  const before = await stripNames(page);
  const url = page.url();
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();
  // Catch until a different Pokémon appears (the catch pool is random).
  for (let i = 0; i < 40; i++) {
    const current = await stripNames(page);
    if (current.length > before.length) break;
    await page.locator('#question').waitFor();
    const correct = solve((await page.locator('#question').textContent()).trim());
    for (const d of String(correct)) {
      await page.locator('#keypad').getByRole('button', { name: d, exact: true }).click();
    }
    await page.locator('#keypad .key.check').click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);
    await page.getByRole('button', { name: 'Далі!' }).click();
  }
  const after = await stripNames(page);
  expect(page.url()).toBe(url);
  expect(after.length).toBe(before.length + 1);
  expect(after.slice(0, before.length)).toEqual(before);
});

test('strip is per kid: switching kids shows the other kid\'s collection', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  await catchOneMath(page);
  await goMenu(page);
  expect((await stripNames(page)).length).toBe(1);

  await page.getByTestId('profile-switch').click();
  await page.getByRole('button', { name: '+ Новий гравець' }).click();
  await createKid(page, { name: 'Богдан', grade: 2 });
  await expect(page.locator('.caught-strip:visible .strip-empty')).toBeVisible();
  expect(await stripNames(page)).toEqual([]);
});

test('strip survives a reload', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  await catchOneMath(page);
  await goMenu(page);
  const before = await stripNames(page);
  await page.reload();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  expect(await stripNames(page)).toEqual(before);
});

test('strip never overlaps the question, answers, keypad or buttons (360x640)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await openMenu(page, { name: 'Аня', grade: 0 });
  await catchOneMath(page);
  await goMenu(page);
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();

  const strip = await page.locator('.caught-strip:visible').boundingBox();
  expect(strip).not.toBeNull();
  const targets = ['#question', '#answerArea', '#keypad', '#gameTopbar', '#hintBtn', '#gameThemeBtn'];
  // Check at the top and at the bottom of the scrolled page, where the keypad sits.
  for (const where of ['top', 'bottom']) {
    if (where === 'bottom') await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const now = await page.locator('.caught-strip:visible').boundingBox();
    for (const sel of targets) {
      const box = await page.locator(sel).first().boundingBox();
      if (!box || box.width === 0 || box.height === 0) continue;
      const overlaps = !(box.x + box.width <= now.x || box.x >= now.x + now.width ||
        box.y + box.height <= now.y || box.y >= now.y + now.height);
      expect(overlaps, `${sel} overlaps the caught strip (${where})`).toBe(false);
    }
  }
  // No horizontal page scroll at phone width.
  const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollW).toBeLessThanOrEqual(360);
});
