// E12: tapping a strip icon opens the Pokémon detail card (menu and game screens).
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');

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

async function goMenu(page) {
  await page.getByRole('button', { name: '🏠 Меню' }).click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
}

function trackErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

test('menu strip icon opens the card with the whole evolution chain; close button returns', async ({ page }) => {
  const errors = trackErrors(page);
  await openMenu(page, { name: 'Аня', grade: 0 });
  await catchOneMath(page);
  await goMenu(page);

  const icon = page.locator('#caughtStripMenu .strip-icon').first();
  // Computed size, not boundingBox: the pop-in animation scales the icon right after a catch.
  const size = await icon.evaluate((e) => ({ w: parseFloat(getComputedStyle(e).width), h: parseFloat(getComputedStyle(e).height) }));
  expect(size.w).toBeGreaterThanOrEqual(64);
  expect(size.h).toBeGreaterThanOrEqual(64);

  const name = await icon.getAttribute('aria-label');
  const id = await icon.getAttribute('data-pokemon-id');
  const stageCount = await page.evaluate((pid) => PM.data.pokemon.find((p) => p.id === pid).stages.length, id);

  await icon.click();
  await expect(page.locator('#pokeDetail')).toHaveClass(/active/);
  await expect(page.locator('#pdName')).toHaveText(name);
  await expect(page.locator('#pokeDetail .evo-stage')).toHaveCount(stageCount);
  await expect(page.locator('#pokeDetail .evo-stage.current')).toHaveCount(1);

  await page.locator('#pdClose').click();
  await expect(page.locator('#pokeDetail')).not.toHaveClass(/active/);
  await expect(page.locator('#menu')).toHaveClass(/active/);
  expect(errors).toEqual([]);
});

test('game strip icon opens the card without changing the question; Escape closes it', async ({ page }) => {
  const errors = trackErrors(page);
  await openMenu(page, { name: 'Аня', grade: 0 });
  await catchOneMath(page);
  await goMenu(page);
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();

  const questionBefore = await page.locator('#question').textContent();
  await page.locator('#caughtStripGame .strip-icon').first().click();
  await expect(page.locator('#pokeDetail')).toHaveClass(/active/);

  await page.keyboard.press('Escape');
  await expect(page.locator('#pokeDetail')).not.toHaveClass(/active/);
  await expect(page.locator('#question')).toHaveText(questionBefore);
  expect(errors).toEqual([]);
});
