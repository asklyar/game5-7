// 3D plan, phase 2 / AND-40: the shared wide modal hosts a self-hosted
// <model-viewer> that lazy-loads the vendor script on demand, and only same-origin
// assets are requested. The 2D sprite layer stays on top and visible while the
// model loads, then the wrapper (.catch-art3d) gets .ready and the sprite fades
// out, so the modal is never empty. Since AND-42 the home strip renders the same
// viewers, so the vendor script and the cached load are shared between the two.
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

test.describe('shared modal 3D viewer (AND-40)', () => {
  test('vendor script is lazy: never a blocking tag, requested on demand when the strip needs it, then all-same-origin', async ({ page }) => {
    const urls = [];
    trackRequests(page, urls);

    await openMenu(page);
    // A fresh profile has no catches, so the 934 KB vendor script is not requested on load.
    expect(urls.filter((u) => u.pathname.endsWith('model-viewer.min.js'))).toEqual([]);

    await seedOneCaught(page);
    // The strip now shows the catch as a 3D model: the vendor script is requested on
    // demand, and the cached promise means every viewer on the screen shares the one load.
    await expect(page.locator('#caughtStripMenu .strip-icon model-viewer')).toHaveCount(1);

    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    const viewer = page.locator('#overlay model-viewer');
    await expect(viewer).toHaveCount(1);
    const src = await viewer.getAttribute('src');
    expect(src).toMatch(/^assets\/models\/\d+\.glb$/);

    // The model is same-origin, and so is the lazily injected vendor script.
    await expect(page.locator('#overlay .catch-art3d')).toHaveClass(/ready/, { timeout: 30000 });
    const vendor = urls.filter((u) => u.pathname.endsWith('model-viewer.min.js'));
    const models = urls.filter((u) => u.pathname.endsWith('.glb'));
    expect(vendor.length).toBe(1);
    // The strip and the modal both request the model, so the count is no longer a
    // single request; what matters is that every model URL is same-origin.
    expect(models.length).toBeGreaterThan(0);
    for (const u of [...vendor, ...models]) {
      expect(['localhost', '127.0.0.1']).toContain(u.hostname);
      expect(u.pathname.startsWith('/assets/')).toBe(true);
    }
  });

  test('the 2D sprite stays visible while the 3D model is still loading, then the modal swaps to 3D', async ({ page }) => {
    // Hold every model request so the viewer stays in its loading state while we assert.
    const held = [];
    await page.route('**/assets/models/*.glb', (route) => { held.push(route); });

    await openMenu(page);
    await seedOneCaught(page);
    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    // The model has not finished loading: the sprite <img> is what the kid sees.
    const img = page.locator('#overlay .catch-art3d #modalImg');
    await expect(img).toBeVisible();
    await expect(page.locator('#overlay .catch-art3d')).not.toHaveClass(/ready/);

    // Let the held request through: the model loads and the modal fades to the 3D view.
    await Promise.all(held.splice(0).map((r) => r.continue()));
    await page.unroute('**/assets/models/*.glb');
    await expect(page.locator('#overlay .catch-art3d')).toHaveClass(/ready/, { timeout: 30000 });
  });

  test('closing the modal unmounts the viewer; the next open mounts exactly one viewer (no leaks)', async ({ page }) => {
    await openMenu(page);
    await seedOneCaught(page);
    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay model-viewer')).toHaveCount(1);

    await page.locator('#overlay .close-btn').click();
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
    // Closing frees the model: no <model-viewer> is left mounted in the modal.
    await expect(page.locator('#overlay model-viewer')).toHaveCount(0);

    // Re-opening mounts a fresh viewer, and only one.
    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);
    await expect(page.locator('#overlay model-viewer')).toHaveCount(1);
    const src = await page.locator('#overlay model-viewer').getAttribute('src');
    expect(src).toMatch(/^assets\/models\/\d+\.glb$/);
  });

  test('the modal viewer auto-rotates only when the animations setting is on', async ({ page }) => {
    await openMenu(page);
    await seedOneCaught(page);
    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    // Animations on (the default): the big viewer auto-rotates at the modal's speed
    // and stays fully explorable by drag.
    const viewer = page.locator('#overlay model-viewer');
    await expect(viewer).toHaveAttribute('auto-rotate', '');
    await expect(viewer).toHaveAttribute('rotation-per-second', '24deg');
    await expect(viewer).toHaveAttribute('camera-controls', '');
    await expect(viewer).toHaveAttribute('interaction-prompt', 'none');
    await expect(viewer).toHaveAttribute('touch-action', 'none');

    // Animations off: the viewer still exists and stays fully explorable by drag,
    // but it must not spin on its own.
    await page.evaluate(() => PM.settings.set('animations', false));
    await page.reload();
    await expect(page.locator('#menu')).toHaveClass(/active/);
    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);
    const stillViewer = page.locator('#overlay model-viewer');
    await expect(stillViewer).toHaveCount(1);
    await expect(stillViewer).not.toHaveAttribute('auto-rotate');
    await expect(stillViewer).not.toHaveAttribute('rotation-per-second');
    // Drag-to-rotate and the no-scroll guarantee stay either way.
    await expect(stillViewer).toHaveAttribute('camera-controls', '');
    await expect(stillViewer).toHaveAttribute('touch-action', 'none');
  });
});

// AND-43: on a reduced-motion device the animations setting defaults to off, so the
// modal viewer must not spin on its own; an explicit user choice (a stored value)
// still wins over the device preference.
test.describe('shared modal 3D viewer under prefers-reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the modal viewer does not auto-rotate on a reduced-motion device', async ({ page }) => {
    await openMenu(page);
    await seedOneCaught(page);
    await page.locator('#caughtStripMenu .strip-icon').first().click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);

    const viewer = page.locator('#overlay model-viewer');
    await expect(viewer).toHaveCount(1);
    // No stored setting on a fresh profile: the device preference is the default,
    // animations off, so the viewer must not spin on its own.
    await expect(viewer).not.toHaveAttribute('auto-rotate');
    await expect(viewer).not.toHaveAttribute('rotation-per-second');
    // The viewer stays fully explorable by drag, and the model still loads.
    await expect(viewer).toHaveAttribute('camera-controls', '');
    await expect(viewer).toHaveAttribute('touch-action', 'none');
  });
});
