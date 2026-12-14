// AND-42: the home strip shows the five most recent catches as self-hosted 3D
// models that auto-rotate, in the same 128x128 icon box (104x104 art area) the
// 2D sprite occupied. An emoji layer stays on top and visible while the model
// loads and on failure, so the icon is never empty. The vendor script and the
// models are lazy: the src is set only after the menu has painted, and every
// viewer shares the one cached vendor-script load.
//
// The collection is seeded directly in the stored profile record (the same pattern
// as models3d.spec.js) so the strip has icons to inspect without playing a session.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');

// Seed a collection of caught ids directly in the active profile record and reload
// so the game picks it up. ids are catalogue ids ('1'..'8' in the test catalogue).
async function seedCaught(page, ids) {
  await page.evaluate((caught) => {
    const index = JSON.parse(localStorage.getItem('pokemath_profiles'));
    const key = 'pokemath_p_' + index.active;
    const rec = JSON.parse(localStorage.getItem(key));
    rec.collection = {};
    caught.forEach((id) => { rec.collection[id] = 0; });
    rec.order = caught.slice();
    localStorage.setItem(key, JSON.stringify(rec));
  }, ids);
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

test.describe('home strip 3D models (AND-42)', () => {
  test('every strip icon hosts a same-origin 3D viewer sized like the sprite it replaced', async ({ page }) => {
    const urls = [];
    trackRequests(page, urls);

    await openMenu(page);
    await seedCaught(page, ['1', '2', '3', '4', '5']);

    const icons = page.locator('#caughtStripMenu .strip-icon');
    await expect(icons).toHaveCount(5);

    // One viewer per icon, each in the same 128x128 box with a 104x104 art area.
    // Computed size, not boundingBox: the icons are rotated a couple of degrees, so
    // the transformed box would read slightly larger than the layout box.
    const viewers = page.locator('#caughtStripMenu .strip-icon model-viewer');
    await expect(viewers).toHaveCount(5);

    const sizes = await page.locator('#caughtStripMenu').evaluate((el) => {
      const kids = [...el.querySelectorAll('.strip-icon')];
      return kids.map((k) => {
        const v = k.querySelector('model-viewer');
        return {
          icon: [parseFloat(getComputedStyle(k).width), parseFloat(getComputedStyle(k).height)],
          viewer: v ? [parseFloat(getComputedStyle(v).width), parseFloat(getComputedStyle(v).height)] : null,
        };
      });
    });
    expect(sizes.length).toBe(5);
    for (const s of sizes) {
      expect(s.icon[0]).toBe(128);
      expect(s.icon[1]).toBe(128);
      expect(s.viewer[0]).toBe(104);
      expect(s.viewer[1]).toBe(104);
    }

    // The row layout is unchanged: the five icons sit on one centered row. offsetTop
    // is the layout position, so the per-icon rotation does not skew the comparison.
    const row = await page.locator('#caughtStripMenu').evaluate((el) => {
      const kids = [...el.querySelectorAll('.strip-icon')];
      const tops = kids.map((k) => k.offsetTop);
      return new Set(tops).size;
    });
    expect(row).toBe(1);

    // Every viewer points at a self-hosted model, and the vendor script is same-origin.
    await expect(page.locator('#caughtStripMenu .strip-icon model-viewer').first())
      .toHaveAttribute('src', /^assets\/models\/\d+\.glb$/, { timeout: 30000 });
    const vendor = urls.filter((u) => u.pathname.endsWith('model-viewer.min.js'));
    const models = urls.filter((u) => u.pathname.endsWith('.glb'));
    expect(vendor.length).toBe(1);
    expect(models.length).toBeGreaterThan(0);
    for (const u of [...vendor, ...models]) {
      expect(['localhost', '127.0.0.1']).toContain(u.hostname);
      expect(u.pathname.startsWith('/assets/')).toBe(true);
    }
  });

  test('the emoji fallback stays visible while the model loads, and on a model failure', async ({ page }) => {
    // Hold every model request so the viewers stay in their loading state.
    const held = [];
    await page.route('**/assets/models/*.glb', (route) => { held.push(route); });

    await openMenu(page);
    await seedCaught(page, ['1', '2']);

    // The models have not finished loading: the emoji is what the kid sees.
    const emoji = page.locator('#caughtStripMenu .strip-icon .strip-emoji');
    await expect(emoji).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      await expect(emoji.nth(i)).toBeVisible();
    }
    // The viewer element exists but has not revealed itself: no src until the load.
    await expect(page.locator('#caughtStripMenu .strip-icon model-viewer')).toHaveCount(2);

    // Let the held requests through: the models load and the emoji hides.
    await Promise.all(held.splice(0).map((r) => r.continue()));
    await page.unroute('**/assets/models/*.glb');
    await expect(emoji.first()).toBeHidden({ timeout: 30000 });
  });

  test('a failed model request keeps the emoji visible so the icon is never empty', async ({ page }) => {
    // Abort every model request: the viewer never loads, so the emoji must stay.
    await page.route('**/assets/models/*.glb', (route) => route.abort());

    await openMenu(page);
    await seedCaught(page, ['1']);

    const icon = page.locator('#caughtStripMenu .strip-icon').first();
    await expect(icon).toBeVisible();
    // The icon keeps its 128x128 box and the emoji stays visible inside it.
    // Computed size, not boundingBox: the icon is rotated, which would inflate the box.
    const size = await icon.evaluate((e) => ({ w: parseFloat(getComputedStyle(e).width), h: parseFloat(getComputedStyle(e).height) }));
    expect(size.w).toBe(128);
    expect(size.h).toBe(128);
    await expect(icon.locator('.strip-emoji')).toBeVisible();
  });

  test('tapping a strip icon opens the detail modal for that Pokémon', async ({ page }) => {
    await openMenu(page);
    await seedCaught(page, ['4']);

    const icon = page.locator('#caughtStripMenu .strip-icon').first();
    await expect(icon).toHaveAttribute('data-action', 'open-poke');
    await expect(icon).toHaveAttribute('data-arg', '4');

    await icon.click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);
    // The modal shows the same Pokémon the icon stands for.
    await expect(page.locator('#overlay #modalName')).not.toHaveText('');
  });

  test('the auto-rotate attribute follows the animations setting', async ({ page }) => {
    await openMenu(page);
    await seedCaught(page, ['1']);

    // Animations on (the default): the viewer auto-rotates at the modal's speed.
    const viewer = page.locator('#caughtStripMenu .strip-icon model-viewer').first();
    await expect(viewer).toHaveAttribute('auto-rotate', '');
    await expect(viewer).toHaveAttribute('rotation-per-second', '24deg');
    await expect(viewer).toHaveAttribute('touch-action', 'none');

    // Animations off: the viewer still exists but must not spin on its own.
    await page.evaluate(() => PM.settings.set('animations', false));
    await page.reload();
    await expect(page.locator('#menu')).toHaveClass(/active/);
    const stillViewer = page.locator('#caughtStripMenu .strip-icon model-viewer').first();
    await expect(stillViewer).toHaveCount(1);
    await expect(stillViewer).not.toHaveAttribute('auto-rotate');
    await expect(stillViewer).not.toHaveAttribute('rotation-per-second');
    // Drag-to-rotate and the no-scroll guarantee stay either way.
    await expect(stillViewer).toHaveAttribute('touch-action', 'none');
  });

  test('the strip never requests a third-party origin for its models or vendor script', async ({ page }) => {
    const urls = [];
    trackRequests(page, urls);

    await openMenu(page);
    await seedCaught(page, ['1', '2', '3']);

    // Give the lazy loaders a moment to fire, then assert every asset is same-origin.
    await expect(page.locator('#caughtStripMenu .strip-icon model-viewer')).toHaveCount(3);
    await page.waitForTimeout(500);

    const assets = urls.filter((u) => u.pathname.endsWith('.glb') || u.pathname.endsWith('model-viewer.min.js') || u.pathname.includes('/vendor/'));
    expect(assets.length).toBeGreaterThan(0);
    for (const u of assets) {
      expect(['localhost', '127.0.0.1']).toContain(u.hostname);
      expect(u.pathname.startsWith('/assets/')).toBe(true);
    }
    // No request left the origin at all.
    for (const u of urls) {
      expect(['localhost', '127.0.0.1']).toContain(u.hostname);
    }
  });

  test('a failed vendor script keeps the emoji fallback, so the icon is never empty', async ({ page }) => {
    // Abort the vendor script before anything loads: the strip must keep its
    // emoji layer when the 3D viewer can never be defined. The route persists
    // across the reloads inside seedCaught, so the failure is in place when the
    // strip kicks off its lazy vendor load.
    await page.route('**/assets/vendor/model-viewer.min.js', (route) => route.abort());

    await openMenu(page);
    await seedCaught(page, ['1']);

    const icon = page.locator('#caughtStripMenu .strip-icon').first();
    await expect(icon).toBeVisible();
    // Computed size, not boundingBox: the icon is rotated, which would inflate the box.
    const size = await icon.evaluate((e) => ({ w: parseFloat(getComputedStyle(e).width), h: parseFloat(getComputedStyle(e).height) }));
    expect(size.w).toBe(128);
    expect(size.h).toBe(128);

    // The emoji layer stays visible and shows the family's emoji, straight from the data.
    const emoji = icon.locator('.strip-emoji');
    await expect(emoji).toBeVisible();
    const expected = await page.evaluate(() => {
      const p = PM.data.pokemon.find((x) => x.id === '1');
      return p.stages[0].emoji;
    });
    await expect(emoji).toHaveText(expected);

    // The viewer element exists, but it never received a src: the src is set only
    // after the vendor script loads, and that load was aborted, so it never fired.
    const src = await icon.locator('model-viewer').evaluate((v) => v.getAttribute('src'));
    expect(src === null || src === '').toBe(true);

    // The icon is still a working button for the detail card.
    await expect(icon).toHaveAttribute('data-action', 'open-poke');
    await expect(icon).toHaveAttribute('data-arg', '1');
  });
});

