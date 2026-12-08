// Daily badge (E02/AND-13): the medal plate on the menu, the earned state after a
// finished session, the per-kid count, and the gentle "new day" reset that keeps
// the history. The copy never turns negative and the count never drops.
//
// U02 catch cadence: a Pokémon is caught only after a random 3–5 correct first-try
// answers, so the session loop below answers correctly and dismisses the catch card
// only when one appears (see catch-helper.js).
const { test, expect } = require('@playwright/test');
const { openMenu, createKid, activeRecord } = require('./profiles-helper');
const { answerOnce, closeCatch } = require('./catch-helper');

// Taps the right answer on the current question. If the cadence earns a catch, closes
// the catch card; otherwise waits for the next question -- or for the session-end
// screen, when that was the last question (the fixed 8-answer loop must not hang on
// a next question that never comes when the final answer earns no catch).
async function answerCorrectly(page) {
  const caught = await answerOnce(page);
  if (caught) {
    await closeCatch(page);
  } else {
    await page.waitForFunction(() => {
      const fb = document.getElementById('feedback');
      const end = document.getElementById('sessionEnd');
      return (fb && fb.textContent === '') || !!(end && end.classList.contains('active'));
    }, null, { timeout: 5000 });
  }
}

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

test('menu: badge plate starts gentle at 0 days', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Аня', grade: 0 });
  await expect(page.locator('#dailyBadge')).toBeVisible();
  await expect(page.locator('#dailyBadge')).not.toHaveClass(/earned/);
  await expect(page.locator('#badgeLine')).toHaveText("Пограй сьогодні — і значок з'явиться! Днів зіграно: 0");
  expect(errors).toEqual([]);
});

test('finished session earns the badge and it survives a reload', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Аня', grade: 2 });
  await page.getByTestId('start-math-7').click();  // U01: a session is started from a subject tile
  await expect(page.locator('#game')).toHaveClass(/active/);
  for (let i = 0; i < 8; i++) await answerCorrectly(page);
  await expect(page.locator('#sessionEnd')).toHaveClass(/active/);
  const today = await localKey(page, 0);
  const rec = await activeRecord(page);
  expect(rec.stats.days).toContain(today);
  await page.locator('[data-testid="session-exit"]').click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await expect(page.locator('#dailyBadge')).toHaveClass(/earned/);
  await expect(page.locator('#badgeLine')).toHaveText('Сьогодні вже є значок! Молодець! Днів зіграно: 1');
  // The badge is stored per profile, so a reload shows it again.
  await page.reload();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await expect(page.locator('#dailyBadge')).toHaveClass(/earned/);
  await expect(page.locator('#badgeLine')).toHaveText('Сьогодні вже є значок! Молодець! Днів зіграно: 1');
  expect(errors).toEqual([]);
});

test('a second kid has its own badge state; the first keeps hers', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Аня', grade: 2 });
  await page.getByTestId('start-math-7').click();
  await expect(page.locator('#game')).toHaveClass(/active/);
  for (let i = 0; i < 8; i++) await answerCorrectly(page);
  await expect(page.locator('#sessionEnd')).toHaveClass(/active/);
  await page.locator('[data-testid="session-exit"]').click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await expect(page.locator('#dailyBadge')).toHaveClass(/earned/);

  // Add a second kid of the same grade from the switcher: her plate starts at 0.
  await page.locator('#profileSwitch').click();
  await expect(page.locator('#profiles')).toHaveClass(/active/);
  await page.locator('#profileAdd').click();
  await createKid(page, { name: 'Іван', grade: 2 });
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await expect(page.locator('#dailyBadge')).not.toHaveClass(/earned/);
  await expect(page.locator('#badgeLine')).toHaveText("Пограй сьогодні — і значок з'явиться! Днів зіграно: 0");

  // Back to the first kid: her earned badge is still there.
  await page.locator('#profileSwitch').click();
  await page.locator('.kid-card', { hasText: 'Аня' }).click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await expect(page.locator('#dailyBadge')).toHaveClass(/earned/);
  await expect(page.locator('#badgeLine')).toHaveText('Сьогодні вже є значок! Молодець! Днів зіграно: 1');
  expect(errors).toEqual([]);
});

test('a new local day resets the plate visually and keeps the history', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Аня', grade: 0 });
  // Yesterday was played, today is not: the plate resets to the invitation, the count stays.
  const yesterday = await localKey(page, -1);
  await page.evaluate((list) => {
    const index = JSON.parse(localStorage.getItem('pokemath_profiles'));
    const key = 'pokemath_p_' + index.active;
    const rec = JSON.parse(localStorage.getItem(key));
    rec.stats = Object.assign({}, rec.stats, { days: list });
    localStorage.setItem(key, JSON.stringify(rec));
  }, [yesterday]);
  await page.reload();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await expect(page.locator('#dailyBadge')).not.toHaveClass(/earned/);
  await expect(page.locator('#badgeLine')).toHaveText("Пограй сьогодні — і значок з'явиться! Днів зіграно: 1");
  expect(errors).toEqual([]);
});