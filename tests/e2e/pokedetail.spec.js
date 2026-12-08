// E12: tapping a strip icon opens the Pokémon detail card (menu screen; the game
// screen shows no strip, so there is nothing to tap there).
//
// U02 catch cadence: a Pokémon is caught only after a random 3–5 correct first-try
// answers, so catchOneMath below answers correctly until the catch card appears —
// see catch-helper.js.
const { test, expect } = require('@playwright/test');
const { openMenu, activeRecord } = require('./profiles-helper');
const { answerUntilCatch, closeCatch } = require('./catch-helper');

// Start a math session and answer correctly until a Pokémon is caught, then dismiss
// the catch card so the session moves on.
async function catchOneMath(page) {
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();
  await answerUntilCatch(page);
  await closeCatch(page);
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

  const id = await icon.getAttribute('data-pokemon-id');
  const record = await activeRecord(page);
  // Expected card title: "{Ukrainian} · {English}" for the Pokémon's current form.
  // Read both names from the catalogue and compose the same format the detail card
  // uses, so the assertion pins the full "{ukr} · {en}" text, not just the Ukrainian
  // name the strip icon exposes via aria-label.
  const title = await page.evaluate(([pid, stageIndex]) => {
    const p = PM.data.pokemon.find((x) => x.id === pid);
    const s = p.stages[stageIndex];
    const en = PM.data.nameEn(s.dex);
    return en ? s.name + ' \u00b7 ' + en : s.name;
  }, [id, record.collection[id]]);
  const stageCount = await page.evaluate((pid) => PM.data.pokemon.find((p) => p.id === pid).stages.length, id);

  await icon.click();
  await expect(page.locator('#pokeDetail')).toHaveClass(/active/);
  // The card shows the name with its English gloss ("Торкоал · Torkoal").
  await expect(page.locator('#pdName')).toHaveText(title);
  await expect(page.locator('#pokeDetail .evo-stage')).toHaveCount(stageCount);
  await expect(page.locator('#pokeDetail .evo-stage.current')).toHaveCount(1);

  await page.locator('#pdClose').click();
  await expect(page.locator('#pokeDetail')).not.toHaveClass(/active/);
  await expect(page.locator('#menu')).toHaveClass(/active/);
  expect(errors).toEqual([]);
});
