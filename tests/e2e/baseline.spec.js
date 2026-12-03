// Baseline e2e of the current game behaviour — see TASKS.md T03.
// These tests lock what `index.html` does today so later refactors (T04–T09)
// can move code around without changing the child's experience.
const { test, expect } = require('@playwright/test');
const { openMenu, activeRecord } = require('./profiles-helper');

// Parse "3 + 4 = ?" / "9 − 2 = ?" / "6 × 7 = ?" and evaluate it.
function solveQuestion(text) {
  const match = text.match(/(\d+)\s*([+−×])\s*(\d+)/);
  if (!match) throw new Error(`Cannot parse question: ${text}`);
  const a = Number(match[1]);
  const b = Number(match[3]);
  switch (match[2]) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    default: throw new Error(`Unknown operator in: ${text}`);
  }
}

async function startGame(page, mode, level) {
  await page.getByTestId(`start-${mode}-${level}`).click();
  await expect(page.locator('#game')).toBeVisible();
}

async function readQuestion(page) {
  return (await page.locator('#question').textContent()).trim();
}

// Pick the answer button with this number (R10: 4 number options, no keypad).
async function enterAnswer(page, value) {
  await page.locator('#enOptions .en-option').filter({ hasText: new RegExp('^' + value + '$') }).click();
}

async function answerMath(page, delta = 0) {
  const correct = solveQuestion(await readQuestion(page));
  if (delta === 0) {
    await enterAnswer(page, correct);
  } else {
    // Wrong on purpose: tap any shown option that is not the answer.
    await page.locator('#enOptions .en-option').filter({ hasNotText: new RegExp('^' + correct + '$') }).first().click();
  }
  return correct;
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
  test('level 5: correct answer shows praise', async ({ page }) => {
    await openMenu(page);
    await startGame(page, 'math', 5);

    const text = await readQuestion(page);
    expect(text).toMatch(/\d+\s*[+−]\s*\d+\s*=\s*\?/);

    await answerMath(page);

    await expect(page.locator('#feedback')).toHaveText(/Молодець/);
    await expect(page.locator('#overlay')).toHaveClass(/active/);
  });

  test('level 5: wrong answer invites another try', async ({ page }) => {
    await openMenu(page);
    await startGame(page, 'math', 5);

    const correct = solveQuestion(await readQuestion(page));
    await page.locator("#enOptions .en-option").filter({ hasNotText: new RegExp("^" + correct + "$") }).first().click();

    await expect(page.locator('#feedback')).toHaveText(/Спробуй ще/);
    await expect(page.locator('#overlay')).not.toHaveClass(/active/);
  });
});

test.describe('english', () => {
  test('level 5: choosing the right translation catches a Pokémon', async ({ page }) => {
    await openMenu(page);
    await startGame(page, 'en', 5);

    const shown = await readQuestion(page);
    const pair = await page.evaluate((word) => {
      return (window.EN_WORDS_5 || []).find(([uk]) => uk.toUpperCase() === word) || null;
    }, shown);
    expect(pair, `"${shown}" exists in EN_WORDS_5`).not.toBeNull();

    const english = pair[1].toUpperCase();
    await page.locator('.en-option', { hasText: new RegExp(`^${english}$`) }).click();

    await expect(page.locator('#feedback')).toHaveText(/Молодець/);
    await expect(page.locator('#overlay')).toHaveClass(/active/);
    await expect(page.locator('#modalName')).not.toBeEmpty();
  });
});

test.describe('persistence', () => {
  test('caught count survives a reload via localStorage', async ({ page }) => {
    await openMenu(page);
    await startGame(page, 'math', 5);
    await answerMath(page);

    await expect(page.locator('#overlay')).toHaveClass(/active/);
    await page.getByRole('button', { name: 'Далі!' }).click();

    const saved = await activeRecord(page);
    expect(saved, 'the active profile is written').not.toBeNull();
    expect(saved.caught).toBeGreaterThan(0);
    expect(Object.keys(saved.collection).length).toBeGreaterThan(0);

    await page.reload();
    await startGame(page, 'math', 5);

    // U01: the "caught" counter text is gone; the bottom strip shows the collection instead.
    await expect(page.locator('#caughtStripGame .strip-icon')).toHaveCount(Object.keys(saved.collection).length);
  });
});
