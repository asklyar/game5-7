// E04 helpers: fresh browser storage starts on the profile screen.
// These create a kid through the real UI so the rest of a test can run on the menu.
const { expect } = require('@playwright/test');

async function createKid(page, { name = 'Аня', grade = 0 } = {}) {
  await page.locator('#profileName').fill(name);
  await page.locator(grade === 2 ? '#profileGrade2' : '#profileGrade0').click();
  await page.locator('#profileSave').click();
  await expect(page.locator('#menu')).toHaveClass(/active/);
}

// Opens the menu, creating a first kid when storage is empty.
async function openMenu(page, { name, grade } = {}) {
  await page.goto('/');
  await expect(page.locator('#profiles.active, #menu.active').first()).toBeVisible();
  if (await page.locator('#profiles.active').count()) await createKid(page, { name, grade });
  await expect(page.locator('#menu')).toHaveClass(/active/);
}

// The active kid's stored record (the same JSON the game writes).
async function activeRecord(page) {
  return page.evaluate(() => {
    const index = JSON.parse(localStorage.getItem('pokemath_profiles'));
    return JSON.parse(localStorage.getItem('pokemath_p_' + index.active));
  });
}

module.exports = { createKid, openMenu, activeRecord };
