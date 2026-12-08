// Menu top bar: the "Колекція" button lives in the header row between the player
// switch and the settings/theme icon buttons, and all top buttons stay on ONE line
// (no wrap, no horizontal scroll) at every supported viewport.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');

const VIEWPORTS = [
  { name: 'mac 1440x900', width: 1440, height: 900 },
  { name: 'ipad 820x1180', width: 820, height: 1180 },
  { name: 'phone 390x844', width: 390, height: 844 },
];

const TOP_BUTTONS = ['#profileSwitch', '[data-testid="open-collection"]', '#pmSettingsBtnMenu', '#menuThemeBtn'];

for (const vp of VIEWPORTS) {
  test(`collection button sits in the header row between the player button and settings (${vp.name})`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await openMenu(page, { name: 'Аня', grade: 2 });

    // The button is a direct child of the header, never inside the caught strip row.
    const head = page.locator('#menu .menu-head');
    const catalog = page.getByTestId('open-collection');
    await expect(catalog).toBeVisible();
    await expect(catalog).toHaveText('Колекція');
    expect(await catalog.evaluate((el) => el.parentElement.classList.contains('menu-head'))).toBe(true);
    await expect(page.locator('#menu .collection-row')).not.toContainText('Колекція');

    // DOM order in the header: player switch -> collection -> settings -> theme.
    const order = await head.evaluate((el) => {
      const ids = [...el.querySelectorAll('button')].map((b) => b.dataset.testid || b.id);
      return ids;
    });
    expect(order).toEqual(['profile-switch', 'open-collection', 'pmSettingsBtnMenu', 'menuThemeBtn']);

    // All four buttons share one visual line: their vertical bands overlap.
    const boxes = [];
    for (const sel of TOP_BUTTONS) {
      const box = await page.locator(sel).boundingBox();
      expect(box, `${sel} is visible in the header`).toBeTruthy();
      boxes.push(box);
    }
    const top = Math.max(...boxes.map((b) => b.y));
    const bottom = Math.min(...boxes.map((b) => b.y + b.height));
    expect(bottom - top, 'all top buttons overlap on the same line').toBeGreaterThan(0);

    // One single line: no horizontal scroll and the header does not wrap to two rows.
    const oneRow = await head.evaluate((el) => el.getBoundingClientRect().height < 140);
    expect(oneRow, 'header is a single row').toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test('collection button opens the catalog from its new spot in the header', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 2 });
  await page.getByTestId('open-collection').click();
  await expect(page.locator('#catalog')).toHaveClass(/active/);
  await page.locator('#catalog [data-action="go-menu"]').click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
});