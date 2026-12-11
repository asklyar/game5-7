// R07: every subject is playable for both grades (5 = grade 0, 7 = grade 2).
// Each run: start the subject, check a question is shown, answer it correctly,
// expect a catch, and check there are no console errors and no third-party requests.
// Zero third-party hosts: sprites are self-hosted (S01).
//
// U02 catch cadence: a Pokémon is caught only after a random 3–5 correct first-try
// answers, so these tests answer correctly until the catch card (#overlay) appears —
// see catch-helper.js. The assertions below are unchanged; they just no longer
// expect a catch on the very first answer.
const { test, expect } = require('@playwright/test');
const { openMenu } = require('./profiles-helper');
const { answerUntilCatch } = require('./catch-helper');

const ALLOWED_HOSTS = ['localhost', '127.0.0.1'];
const SUBJECTS = ['math', 'ukr', 'en', 'nature'];
const GRADES = [5, 7];

for (const level of GRADES) {
  for (const mode of SUBJECTS) {
    test(`grade ${level === 5 ? 0 : 2} · ${mode}: starts, asks, and correct answers catch`, async ({ page }) => {
      const errors = [];
      const hosts = new Set();
      page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`); });
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      // Same-origin convention as models3d.spec.js: only http(s) requests count as
      // "third-party" candidates; blob:/data: URLs are same-origin by definition.
      page.on('request', (req) => {
        const u = new URL(req.url());
        if (!['http:', 'https:'].includes(u.protocol)) return;
        hosts.add(u.hostname);
      });

      // U01: the menu shows the tiles of the active profile's grade only.
      await openMenu(page, { grade: level === 5 ? 0 : 2 });
      await page.getByTestId(`start-${mode}-${level}`).click();
      await expect(page.locator('#game')).toBeVisible();

      await expect(page.locator('#question')).not.toBeEmpty();
      if (mode !== 'math') {
        await expect(page.locator('#enOptions .en-option')).not.toHaveCount(0);
      }

      // Answer correctly until the cadence earns a catch (3–5 first-try correct answers).
      await answerUntilCatch(page);

      await expect(page.locator('#feedback')).toHaveText(/Молодець/);
      await expect(page.locator('#overlay')).toHaveClass(/active/);
      await expect(page.locator('#modalName')).not.toBeEmpty();

      expect(errors, errors.join('\n')).toEqual([]);
      const foreign = [...hosts].filter((h) => !ALLOWED_HOSTS.includes(h));
      expect(foreign, `third-party hosts: ${foreign.join(', ')}`).toEqual([]);
    });
  }
}