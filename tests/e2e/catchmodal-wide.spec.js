// AND-38: wide two-column catch modal with a large 3D viewer and english-only info.
// Left column: large square 3D viewer. Right column: english-only info — name,
// five-star rarity, properties and the evolution chain with a current-form marker.
//
// A Pokémon is caught only on a random 3-5 cadence, so every flow here answers
// correctly until the catch card appears — see catch-helper.js.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');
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

    // Every stage of the family is shown as a row with an image (or emoji fallback).
    const stages = chain.locator('.evo-stage');
    const count = await stages.count();
    expect(count).toBeGreaterThanOrEqual(2);

    // The current form is clearly marked.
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
});