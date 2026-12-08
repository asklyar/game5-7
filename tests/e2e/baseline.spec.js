// Baseline e2e of the current game behaviour — see TASKS.md T03.
// These tests lock what `index.html` does today so later refactors (T04–T09)
// can move code around without changing the child's experience.
//
// U02 catch cadence: a Pokémon is caught only after a random 3–5 correct first-try
// answers, so these tests answer correctly until the catch card (#overlay) appears —
// see catch-helper.js. The assertions are unchanged; they just no longer expect a
// catch on the very first answer.
const { test, expect } = require('@playwright/test');
const { openMenu, activeRecord } = require('./profiles-helper');
const { answerUntilCatch } = require('./catch-helper');

async function startGame(page, mode, level) {
  await page.getByTestId(`start-${mode}-${level}`).click();
  await expect(page.locator('#game')).toBeVisible();
}

async function readQuestion(page) {
  return (await page.locator('#question').textContent()).trim();
}

test.describe('menu', () => {
  // U01: grade comes from the active profile, so the menu shows 4 tiles for that grade only.
  test('shows four subject tiles for the active grade (grade 0 -> level 5, grade 2 -> level 7)', async ({ page }) => {
    await openMenu(page, { grade: 0 });
    await expect(page.locator('#menu')).toBeVisible();
    await expect(page.locator('#subjectGrid .tile')).toHaveCount(4);
    for (const mode of ['math', 'ukr', 'en', 'nature']) {
      await expect(page.getByTestId(`start-${mode}-5`)).toBeVisible();
      await expect(page.getByTestId(`start-${mode}-7`)).toHaveCount(0);
    }
    await page.reload();
    await page.getByTestId('profile-switch').click();
    await page.getByRole('button', { name: '+ Новий гравець' }).click();
    await page.locator('#profileName').fill('Богдан');
    await page.locator('#profileGrade2').click();
    await page.locator('#profileSave').click();
    await expect(page.locator('#subjectGrid .tile')).toHaveCount(4);
    for (const mode of ['math', 'ukr', 'en', 'nature']) {
      await expect(page.getByTestId(`start-${mode}-7`)).toBeVisible();
      await expect(page.getByTestId(`start-${mode}-5`)).toHaveCount(0);
    }
    await expect(page.locator('.level-card')).toHaveCount(0);
  });
});

test.describe('math', () => {
  test('level 5: correct answers show praise and catch', async ({ page }) => {
    await openMenu(page);
    await startGame(page, 'math', 5);

    const text = await readQuestion(page);
    expect(text).toMatch(/\d+\s*[+−]\s*\d+\s*=\s*\?/);

    // Answer correctly until the cadence earns a catch (3–5 first-try correct answers).
    await answerUntilCatch(page);

    await expect(page.locator('#feedback')).toHaveText(/Молодець/);
    await expect(page.locator('#overlay')).toHaveClass(/active/);
  });

  test('level 5: wrong answer invites another try', async ({ page }) => {
    await openMenu(page);
    await startGame(page, 'math', 5);

    const correct = await page.evaluate(() => String(window.question.answer));
    await page.locator("#enOptions .en-option").filter({ hasNotText: new RegExp("^" + correct + "$") }).first().click();

    await expect(page.locator('#feedback')).toHaveText(/Спробуй ще/);
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  });
});

test.describe('english', () => {
  test('level 5: choosing the right translation catches a Pokémon', async ({ page }) => {
    await openMenu(page);
    await startGame(page, 'en', 5);

    // Answer correctly until the cadence earns a catch (3–5 first-try correct answers).
    await answerUntilCatch(page);

    await expect(page.locator('#feedback')).toHaveText(/Молодець/);
    await expect(page.locator('#overlay')).toHaveClass(/active/);
    await expect(page.locator('#modalName')).not.toBeEmpty();
  });
});

test.describe('persistence', () => {
  test('caught count survives a reload via localStorage', async ({ page }) => {
    await openMenu(page);
    await startGame(page, 'math', 5);
    await answerUntilCatch(page);

    await expect(page.locator('#overlay')).toHaveClass(/active/);
    await page.getByRole('button', { name: 'Далі!' }).click();

    const saved = await activeRecord(page);
    expect(saved, 'the active profile is written').not.toBeNull();
    expect(saved.caught).toBeGreaterThan(0);
    expect(Object.keys(saved.collection).length).toBeGreaterThan(0);

    await page.reload();
    await expect(page.locator('#menu')).toHaveClass(/active/);

    // The menu strip shows the five most recent catches (the saved collection has one);
    // the game screen shows no strip at all.
    await expect(page.locator('#caughtStripMenu .strip-icon')).toHaveCount(Math.min(Object.keys(saved.collection).length, 5));
  });
});