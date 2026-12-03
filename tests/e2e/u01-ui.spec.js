// U01 UI redesign: menu tiles, "play" = last subject, game layout fits the viewport,
// no horizontal scroll, catch celebration, no console errors, no third-party requests.
const { test, expect } = require('@playwright/test');
const { openMenu, activeRecord } = require('./profiles-helper');

const VIEWPORTS = [
  { name: 'mac 1440x900', width: 1440, height: 900 },
  { name: 'ipad 820x1180', width: 820, height: 1180 },
  { name: 'phone 390x844', width: 390, height: 844 },
];

async function answerCorrectly(page, closeModal = true) {
  await expect(page.locator('#enOptions .en-option').first()).toBeVisible();
  const index = await page.evaluate(() => {
    const answer = String(typeof question.answer !== 'undefined' ? question.answer : question.en);
    const labels = [...document.querySelectorAll('#enOptions .en-option')].map((b) => b.textContent);
    return labels.findIndex((t) => t === answer || t.endsWith(' ' + answer));
  });
  await page.locator('#enOptions .en-option').nth(index).click();
  await expect(page.locator('#overlay')).toHaveClass(/active/);
  if (closeModal) {
    await page.locator('#overlay [data-action="close-modal"]').click();
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  }
}

const noHScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const fitsHeight = (page) => page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight);

function watch(page) {
  const errors = [];
  const hosts = new Set();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', (r) => hosts.add(new URL(r.url()).hostname));
  return { errors, hosts };
}

test('menu: four subject tiles, no grade columns, icon buttons with aria-labels and >= 48px targets', async ({ page }) => {
  const w = watch(page);
  await openMenu(page, { name: 'Аня', grade: 2 });
  await expect(page.locator('#subjectGrid .tile')).toHaveCount(4);
  await expect(page.getByTestId('play-last')).toBeVisible();
  await expect(page.getByTestId('play-last')).toHaveText('Грати');
  await expect(page.getByTestId('open-collection')).toHaveText('Колекція');
  await expect(page.locator('#menu')).not.toContainText('клас');
  for (const id of ['#pmSettingsBtnMenu', '#menuThemeBtn']) {
    await expect(page.locator(id)).toHaveAttribute('aria-label', /.+/);
    const box = await page.locator(id).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(48);
    expect(box.height).toBeGreaterThanOrEqual(48);
  }
  expect(w.errors).toEqual([]);
});

test('play button continues with the last played subject (default math, remembered per kid)', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  await page.getByTestId('play-last').click();
  await expect(page.locator('#game')).toHaveClass(/active/);
  await expect(page.locator('#sessionDots .session-dot')).toHaveCount(8);
  expect((await activeRecord(page)).lastSubject).toBe('math');
  await page.locator('#game [data-action="go-menu"]').click();

  await page.getByTestId('start-nature-5').click();
  await page.locator('#game [data-action="go-menu"]').click();
  await expect(page.getByTestId('start-nature-5')).toHaveClass(/last/);
  await page.getByTestId('play-last').click();
  await expect(page.locator('#game')).toHaveClass(/active/);
  expect((await activeRecord(page)).lastSubject).toBe('nature');
  await page.reload();
  await expect(page.getByTestId('start-nature-5')).toHaveClass(/last/);
});

for (const vp of VIEWPORTS) {
  test(`no horizontal scroll: menu, game, catch card, end card (${vp.name})`, async ({ page }) => {
    const w = watch(page);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await openMenu(page, { name: 'Аня', grade: 2 });
    expect(await noHScroll(page)).toBe(true);
    await page.getByTestId('start-ukr-7').click();
    await expect(page.locator('#game')).toHaveClass(/active/);
    expect(await noHScroll(page)).toBe(true);
    await answerCorrectly(page, false);
    expect(await noHScroll(page)).toBe(true);
    await page.locator('#overlay [data-action="close-modal"]').click();
    for (let i = 0; i < 7; i++) await answerCorrectly(page);
    await expect(page.locator('#sessionEnd')).toHaveClass(/active/);
    expect(await noHScroll(page)).toBe(true);
    expect(w.errors).toEqual([]);
  });
}

test('menu fits 1440x900 without scrolling; game fits 1440x900 and 390x844 for every subject', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMenu(page, { name: 'Аня', grade: 2 });
  expect(await fitsHeight(page), 'menu 1440x900').toBe(true);
  for (const vp of [VIEWPORTS[0], VIEWPORTS[2]]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const subject of ['math', 'ukr', 'en', 'nature']) {
      await page.locator('#game [data-action="go-menu"]:visible, #menu.active').first().waitFor();
      if (await page.locator('#game.active').count()) await page.locator('#game [data-action="go-menu"]').click();
      await page.getByTestId(`start-${subject}-7`).click();
      await expect(page.locator('#game')).toHaveClass(/active/);
      for (let i = 0; i < 3; i++) {
        await expect(page.locator('#enOptions .en-option').first()).toBeVisible();
        expect(await fitsHeight(page), `game ${subject} ${vp.name} question ${i + 1}`).toBe(true);
        await answerCorrectly(page);
      }
    }
  }
});

test('catch celebration: one primary "Далі!" button and a secondary collection link; answers get a check mark class', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  await page.getByTestId('start-math-5').click();
  await answerCorrectly(page, false);
  await expect(page.locator('#enOptions .en-option.correct')).toHaveCount(1);
  await expect(page.locator('#overlay .btn.primary')).toHaveCount(1);
  await expect(page.locator('#overlay .btn.primary')).toHaveText('Далі!');
  await expect(page.locator('#overlay [data-action="close-modal-catalog"]')).toBeVisible();
});

test('no animation outside the catch card; static when animations are off', async ({ page }) => {
  await openMenu(page, { name: 'Аня', grade: 0 });
  await page.evaluate(() => PM.settings.set('animations', false));
  await page.reload();
  await page.getByTestId('start-math-5').click();
  await answerCorrectly(page, false);
  const name = await page.locator('.catch-art').evaluate((e) => getComputedStyle(e).animationName);
  expect(name).toBe('none');
});

test('no third-party requests on menu, game and end card', async ({ page }) => {
  const w = watch(page);
  await openMenu(page, { name: 'Аня', grade: 0 });
  await page.getByTestId('start-en-5').click();
  for (let i = 0; i < 8; i++) await answerCorrectly(page);
  const foreign = [...w.hosts].filter((h) => !['localhost', '127.0.0.1'].includes(h));
  expect(foreign).toEqual([]);
  expect(w.errors).toEqual([]);
});
