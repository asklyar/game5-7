// S01: menu, game and catalog make zero requests to other origins, and the 3D
// models really load from the same origin.
//
// The catalog renders ALL POKEMON, and an uncaught one shows a locked "???"
// placeholder card (<div class="poke-emoji">❔</div>) with NO viewer — so on a
// fresh kid "#catalogGrid model-viewer" resolves to 0 elements and asserts
// nothing. To test the real intent ("3D models load from the same origin") the
// active kid is first seeded with one caught Pokémon (stage 0) through the
// stored profile record, then the caught card must host a real, same-origin
// <model-viewer> whose .glb src really loads.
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

test('S01: no third-party requests; 3D models load from same origin', async ({ page }) => {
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

  // The one caught card hosts a 3D viewer over an emoji layer, in the same
  // 120px-tall art slot the 2D sprite occupied. The src is set lazily, only
  // after the catalog has painted, so wait for it.
  const caught = page.locator('#catalogGrid .poke-card:not(.locked)');
  await expect(caught).toHaveCount(1);
  await page.waitForFunction(() => {
    const v = document.querySelector('#catalogGrid .poke-card:not(.locked) model-viewer');
    return !!(v && v.getAttribute('src'));
  });
  const srcs = await caught.locator('model-viewer').evaluateAll((vs) => vs.map((v) => v.getAttribute('src')));
  expect(srcs.length).toBeGreaterThan(0);
  expect(srcs.every((s) => s && s.startsWith('assets/models/'))).toBe(true);

  // The viewer is the same 104x104 art area the 2D sprite occupied, so the
  // object is the same size as on the home screen.
  const size = await caught.locator('model-viewer').evaluate((v) => [
    parseFloat(getComputedStyle(v).width), parseFloat(getComputedStyle(v).height),
  ]);
  expect(size).toEqual([104, 104]);

  // The model really loads: the emoji layer hides on the viewer's first "load".
  await page.waitForFunction(() => {
    const emoji = document.querySelector('#catalogGrid .poke-card:not(.locked) .card-art3d .poke-emoji');
    return !!(emoji && emoji.style.display === 'none');
  });

  // The rest of the catalog stays locked: uncaught cards use the emoji
  // placeholder, no viewer, no img.
  await expect(page.locator('#catalogGrid .poke-card.locked .poke-emoji')).not.toHaveCount(0);
  await expect(page.locator('#catalogGrid .poke-card.locked model-viewer')).toHaveCount(0);
  await expect(page.locator('#catalogGrid .poke-card.locked img')).toHaveCount(0);

  await page.goto('/');
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();

  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
