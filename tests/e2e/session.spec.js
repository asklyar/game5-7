// Session (E01, reshaped by U01): every play is a session of 8 questions of one subject,
// progress dots, catch reveal, calm end card. Nothing here times out or fails.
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

test('game shows 8 progress dots; a full session of 8 ends on the calm card, stats saved per kid', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Аня', grade: 2 });
  await page.getByTestId('start-nature-7').click();
  await expect(page.locator('#game')).toHaveClass(/active/);
  await expect(page.locator('#sessionDots .session-dot')).toHaveCount(8);

  for (let i = 0; i < 8; i++) {
    await expect(page.locator('#sessionDots .session-dot.current')).toHaveCount(1);
    await expect(page.locator('#sessionDots .session-dot.done')).toHaveCount(i);
    await answerCorrectly(page);
  }

  await expect(page.locator('#sessionEnd')).toHaveClass(/active/);
  await expect(page.locator('#sessionEnd h1')).toHaveText('Молодець! До завтра!');
  await expect(page.locator('#sessionEndList li').first()).toBeVisible();
  await expect(page.getByTestId('session-again')).toBeVisible();
  await expect(page.getByTestId('session-exit')).toBeVisible();

  const record = await activeRecord(page);
  expect(record.stats.sessions).toBe(1);
  expect(record.stats.lastDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(record.stats.asked.nature).toBe(8);
  expect(record.lastSubject).toBe('nature');
  expect(errors).toEqual([]);
});

test('a wrong try does not end the session; the same question gets another try (soft amber, no red)', async ({ page }) => {
  const errors = watchErrors(page);
  await openMenu(page, { name: 'Іван', grade: 0 });
  await page.getByTestId('start-math-5').click();
  await expect(page.locator('#enOptions .en-option').first()).toBeVisible();
  const wrong = await page.evaluate(() => {
    const answer = String(typeof question.answer !== 'undefined' ? question.answer : question.en);
    const labels = [...document.querySelectorAll('#enOptions .en-option')].map((b) => b.textContent);
    return labels.findIndex((t) => t !== answer && !t.endsWith(' ' + answer));
  });
  await page.locator('#enOptions .en-option').nth(wrong).click();
  await expect(page.locator('#feedback')).toHaveClass(/bad/);
  await expect(page.locator('#feedback')).toContainText('Спробуй ще');
  await expect(page.locator('#enOptions .en-option.wrong')).toHaveCount(1);
  await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  await expect(page.locator('#sessionDots .session-dot.current')).toHaveCount(1);
  await expect(page.locator('#sessionDots .session-dot.done')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the session size setting still works (10 dots); the back arrow ends the session without stats', async ({ page }) => {
  await openMenu(page, { name: 'Оля', grade: 0 });
  await page.evaluate(() => PM.settings.set('sessionSize', 10));
  await page.getByTestId('start-en-5').click();
  await expect(page.locator('#sessionDots .session-dot')).toHaveCount(10);
  await page.locator('#game [data-action="go-menu"]').click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  const record = await activeRecord(page);
  expect(record.stats.sessions).toBeUndefined();
});

test('"Ще раз" starts a new session of the same subject; "Меню" goes back to the menu', async ({ page }) => {
  await openMenu(page, { name: 'Петро', grade: 0 });
  await page.getByTestId('start-ukr-5').click();
  for (let i = 0; i < 8; i++) await answerCorrectly(page);
  await expect(page.locator('#sessionEnd')).toHaveClass(/active/);
  await page.getByTestId('session-again').click();
  await expect(page.locator('#game')).toHaveClass(/active/);
  await expect(page.locator('#sessionDots .session-dot')).toHaveCount(8);
  await expect(page.locator('#sessionDots .session-dot.done')).toHaveCount(0);
  for (let i = 0; i < 8; i++) await answerCorrectly(page);
  await page.getByTestId('session-exit').click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
  const record = await activeRecord(page);
  expect(record.stats.sessions).toBe(2);
  expect(record.stats.asked.ukr).toBe(16);
});
