// 3D plan, phase 2: the detail card hosts a self-hosted <model-viewer> that lazy-loads
// the vendor script only when the card opens, and only same-origin assets are requested.
//
// The first POKEMON is seeded as caught through the stored profile record (the same
// pattern as no-third-party.spec.js) so the strip has an icon to tap.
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

// Collects every http(s) request URL the page makes while the listener is attached.
function trackRequests(page, sink) {
  page.on('request', (req) => {
    const u = new URL(req.url());
    if (!['http:', 'https:'].includes(u.protocol)) return;
    sink.push(u);
  });
}

test('vendor script is lazy: no model-viewer request before the first card open, then all-same-origin', async ({ page }) => {
  const urls = [];
  trackRequests(page, urls);

  await openMenu(page);
  await seedOneCaught(page);
  // The 934 KB vendor script must never be a blocking tag: it is not requested on load.
  expect(urls.filter((u) => u.pathname.endsWith('model-viewer.min.js'))).toEqual([]);

  await page.locator('#caughtStripMenu .strip-icon').first().click();
  await expect(page.locator('#pokeDetail')).toHaveClass(/active/);

  const viewer = page.locator('#pdBody model-viewer');
  await expect(viewer).toHaveCount(1);
  const src = await viewer.getAttribute('src');
  expect(src).toMatch(/^assets\/models\/\d+\.glb$/);

  // The model is same-origin, and so is the lazily injected vendor script.
  await expect(page.locator('#pdBody .pd-art3d')).toHaveClass(/ready/, { timeout: 30000 });
  const vendor = urls.filter((u) => u.pathname.endsWith('model-viewer.min.js'));
  const models = urls.filter((u) => u.pathname.endsWith('.glb'));
  expect(vendor.length).toBe(1);
  expect(models.length).toBe(1);
  for (const u of [...vendor, ...models]) {
    expect(['localhost', '127.0.0.1']).toContain(u.hostname);
    expect(u.pathname.startsWith('/assets/')).toBe(true);
  }
});

test('the 2D sprite stays visible while the 3D model is still loading, then the card swaps to 3D', async ({ page }) => {
  // Hold every model request so the viewer stays in its loading state while we assert.
  const held = [];
  await page.route('**/assets/models/*.glb', (route) => { held.push(route); });

  await openMenu(page);
  await seedOneCaught(page);
  await page.locator('#caughtStripMenu .strip-icon').first().click();
  await expect(page.locator('#pokeDetail')).toHaveClass(/active/);

  // The model has not finished loading: the sprite <img> is what the kid sees.
  const img = page.locator('#pdBody .pd-art3d .pd-art img');
  await expect(img).toBeVisible();
  await expect(page.locator('#pdBody .pd-art3d')).not.toHaveClass(/ready/);

  // Let the held request through: the model loads and the card fades to the 3D view.
  await Promise.all(held.splice(0).map((r) => r.continue()));
  await page.unroute('**/assets/models/*.glb');
  await expect(page.locator('#pdBody .pd-art3d')).toHaveClass(/ready/, { timeout: 30000 });
});