// Weekly streak (E03): 7 dots on the menu, a played day is saved after a
// finished session, and the line stays gentle. Nothing resets to zero.
const { test, expect } = require('@playwright/test');
const { openMenu, activeRecord } = require('./profiles-helper');

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

// Local YYYY-MM-DD for "today + offset days", computed in the page's own timezone.
function localKey(page, offset) {
  return page.evaluate((o) => {
    const d = new Date();
    d.setDate(d.getDate() + o);
    const p = (n) => (n < 10 ? '0' : '') + n;
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }, offset);
}

test('menu: weekly row shows 7 dots and starts gently at 0 of 7', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Аня', grade: 0 });
  await expect(page.locator('#weekStreak')).toBeVisible();
  await expect(page.locator('[data-testid="week-dots"] .week-dot')).toHaveCount(7);
  await expect(page.locator('[data-testid="week-title"]')).toHaveText('Цього тижня: 0 з 7 днів');
  expect(errors).toEqual([]);
});

test('finished session adds today to the streak and the menu shows it', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Аня', grade: 2 });
  await page.locator('[data-testid="start-session"]').click();
  await expect(page.locator('#game')).toHaveClass(/active/);
  for (let i = 0; i < 8; i++) {
    await expect(page.locator('#enOptions .en-option').first()).toBeVisible();
    const index = await page.evaluate(() => {
      const answer = String(typeof question.answer !== 'undefined' ? question.answer : question.en);
      const labels = [...document.querySelectorAll('#enOptions .en-option')].map((b) => b.textContent);
      return labels.findIndex((t) => t === answer || t.endsWith(' ' + answer));
    });
    await page.locator('#enOptions .en-option').nth(index).click();
    await expect(page.locator('#overlay')).toHaveClass(/active/);
    await page.locator('#overlay [data-action="close-modal"]').click();
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  }
  await expect(page.locator('#sessionEnd')).toHaveClass(/active/);
  const today = await localKey(page, 0);
  const rec = await activeRecord(page);
  expect(rec.stats.days).toContain(today);
  await page.locator('[data-testid="session-next"]').click();
  await page.locator('[data-testid="session-exit"]').click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await expect(page.locator('[data-testid="week-title"]')).toHaveText('Цього тижня: 1 з 7 днів');
  expect(errors).toEqual([]);
});

test('seeded week: pause day covers one missed day, goal line shows', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Аня', grade: 0 });
  // Days of the current Monday-start week up to today: Mon, Wed, Thu played; Tue missed.
  const today = await page.evaluate(() => {
    const d = new Date();
    const dow = (d.getDay() + 6) % 7; // 0 = Monday
    const mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow);
    return { dow, mon: [mon.getFullYear(), mon.getMonth(), mon.getDate()] };
  });
  // Only run the seeded check when today is Thursday or later, so Mon..Thu exist and Tue is past.
  test.skip(today.dow < 3, 'needs Tuesday to be past');
  const days = await page.evaluate((info) => {
    const p = (n) => (n < 10 ? '0' : '') + n;
    const out = [];
    [0, 2, 3].forEach((i) => {
      const d = new Date(info.mon[0], info.mon[1], info.mon[2] + i);
      out.push(d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()));
    });
    return out;
  }, today);
  await page.evaluate((list) => {
    const index = JSON.parse(localStorage.getItem('pokemath_profiles'));
    const key = 'pokemath_p_' + index.active;
    const rec = JSON.parse(localStorage.getItem(key));
    rec.stats = Object.assign({}, rec.stats, { days: list });
    localStorage.setItem(key, JSON.stringify(rec));
  }, days);
  await page.reload();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await expect(page.locator('[data-testid="week-title"]')).toHaveText('Цього тижня: 3 з 7 днів');
  await expect(page.locator('#weekDots .week-dot.pause')).toHaveCount(1);
  await expect(page.locator('#weekLine')).toHaveText('Ціль на тиждень досягнуто. Молодець!');
  expect(errors).toEqual([]);
});
