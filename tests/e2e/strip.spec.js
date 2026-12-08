// E11: caught-Pokémon strip on the menu — the five most recent catches, one row,
// no arrows. The game screen shows no strip on purpose, so nothing distracts the
// kid from the question. Per kid, no overlap.
//
// U02 catch cadence: a Pokémon is caught only after a random 3–5 correct first-try
// answers, so catchOneMath below answers correctly until the catch card appears —
// see catch-helper.js.
const { test, expect } = require('@playwright/test');
const { createKid, openMenu } = require('./profiles-helper');
const { answerUntilCatch, closeCatch } = require('./catch-helper');

// Start a math session and answer correctly until a Pokémon is caught, then dismiss
// the catch card so the session moves on.
async function catchOneMath(page) {
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();
  await answerUntilCatch(page);
  await closeCatch(page);
}

async function stripNames(page) {
  return page.locator('#caughtStripMenu .strip-icon').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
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
  await expect(page.locator('#caughtStripMenu .strip-empty')).toBeVisible();
  expect(await stripNames(page)).toEqual([]);

  await catchOneMath(page);
  await goMenu(page);
  const first = await stripNames(page);
  expect(first.length).toBe(1);

  // The game screen shows no caught strip at all: the child sees only the question
  // and the answer buttons.
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();
  await expect(page.locator('#game .caught-strip, #game .strip-count')).toHaveCount(0);
  await goMenu(page);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('a new catch adds one icon at the end, without reload', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  await catchOneMath(page);
  await goMenu(page);
  const before = await stripNames(page);

  // A second session catches one more; the menu strip is rebuilt on the spot.
  await catchOneMath(page);
  await goMenu(page);
  const after = await stripNames(page);
  expect(after.length).toBe(before.length + 1);
  expect(after.slice(0, before.length)).toEqual(before);
});

test('the strip never shows more than five icons, whatever the collection size', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  // Seed a collection larger than the strip window directly in the active profile.
  await page.evaluate(() => {
    const idx = JSON.parse(localStorage.getItem('pokemath_profiles'));
    const id = idx.active;
    const rec = JSON.parse(localStorage.getItem('pokemath_p_' + id));
    for (let i = 1; i <= 8; i++) rec.collection[String(i)] = 0;
    rec.order = ['1', '2', '3', '4', '5', '6', '7', '8'];
    localStorage.setItem('pokemath_p_' + id, JSON.stringify(rec));
  });
  await page.reload();
  await expect(page.locator('#menu')).toHaveClass(/active/);

  const names = await stripNames(page);
  expect(names.length).toBe(5);
  // Newest last: the five most recent catches in the saved order.
  const ids = await page.locator('#caughtStripMenu .strip-icon').evaluateAll((els) => els.map((e) => e.getAttribute('data-pokemon-id')));
  expect(ids).toEqual(['4', '5', '6', '7', '8']);

  // No arrows and no sideways scroll: the row simply shows the five most recent.
  await expect(page.locator('#caughtStripMenu .strip-arrow, #caughtStripMenu .strip-row')).toHaveCount(0);
  const overflow = await page.locator('#caughtStripMenu').evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('strip is per kid: switching kids shows the other kid\'s collection', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  await catchOneMath(page);
  await goMenu(page);
  expect((await stripNames(page)).length).toBe(1);

  await page.getByTestId('profile-switch').click();
  await page.getByRole('button', { name: '+ Новий гравець' }).click();
  await createKid(page, { name: 'Богдан', grade: 2 });
  await expect(page.locator('#caughtStripMenu .strip-empty')).toBeVisible();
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

test('menu strip never overlaps the controls (360x640)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await openMenu(page, { name: 'Аня', grade: 0 });
  await catchOneMath(page);
  await goMenu(page);

  const strip = await page.locator('#caughtStripMenu').boundingBox();
  expect(strip).not.toBeNull();
  const targets = ['#profileSwitch', '#playLast', '#subjectGrid', '#dailyBadge'];
  // Check at the top and at the bottom of the scrolled page, where the tiles sit.
  for (const where of ['top', 'bottom']) {
    if (where === 'bottom') await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const now = await page.locator('#caughtStripMenu').boundingBox();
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