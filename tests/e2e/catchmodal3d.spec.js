// 3D plan, phase 3: the catch modal (#overlay) shows a self-hosted <model-viewer>
// of the caught Pokémon. The 2D sprite layer stays on top and visible while the
// model loads, then the wrapper (.catch-art3d) gets .ready and the sprite fades
// out — the same pattern as the detail card (models3d.spec.js).
//
// A Pokémon is caught only on a random 3-5 cadence, so every flow here answers
// correctly until the catch card appears — see catch-helper.js.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');
const { answerUntilCatch, closeCatch, isCatchOpen } = require('./catch-helper');

// Collects every http(s) request URL the page makes while the listener is attached.
function trackRequests(page, sink) {
  page.on('request', (req) => {
    const u = new URL(req.url());
    if (!['http:', 'https:'].includes(u.protocol)) return;
    sink.push(u);
  });
}

test('the catch modal hosts a 3D model-viewer with a same-origin .glb src; vendor and model requests stay same-origin', async ({ page }) => {
  const urls = [];
  trackRequests(page, urls);

  await openMenu(page, { name: 'Аня', grade: 0 });
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();
  await answerUntilCatch(page);
  await expect(page.locator('#overlay')).toHaveClass(/active/);

  const viewer = page.locator('#overlay model-viewer');
  await expect(viewer).toHaveCount(1);
  const src = await viewer.getAttribute('src');
  expect(src).toMatch(/^assets\/models\/\d+\.glb$/);

  // The model is same-origin, and so is the lazily injected vendor script. The
  // strip and the modal can both request the model, so the count is not fixed at one;
  // every model URL that was requested must still be same-origin.
  await expect(page.locator('#overlay .catch-art3d')).toHaveClass(/ready/, { timeout: 30000 });
  const vendor = urls.filter((u) => u.pathname.endsWith('model-viewer.min.js'));
  const models = urls.filter((u) => u.pathname.endsWith('.glb'));
  expect(vendor.length).toBe(1);
  expect(models.length).toBeGreaterThan(0);
  for (const u of [...vendor, ...models]) {
    expect(['localhost', '127.0.0.1']).toContain(u.hostname);
    expect(u.pathname.startsWith('/assets/')).toBe(true);
  }

  await closeCatch(page);
});

test('the 2D sprite stays visible while the 3D model is still loading, then the modal swaps to 3D', async ({ page }) => {
  // Hold every model request so the viewer stays in its loading state while we assert.
  const held = [];
  await page.route('**/assets/models/*.glb', (route) => { held.push(route); });

  await openMenu(page, { name: 'Аня', grade: 0 });
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();
  await answerUntilCatch(page);
  await expect(page.locator('#overlay')).toHaveClass(/active/);

  // The model has not finished loading: the sprite <img> is what the kid sees.
  const img = page.locator('#overlay .catch-art3d #modalImg');
  await expect(img).toBeVisible();
  await expect(page.locator('#overlay .catch-art3d')).not.toHaveClass(/ready/);

  // Let the held request through: the model loads and the modal fades to the 3D view.
  await Promise.all(held.splice(0).map((r) => r.continue()));
  await page.unroute('**/assets/models/*.glb');
  await expect(page.locator('#overlay .catch-art3d')).toHaveClass(/ready/, { timeout: 30000 });

  // The fade-out must be real, not just a class flip: once the 0.4s transition
  // finishes the sprite layer is fully transparent and the 3D view is what shows.
  await page.waitForTimeout(600);
  const opacity = await page.locator('#overlay .catch-art3d .catch-art').evaluate((e) => getComputedStyle(e).opacity);
  expect(opacity).toBe('0');
});

test('closing the modal unmounts the viewer; the next catch mounts exactly one viewer (no leaks)', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  // A 10-question session guarantees a second catch: the cadence re-rolls 3-5 per
  // catch, so two catches always fit inside ten questions.
  await page.evaluate(() => PM.settings.set('sessionSize', 10));
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();
  await answerUntilCatch(page);
  await expect(page.locator('#overlay model-viewer')).toHaveCount(1);

  await closeCatch(page);
  expect(await isCatchOpen(page)).toBe(false);
  // Closing frees the model: no <model-viewer> is left mounted in the modal.
  await expect(page.locator('#overlay model-viewer')).toHaveCount(0);

  // A second catch mounts a fresh viewer, and only one.
  await answerUntilCatch(page);
  await expect(page.locator('#overlay')).toHaveClass(/active/);
  await expect(page.locator('#overlay model-viewer')).toHaveCount(1);
  const src = await page.locator('#overlay model-viewer').getAttribute('src');
  expect(src).toMatch(/^assets\/models\/\d+\.glb$/);
});

test('with animations off the catch modal still shows the model and no CSS animation runs on the new layers', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  await page.evaluate(() => PM.settings.set('animations', false));
  await page.reload();
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();
  await answerUntilCatch(page);
  await expect(page.locator('#overlay')).toHaveClass(/active/);

  const name = await page.locator('.catch-art3d').evaluate((e) => getComputedStyle(e).animationName);
  expect(name).toBe('none');
  await expect(page.locator('#overlay model-viewer')).toHaveCount(1);
  await expect(page.locator('#overlay .catch-art3d')).toHaveClass(/ready/, { timeout: 30000 });
});