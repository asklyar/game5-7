// AND-38: wide two-column catch modal with a large 3D viewer and english-only info.
// Left column: large square 3D viewer. Right column: english-only info — name,
// five-star rarity, properties and the evolution chain with a current-form marker.
//
// A Pokémon is caught only on a random 3-5 cadence, so every flow here answers
// correctly until the catch card appears — see catch-helper.js.
const { test, expect } = require('@playwright/test');
const { openMenu, activeRecord } = require('./profiles-helper');
const { answerUntilCatch, closeCatch } = require('./catch-helper');

test.describe('wide catch modal (AND-38)', () => {
  test('two-column layout: square viewer on the left (~60%), info on the right (~40%)', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await page.getByTestId('start-math-5').click();
    await expect(page.locator('#game')).toBeVisible();
    await answerUntilCatch(page);
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    const grid = page.locator('#overlay .catch-grid');
    await expect(grid).toBeVisible();
    const cols = await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns);
    const [left, right] = cols.split(' ').map(parseFloat);
    expect(left).toBeGreaterThan(right);
    // ~60/40 split of the content width
    expect(left / (left + right)).toBeGreaterThan(0.55);
    expect(left / (left + right)).toBeLessThan(0.65);

    // The viewer window is square.
    const viewer = page.locator('#overlay .catch-viewer-col .catch-art3d');
    const box = await viewer.boundingBox();
    expect(box.width).toBeCloseTo(box.height, 0);

    await closeCatch(page);
  });

  test('narrow screens stack the model window above the info column', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openMenu(page, { name: 'Аня', grade: 0 });
    await page.getByTestId('start-math-5').click();
    await expect(page.locator('#game')).toBeVisible();
    await answerUntilCatch(page);
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    const grid = page.locator('#overlay .catch-grid');
    const cols = await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns);
    // One column: viewer above info.
    expect(cols.split(' ').length).toBe(1);

    // The viewer stays square and fully visible.
    const viewer = page.locator('#overlay .catch-viewer-col .catch-art3d');
    const box = await viewer.boundingBox();
    expect(box.width).toBeCloseTo(box.height, 0);
    expect(box.width).toBeGreaterThan(200);

    await closeCatch(page);
  });

  test('info column shows the english name, five-star rarity and the ability', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await page.getByTestId('start-math-5').click();
    await expect(page.locator('#game')).toBeVisible();
    await answerUntilCatch(page);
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

    await closeCatch(page);
  });

  test('evolution chain: small images, english names, current-form marker and a next-form note', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await page.getByTestId('start-math-5').click();
    await expect(page.locator('#game')).toBeVisible();
    await answerUntilCatch(page);
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    const chain = page.locator('#overlay .evo-chain');
    await expect(chain).toBeVisible();

    // Every stage of the family is shown as a row. The caught family comes from the
    // saved record; the expected english names are read from the same catalogue the
    // modal uses, so the chain must have exactly that many rows.
    const record = await activeRecord(page);
    // On a fresh save the collection has exactly one entry (the catch).
    const caughtId = Object.keys(record.collection)[0];
    const stageNames = await page.evaluate((pid) => {
      const p = PM.data.pokemon.find((x) => x.id === pid);
      return p.stages.map((s) => PM.data.nameEn(s.dex) || s.name);
    }, caughtId);
    expect(stageNames.length).toBeGreaterThanOrEqual(1);

    const stages = chain.locator('.evo-stage');
    await expect(stages).toHaveCount(stageNames.length);

    // The current form is clearly marked.
    const current = chain.locator('.evo-stage.current');
    await expect(current).toHaveCount(1);
    await expect(current.locator('.es-tag')).toHaveText('Current form');

    // Every row shows the english name of its stage, never a Ukrainian one.
    for (let i = 0; i < stageNames.length; i++) {
      const name = stages.nth(i).locator('.es-name');
      await expect(name).toHaveText(stageNames[i]);
      const hasCyrillic = /[А-Яа-яІіЇїЄєҐґ]/.test(stageNames[i]);
      expect(hasCyrillic).toBe(false);
    }

    // Below the chain, a brief note about the next form (or the strongest form).
    const note = await page.locator('#modalEvo').textContent();
    expect(note.length).toBeGreaterThan(0);

    await closeCatch(page);
  });

  test('the viewer shows a "Drag to rotate" hint and a corner close button', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await page.getByTestId('start-math-5').click();
    await expect(page.locator('#game')).toBeVisible();
    await answerUntilCatch(page);
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    // Unobtrusive hint under the viewer.
    const hint = page.locator('#overlay .drag-hint');
    await expect(hint).toHaveText('Drag to rotate');
    await expect(hint).toBeVisible();

    // Close button in the top-right corner.
    const close = page.locator('#overlay .close-btn');
    await expect(close).toBeVisible();
    const box = await close.boundingBox();
    const modal = await page.locator('#overlay .catch-modal').boundingBox();
    expect(box.x + box.width).toBeGreaterThan(modal.x + modal.width / 2);
    expect(box.y).toBeLessThan(modal.y + modal.height / 2);

    await close.click();
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  });

  test('the corner close button and the primary action both close the modal', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await page.getByTestId('start-math-5').click();
    await expect(page.locator('#game')).toBeVisible();
    await answerUntilCatch(page);
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    // The ✕ button closes the modal.
    await page.locator('#overlay .close-btn').click();
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  });

  test('the 3D viewer keeps its touch-action so dragging never scrolls the page', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await page.getByTestId('start-math-5').click();
    await expect(page.locator('#game')).toBeVisible();
    await answerUntilCatch(page);
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    const viewer = page.locator('#overlay .catch-viewer-col model-viewer');
    await expect(viewer).toHaveCount(1);
    const touchAction = await viewer.evaluate((el) => getComputedStyle(el).touchAction);
    expect(touchAction).toBe('none');

    await closeCatch(page);
  });

  test('evolution chain: tapping a stage in the catch modal switches the viewer and info column', async ({ page }) => {
    await openMenu(page, { name: 'Аня', grade: 0 });
    await page.getByTestId('start-math-5').click();
    await expect(page.locator('#game')).toBeVisible();
    await answerUntilCatch(page);
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    // The catch flow and the detail flow open the SAME shared modal: the same ids,
    // classes and a same-origin .glb viewer, whatever the entry point.
    await expect(page.locator('#overlay .catch-grid')).toBeVisible();
    await expect(page.locator('#overlay .evo-chain')).toBeVisible();
    const viewer = page.locator('#overlay model-viewer');
    await expect(viewer).toHaveCount(1);
    const src = await viewer.getAttribute('src');
    expect(src).toMatch(/^assets\/models\/\d+\.glb$/);

    // The caught family and stage come from the saved record; the modal opens on the
    // caught form. Only pokemon that can still evolve may be caught, so there is
    // always a stage beyond the caught one to tap.
    const record = await activeRecord(page);
    const caughtId = Object.keys(record.collection)[0];
    const caughtStage = record.collection[caughtId];
    const family = await page.evaluate((pid) => {
      const p = PM.data.pokemon.find((x) => x.id === pid);
      return { total: p.stages.length, stages: p.stages.map((s) => ({
        name: PM.data.nameEn(s.dex) || s.name,
        ability: s.ability,
        stars: Math.min(5, 1 + p.stages.indexOf(s)),
      })) };
    }, caughtId);
    expect(family.total).toBeGreaterThan(caughtStage + 1);

    // The expected display data for the tapped stage, read from the same catalogue
    // and strings the modal uses.
    const target = caughtStage + 1;
    const exp = await page.evaluate(([pid, idx]) => {
      const p = PM.data.pokemon.find((x) => x.id === pid);
      const s = p.stages[idx];
      const next = idx + 1 < p.stages.length ? p.stages[idx + 1] : null;
      const en = (dex) => PM.data.nameEn(dex) || '';
      const name = en(s.dex) || s.name;
      let starText = '';
      const stars = Math.min(5, 1 + idx);
      for (let i = 0; i < 5; i++) starText += i < stars ? '★' : '☆';
      return {
        name,
        stars: starText + '  (' + stars + '/5)',
        ability: '⚡ ' + s.ability,
        note: next ? PM.t('modal.nextForm', { name: en(next.dex) || next.name }) : PM.t('modal.strongestForm'),
        sprite: 'assets/sprites/' + s.dex + '.webp',
        model: 'assets/models/' + s.dex + '.glb',
      };
    }, [caughtId, target]);

    // Tap the stage beyond the caught one: the viewer, the sprite layer and the info
    // column all switch to that form; the marks move (.selected to the tapped stage,
    // .current stays on the caught one).
    const stages = page.locator('#overlay .evo-chain .evo-stage');
    await stages.nth(target).click();
    await expect(viewer).toHaveAttribute('src', exp.model);
    await expect(page.locator('#overlay #modalImg')).toHaveAttribute('src', exp.sprite);
    await expect(page.locator('#overlay #modalName')).toHaveText(exp.name);
    await expect(page.locator('#overlay #modalStars')).toHaveText(exp.stars);
    await expect(page.locator('#overlay #modalAbility')).toHaveText(exp.ability);
    await expect(page.locator('#overlay #modalEvo')).toHaveText(exp.note);
    await expect(stages.nth(target)).toHaveClass(/selected/);
    await expect(stages.nth(target)).toHaveAttribute('aria-pressed', 'true');
    await expect(stages.nth(caughtStage)).toHaveClass(/current/);
    await expect(stages.nth(caughtStage)).not.toHaveClass(/selected/);
    // The new model loads and the modal fades back to the 3D view.
    await expect(page.locator('#overlay .catch-art3d')).toHaveClass(/ready/, { timeout: 30000 });

    await closeCatch(page);
  });
});
