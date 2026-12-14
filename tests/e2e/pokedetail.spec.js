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

  test('tapping an evolution stage switches the viewer, sprite and info column to that form', async ({ page }) => {
    const errors = trackErrors(page);
    await openMenu(page, { name: 'Аня', grade: 0 });
    // Seed the first family as caught at stage 0 through the stored record (the same
    // pattern as models3d.spec.js), so the chain has an uncaught form to tap without
    // playing a session.
    await page.evaluate(() => {
      const id = window.POKEMON[0].id;
      const index = JSON.parse(localStorage.getItem('pokemath_profiles'));
      const key = 'pokemath_p_' + index.active;
      const rec = JSON.parse(localStorage.getItem(key));
      rec.collection = { [id]: 0 };
      rec.order = [id];
      localStorage.setItem(key, JSON.stringify(rec));
    });
    await page.reload();
    await expect(page.locator('#menu')).toHaveClass(/active/);

    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    // The modal opens on the caught form: the viewer, the sprite layer and the info
    // column all show stage 0, which carries both the .current and .selected marks.
    const viewer = page.locator('#overlay model-viewer');
    await expect(viewer).toHaveAttribute('src', /^assets\/models\/1\.glb$/);
    const stages = page.locator('#overlay .evo-chain .evo-stage');
    await expect(stages).toHaveCount(3);
    await expect(stages.nth(0)).toHaveClass(/current/);
    await expect(stages.nth(0)).toHaveClass(/selected/);
    await expect(stages.nth(0)).toHaveAttribute('aria-pressed', 'true');

    // The expected display data for stage 1, read from the same catalogue and strings
    // the modal uses.
    const expected = await page.evaluate(() => {
      const p = PM.data.pokemon.find((x) => x.id === '1');
      const s = p.stages[1];
      const next = p.stages[2];
      const en = (dex) => PM.data.nameEn(dex) || '';
      const name = en(s.dex) || s.name;
      const nextName = en(next.dex) || next.name;
      let starText = '';
      for (let i = 0; i < 5; i++) starText += i < 2 ? '★' : '☆';
      return {
        name,
        stars: starText + '  (2/5)',
        ability: '⚡ ' + s.ability,
        note: PM.t('modal.nextForm', { name: nextName }),
        sprite: 'assets/sprites/' + s.dex + '.webp',
      };
    });

    // Tap the uncaught stage 1: the viewer, the sprite layer and the info column all
    // switch to that form, and the marks move (.selected to the tapped stage, .current
    // stays on the caught one).
    await stages.nth(1).click();
    await expect(viewer).toHaveAttribute('src', /^assets\/models\/2\.glb$/);
    await expect(page.locator('#overlay #modalImg')).toHaveAttribute('src', expected.sprite);
    await expect(page.locator('#overlay #modalName')).toHaveText(expected.name);
    await expect(page.locator('#overlay #modalStars')).toHaveText(expected.stars);
    await expect(page.locator('#overlay #modalAbility')).toHaveText(expected.ability);
    await expect(page.locator('#overlay #modalEvo')).toHaveText(expected.note);
    await expect(stages.nth(1)).toHaveClass(/selected/);
    await expect(stages.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(stages.nth(0)).toHaveClass(/current/);
    await expect(stages.nth(0)).not.toHaveClass(/selected/);
    await expect(stages.nth(0)).toHaveAttribute('aria-pressed', 'false');
    // The new model loads and the modal fades back to the 3D view.
    await expect(page.locator('#overlay .catch-art3d')).toHaveClass(/ready/, { timeout: 30000 });

    // Tapping the caught stage again switches everything back.
    await stages.nth(0).click();
    await expect(viewer).toHaveAttribute('src', /^assets\/models\/1\.glb$/);
    await expect(page.locator('#overlay #modalName')).toHaveText(
      await page.evaluate(() => {
        const p = PM.data.pokemon.find((x) => x.id === '1');
        return PM.data.nameEn(p.stages[0].dex) || p.stages[0].name;
      })
    );
    await expect(stages.nth(0)).toHaveClass(/current/);
    await expect(stages.nth(0)).toHaveClass(/selected/);

    await page.locator('#overlay .close-btn').click();
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
    expect(errors, errors.join('\n')).toEqual([]);
  });
});
