// Catch-cadence helpers (U02): a Pokémon is caught only after a random 3, 4 or 5
// correct answers given on the first try (see js/core/session.js `catchDue`).
// The e2e flow used to assume "one correct answer -> catch card", so every helper
// here answers the current question correctly and, when the cadence says "not yet",
// simply waits for the next question and tries again. The visible outcome (the
// #overlay catch card) is what the tests assert on, exactly as before — they just
// no longer expect a catch on the very first answer.
const { expect } = require('@playwright/test');

// The correct answer for the question currently on screen, read from live state.
// Choice subjects expose `question.answer`; English exposes `question.en`.
async function currentAnswer(page) {
  return page.evaluate(() => {
    const q = window.question || {};
    return String(q.answer !== undefined ? q.answer : q.en);
  });
}

// Click the option button whose label is the correct answer. Choice labels may
// carry an emoji prefix ("🍎 5"), so match the exact label or a trailing word.
async function clickCorrect(page) {
  const answer = await currentAnswer(page);
  expect(answer, 'the page exposes the correct answer').not.toBe('');
  const index = await page.evaluate((a) => {
    const buttons = [...document.querySelectorAll('#enOptions .en-option')];
    return buttons.findIndex((b) => {
      const t = b.textContent.trim();
      return t === a || t.endsWith(' ' + a);
    });
  }, answer);
  expect(index, `option "${answer}" is shown`).toBeGreaterThanOrEqual(0);
  await page.locator('#enOptions .en-option').nth(index).click();
}

// True while the catch card (#overlay) is open.
async function isCatchOpen(page) {
  return page.evaluate(() => document.getElementById('overlay').classList.contains('active'));
}

// Wait until the next question replaces the current one. A correct answer without a
// catch pauses 900ms (js/ui/session.js `afterNoCatch`) before the next question, and
// the feedback line is cleared when it loads. On the LAST question the session ends
// instead: `finish()` shows the #sessionEnd card and never clears the feedback, so
// the wait also resolves when the end card is on screen (there is no next question
// to appear then, and the option buttons are hidden along with the game screen).
async function waitNextQuestion(page) {
  await page.waitForFunction(() => {
    const fb = document.getElementById('feedback');
    const end = document.getElementById('sessionEnd');
    if (end && end.classList.contains('active')) return true;
    return fb && fb.textContent === '';
  }, null, { timeout: 5000 });
  const ended = await page.evaluate(() => {
    const end = document.getElementById('sessionEnd');
    return !!(end && end.classList.contains('active'));
  });
  if (!ended) {
    await expect(page.locator('#enOptions .en-option').first()).toBeVisible();
  }
}

// Close the catch card via the primary "Далі!" action and wait for it to close.
// The wide modal (AND-38) also has a corner ✕ button with the same data-action,
// so the locator is scoped to the big primary button to stay unambiguous.
async function closeCatch(page) {
  await page.locator('#overlay .catch-actions [data-action="close-modal"]').click();
  await expect(page.locator('#overlay')).not.toHaveClass(/active/);
}

// Answer the current question correctly. Returns true when that answer earned a catch
// (the #overlay is open); false when the cadence said "not yet" and the session moved
// on to the next question.
async function answerOnce(page) {
  await expect(page.locator('#enOptions .en-option').first()).toBeVisible();
  await clickCorrect(page);
  // The click handler runs synchronously: either the catch card opens now, or the
  // next question is scheduled. Give the DOM a beat, then read the outcome.
  await page.waitForTimeout(50);
  return isCatchOpen(page);
}

// Answer correctly until a Pokémon is caught. The cadence is a random 3–5, so the
// loop is bounded but generous; it throws if the app never catches (a real bug).
async function answerUntilCatch(page, { maxTries = 8 } = {}) {
  for (let i = 0; i < maxTries; i++) {
    if (await answerOnce(page)) return i + 1;
    await waitNextQuestion(page);
  }
  throw new Error(`no catch after ${maxTries} correct answers`);
}

module.exports = {
  currentAnswer,
  clickCorrect,
  isCatchOpen,
  waitNextQuestion,
  closeCatch,
  answerOnce,
  answerUntilCatch,
};