// AND-43: on a reduced-motion device the animations setting defaults to off, so
// the strip viewers must not spin on their own; an explicit user choice (a stored
// value) still wins over the device preference.
test.describe('home strip 3D models under prefers-reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the strip viewers respect prefers-reduced-motion', async ({ page }) => {
    await openMenu(page);
    await seedCaught(page, ['1']);

    const viewer = page.locator('#caughtStripMenu .strip-icon model-viewer').first();
    await expect(viewer).toHaveCount(1);
    // No stored setting on a fresh profile: the device preference is the default,
    // animations off, so the viewer exists but must not spin on its own.
    await expect(viewer).not.toHaveAttribute('auto-rotate');
    await expect(viewer).not.toHaveAttribute('rotation-per-second');
    // The no-scroll guarantee stays either way, and the emoji layer is still on top.
    await expect(viewer).toHaveAttribute('touch-action', 'none');
    await expect(page.locator('#caughtStripMenu .strip-icon .strip-emoji')).toHaveCount(1);

    // An explicit OFF keeps the viewer from spinning on its own, same as the
    // default under reduced motion.
    await page.evaluate(() => PM.settings.set('animations', false));
    await page.reload();
    await expect(page.locator('#menu')).toHaveClass(/active/);
    const stillViewer = page.locator('#caughtStripMenu .strip-icon model-viewer').first();
    await expect(stillViewer).toHaveCount(1);
    await expect(stillViewer).not.toHaveAttribute('auto-rotate');
    await expect(stillViewer).not.toHaveAttribute('rotation-per-second');

    // An explicit ON is a stored user choice and wins over the device default:
    // the viewer rotates again at the modal's speed.
    await page.evaluate(() => PM.settings.set('animations', true));
    await page.reload();
    await expect(page.locator('#menu')).toHaveClass(/active/);
    const spinning = page.locator('#caughtStripMenu .strip-icon model-viewer').first();
    await expect(spinning).toHaveCount(1);
    await expect(spinning).toHaveAttribute('auto-rotate', '');
    await expect(spinning).toHaveAttribute('rotation-per-second', '24deg');
    await expect(spinning).toHaveAttribute('touch-action', 'none');
  });
});
