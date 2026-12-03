// S01: menu, game and catalog make zero requests to other origins, and sprites really load.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');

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

  await page.goto('/');
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#game')).toBeVisible();

  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
