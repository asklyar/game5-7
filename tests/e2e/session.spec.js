// Daily session (E01): fixed-length mixed round, progress dots, catch reveal,
// "До завтра!" screen, stats saved per kid. Nothing here times out or fails.
const { test, expect } = require('@playwright/test');
const { openMenu, activeRecord } = require('./profiles-helper');

// Taps the right answer on the current question (reads the answer from the page state).
async function answerCorrectly(page) {
  // Grade 2 Ukrainian questions may have 2-3 options (R10 exemption), so wait for any options.
  await expect(page.locator('#enOptions .en-option').first()).toBeVisible();
  const index = await page.evaluate(() => {
    const answer = String(typeof question.answer !== 'undefined' ? question.answer : question.en);
    const labels = [...document.querySelectorAll('#enOptions .en-option')].map((b) => b.textContent);
    return labels.findIndex((t) => t === answer || t.endsWith(' ' + answer));
  });
  expect(index).toBeGreaterThanOrEqual(0);
  await page.locator('#enOptions .en-option').nth(index).click();
  await expect(page.locator('#overlay')).toHaveClass(/active/);
  await page.locator('#overlay [data-action="close-modal"]').click();
  await expect(page.locator('#overlay')).not.toHaveClass(/active/);
}

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

test('menu: session button and size picker (default 8, choice is remembered)', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Аня', grade: 0 });
  await expect(page.locator('[data-testid="start-session"]')).toBeVisible();
  await expect(page.locator('[data-testid="session-size-8"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-testid="session-size-6"]').click();
  await expect(page.locator('[data-testid="session-size-6"]')).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await expect(page.locator('[data-testid="session-size-6"]')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('full session of 8: dots, catch reveal, "До завтра!", stats saved per kid', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Аня', grade: 2 });
  await page.locator('[data-testid="start-session"]').click();
  await expect(page.locator('#game')).toHaveClass(/active/);
  await expect(page.locator('#sessionDots .session-dot')).toHaveCount(8);

  for (let i = 0; i < 8; i++) {
    await expect(page.locator('#sessionDots .session-dot.current')).toHaveCount(1);
    await answerCorrectly(page);
  }

  await expect(page.locator('#sessionEnd')).toHaveClass(/active/);
  await expect(page.locator('#sessionEndCorrect')).toContainText('з 8');
  await expect(page.locator('#sessionEndList li').first()).toBeVisible();
  await page.locator('[data-testid="session-next"]').click();
  await expect(page.locator('#sessionBye')).toHaveClass(/active/);
  await expect(page.locator('#sessionBye h1')).toHaveText('До завтра!');

  const record = await activeRecord(page);
  expect(record.stats.sessions).toBe(1);
  expect(record.stats.lastDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  const asked = Object.values(record.stats.asked).reduce((a, b) => a + b, 0);
  expect(asked).toBe(8);
  expect(Object.keys(record.stats.asked).sort()).toEqual(['en', 'math', 'nature', 'ukr']);
  expect(errors).toEqual([]);
});

test('a wrong try does not end the session; the same question gets another try', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Іван', grade: 0 });
  await page.locator('[data-testid="session-size-6"]').click();
  await page.locator('[data-testid="start-session"]').click();
  await expect(page.locator('#enOptions .en-option').first()).toBeVisible();
  const wrong = await page.evaluate(() => {
    const answer = String(typeof question.answer !== 'undefined' ? question.answer : question.en);
    const labels = [...document.querySelectorAll('#enOptions .en-option')].map((b) => b.textContent);
    return labels.findIndex((t) => t !== answer && !t.endsWith(' ' + answer));
  });
  await page.locator('#enOptions .en-option').nth(wrong).click();
  await expect(page.locator('#feedback')).toHaveClass(/bad/);
  await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  await expect(page.locator('#sessionDots .session-dot.current')).toHaveCount(1);
  await expect(page.locator('#sessionDots .session-dot.done')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('size 10 shows ten dots; leaving from the game ends the session without stats', async ({ page }) => {
  await openMenu(page, { name: 'Оля', grade: 0 });
  await page.locator('[data-testid="session-size-10"]').click();
  await page.locator('[data-testid="start-session"]').click();
  await expect(page.locator('#sessionDots .session-dot')).toHaveCount(10);
  await page.locator('#game [data-action="go-menu"]').click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  await expect(page.locator('#sessionDots')).toBeHidden();
  const record = await activeRecord(page);
  expect(record.stats.sessions).toBeUndefined();
});

test('"Ще раз" starts a new session; "Вихід" goes back to the menu', async ({ page }) => {
  await openMenu(page, { name: 'Петро', grade: 0 });
  await page.locator('[data-testid="session-size-6"]').click();
  await page.locator('[data-testid="start-session"]').click();
  for (let i = 0; i < 6; i++) await answerCorrectly(page);
  await page.locator('[data-testid="session-next"]').click();
  await page.locator('[data-testid="session-again"]').click();
  await expect(page.locator('#sessionDots .session-dot')).toHaveCount(6);
  await expect(page.locator('#sessionDots .session-dot.done')).toHaveCount(0);
  for (let i = 0; i < 6; i++) await answerCorrectly(page);
  await page.locator('[data-testid="session-next"]').click();
  await page.locator('[data-testid="session-exit"]').click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  const record = await activeRecord(page);
  expect(record.stats.sessions).toBe(2);
});
