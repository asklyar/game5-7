// E12 / AND-40: tapping a caught icon in the menu strip opens the shared wide
// modal (the same one the catch flow uses), so the detail screen and the catch
// screen can never drift apart. The modal shows the english name, five-star
// rarity, the ability and the whole evolution chain with the current form marked.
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

test.describe('shared pokemon modal (AND-40)', () => {
  test('menu strip icon opens the wide modal with the whole evolution chain; close button returns', async ({ page }) => {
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
    // The shared modal shows the english name only (no Ukrainian gloss), matching the
    // catch flow. Read the expected name from the catalogue the same way the modal does.
    const title = await page.evaluate(([pid, stageIndex]) => {
      const p = PM.data.pokemon.find((x) => x.id === pid);
      const s = p.stages[stageIndex];
      return PM.data.nameEn(s.dex) || s.name;
    }, [id, record.collection[id]]);
    const stageCount = await page.evaluate((pid) => PM.data.pokemon.find((p) => p.id === pid).stages.length, id);

    await icon.click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);
    // The modal shows the english name, never a Ukrainian one.
    await expect(page.locator('#modalName')).toHaveText(title);
    expect(/[А-Яа-яІіЇїЄєҐґ]/.test(title)).toBe(false);
    await expect(page.locator('#overlay .evo-chain .evo-stage')).toHaveCount(stageCount);
    await expect(page.locator('#overlay .evo-chain .evo-stage.current')).toHaveCount(1);

    await page.locator('#overlay .close-btn').click();
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
    await expect(page.locator('#menu')).toHaveClass(/active/);
    expect(errors).toEqual([]);
  });

  test('the info column shows the english name, five-star rarity and the ability', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await catchOneMath(page);
    await goMenu(page);
    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    const info = page.locator('#overlay .catch-info-col');
    await expect(info).toBeVisible();

    // The name is the english one (no Ukrainian name or translation).
    const name = await page.locator('#modalName').textContent();
    expect(name).not.toBe('');
    const hasCyrillic = /[А-Яа-яІіЇїЄєҐґ]/.test(name);
    expect(hasCyrillic).toBe(false);

    // Rarity: a row of five stars; filled stars mark the level.
    const stars = await page.locator('#modalStars').textContent();
    expect(stars).toMatch(/[★☆]{5}/);

    // Properties: icon + property name from the existing game data.
    const ability = await page.locator('#modalAbility').textContent();
    expect(ability).toContain('⚡');
    expect(ability.trim().length).toBeGreaterThan(1);

    await page.locator('#overlay .close-btn').click();
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  });

  test('the evolution chain marks the current form and notes the next form', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await catchOneMath(page);
    await goMenu(page);
    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    const chain = page.locator('#overlay .evo-chain');
    await expect(chain).toBeVisible();

    // Every stage of the family is shown as a row; the current form is clearly marked.
    const stages = chain.locator('.evo-stage');
    const count = await stages.count();
    expect(count).toBeGreaterThanOrEqual(1);
    const current = chain.locator('.evo-stage.current');
    await expect(current).toHaveCount(1);
    await expect(current.locator('.es-tag')).toHaveText('Current form');

    // Every row shows an english name, never a Ukrainian one.
    for (let i = 0; i < count; i++) {
      const name = await stages.nth(i).locator('.es-name').textContent();
      expect(name).not.toBe('');
      const hasCyrillic = /[А-Яа-яІіЇїЄєҐґ]/.test(name);
      expect(hasCyrillic).toBe(false);
    }

    // Below the chain, a brief note about the next form (or the strongest form).
    const note = await page.locator('#modalEvo').textContent();
    expect(note.length).toBeGreaterThan(0);

    await page.locator('#overlay .close-btn').click();
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  });

  test('focus goes to the close button on open and returns on close', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await catchOneMath(page);
    await goMenu(page);

    const icon = page.locator('#caughtStripMenu .strip-icon').first();
    await icon.click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    // On open the corner close button takes focus (preventScroll, so no jump).
    const closeBtn = page.locator('#overlay .close-btn');
    await expect(closeBtn).toBeFocused();

    // Closing returns focus to the element that had it before: the strip icon.
    await closeBtn.click();
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
    await expect(icon).toBeFocused();
  });

  test('Escape and a backdrop tap close the modal', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await catchOneMath(page);
    await goMenu(page);
    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    // Escape closes the modal.
    await page.keyboard.press('Escape');
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);

    // Re-open, then a tap on the dark backdrop (outside the modal) closes it too.
    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);
    // Click the top-left corner of the overlay, well outside the centered modal.
    await page.locator('#overlay').click({ position: { x: 5, y: 5 } });
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  });
});