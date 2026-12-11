// U01 UI redesign: menu tiles, "play" = last subject, game layout fits the viewport,
// no horizontal scroll, catch celebration, no console errors, no third-party requests.
//
// U02 catch cadence: a Pokémon is caught only after a random 3–5 correct first-try
// answers, so the helpers from catch-helper.js (answerOnce / answerUntilCatch) are
// used instead of a local "one correct answer -> catch card" assumption.
const { test, expect } = require('@playwright/test');
const { openMenu, activeRecord } = require('./profiles-helper');
const { answerOnce, answerUntilCatch, closeCatch, isCatchOpen } = require('./catch-helper');

const VIEWPORTS = [
  { name: 'mac 1440x900', width: 1440, height: 900 },
  { name: 'ipad 820x1180', width: 820, height: 1180 },
  { name: 'phone 390x844', width: 390, height: 844 },
];

// Answer correctly and, when the session still has questions, dismiss the catch card
// if the cadence earned one. `closeModal` keeps the old signature: false means leave
// whatever is on screen (e.g. the open catch card) for the test to assert on.
//
// Clicks are retried until the option buttons stop moving: the question animation
// (and the 900ms afterNoCatch pause) can leave the DOM mid-swap, and a stale click
// would answer nothing and silently desync the session.
async function answerCorrectly(page, closeModal = true) {
  await page.waitForFunction(() => {
    const fb = document.getElementById('feedback');
    const end = document.getElementById('sessionEnd');
    const opts = document.getElementById('enOptions');
    return !!(end && end.classList.contains('active')) ||
      (!!fb && fb.textContent === '' && !!opts && opts.children.length > 0 &&
        document.getElementById('game').classList.contains('active'));
  }, null, { timeout: 8000 });
  await answerOnce(page);
  if (closeModal && await isCatchOpen(page)) {
    await closeCatch(page);
  }
}

const noHScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const fitsHeight = (page) => page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight);
const canReach = (page, sel) => page.locator(sel).first().isVisible();

// The answer buttons slide in (answer-in, 0.4s, staggered per button). While one is
// still moving, its transformed box sticks a few px below the fold and transiently
// makes the document taller than the viewport, so a measurement taken mid-animation
// would see a phantom overflow. Wait until every option button has settled before
// asserting on the layout: that is the state the kid actually sees and taps.
async function waitOptionsSettled(page) {
  await page.waitForFunction(() => {
    const buttons = [...document.querySelectorAll('#enOptions .en-option')];
    return buttons.length > 0 && buttons.every((b) =>
      b.getAnimations().every((a) => a.playState === 'finished' || a.playState === 'idle'));
  }, null, { timeout: 5000 });
}

function watch(page) {
  const errors = [];
  const hosts = new Set();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  // Same-origin convention as models3d.spec.js: only http(s) requests count as
  // "third-party" candidates; blob:/data: URLs are same-origin by definition.
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (!['http:', 'https:'].includes(u.protocol)) return;
    hosts.add(u.hostname);
  });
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
    if (await isCatchOpen(page)) {
      await closeCatch(page);
    }
    for (let i = 0; i < 7; i++) await answerCorrectly(page);
    await expect(page.locator('#sessionEnd')).toHaveClass(/active/);
    expect(await noHScroll(page)).toBe(true);
    expect(w.errors).toEqual([]);
  });
}

// The menu grew two plates (daily badge E02, weekly streak E03) since this spec was
// written, so on short viewports it is a scrollable content page: the guarantee is
// "no horizontal scroll and every control reachable", not "fits without scrolling"
// (that only holds on tall viewports like the iPad). The game and end screens are
// fixed-size stages and must fit the viewport exactly.
//
// This is the longest spec in the suite: 2 viewports x 4 subjects x 3 answers, and
// every answer pays the app's 900ms afterNoCatch pause plus the option entry
// animation, so it needs well over the default 30s test timeout on slower CI
// runners. Give it an explicit, generous budget instead of letting the default cut
// it off mid-run.
test('menu has no horizontal scroll at any viewport and stays fully reachable; game fits 1440x900 and 390x844 for every subject', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openMenu(page, { name: 'Аня', grade: 2 });
  expect(await noHScroll(page), 'menu 1440x900: no horizontal scroll').toBe(true);
  for (const sel of ['#profileSwitch', '[data-testid="open-collection"]', '#playLast', '#subjectGrid', '#dailyBadge', '#weekStreak']) {
    await page.locator(sel).first().scrollIntoViewIfNeeded();
    expect(await canReach(page, sel), `menu control ${sel} is reachable`).toBe(true);
  }
  if (await fitsHeight(page)) {
    // Tall viewports (iPad): everything is visible without scrolling.
    expect(await page.locator('#weekStreak').isVisible()).toBe(true);
  }
  for (const vp of [VIEWPORTS[0], VIEWPORTS[2]]) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const subject of ['math', 'ukr', 'en', 'nature']) {
      await page.locator('#game [data-action="go-menu"]:visible, #menu.active').first().waitFor();
      if (await page.locator('#game.active').count()) await page.locator('#game [data-action="go-menu"]').click();
      await page.getByTestId(`start-${subject}-7`).click();
      await expect(page.locator('#game')).toHaveClass(/active/);
      for (let i = 0; i < 3; i++) {
        await waitOptionsSettled(page);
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
  // The U02 cadence is random 3–5, so keep answering correctly until the catch card
  // actually opens, then assert on it.
  await answerUntilCatch(page);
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
  await answerUntilCatch(page);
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
