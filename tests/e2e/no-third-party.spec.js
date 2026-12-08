// S01: menu, game and catalog make zero requests to other origins, and sprites really load.
//
// The catalog renders ALL POKEMON, and an uncaught one shows a locked "???" placeholder
// card (<div class="poke-emoji">❔</div>) with NO <img> — so on a fresh kid
// "#catalogGrid img" resolves to 0 elements and asserts nothing. To test the real intent
// ("sprites load from the same origin") the active kid is first seeded with one caught
// Pokémon (stage 0) through the stored profile record, then the catalog must show real,
// same-origin <img> tags for it.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');

// Mark the first POKEMON as caught for the active kid and reload so the game picks it up.
async function seedOneCaught(page) {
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
}

test('S01: no third-party requests; sprites load from same origin', async ({ page }) => {
  const external = [];
  const errors = [];
  page.on('request', (req) => {
    const u = new URL(req.url());
    if (!['http:', 'https:'].includes(u.protocol)) return;
    if (u.hostname !== 'localhost' && u.hostname !== '127.0.0.1') external.push(req.url());
  });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));

  await openMenu(page);
  await seedOneCaught(page);
  await page.locator('[data-action="open-catalog"]').click();
  await expect(page.locator('#catalog')).toHaveClass(/active/);
  await expect(page.locator('#catalogGrid img')).not.toHaveCount(0);
  await page.waitForFunction(() => {
    const imgs = [...document.querySelectorAll('#catalogGrid img')];
    return imgs.length > 0 && imgs.every((i) => i.complete);
  });
  const result = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('#catalogGrid img')];
    return { total: imgs.length, loaded: imgs.filter((i) => i.naturalWidth > 0).length,
             srcs: imgs.map((i) => i.getAttribute('src')) };
  });
  expect(result.total).toBeGreaterThan(0);
  expect(result.loaded).toBe(result.total);
  expect(result.srcs.every((s) => s.startsWith('assets/sprites/'))).toBe(true);

  // The rest of the catalog stays locked: uncaught cards use the emoji placeholder, no <img>.
  await expect(page.locator('#catalogGrid .poke-card.locked .poke-emoji')).not.toHaveCount(0);

  await page.goto('/');
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();

  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});