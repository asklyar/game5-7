// README is the public face: links must resolve, and the disclaimer must
// stay accurate (MIT code, © Nintendo/Game Freak/Creatures, self-hosted
// sprites, 3 SIL OFL 1.1 font families). AND-23.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const md = fs.readFileSync(path.join(root, 'README.md'), 'utf8');

// Collect markdown links [text](target) and image embeds.
const links = [...md.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]);

test('AND-23 README: every local link target exists (file or heading anchor)', () => {
  for (const link of links) {
    if (/^https?:/.test(link)) continue; // external URL: not checked here
    const [file, anchor] = link.split('#');
    if (file) {
      assert.ok(
        fs.existsSync(path.join(root, file)),
        `README link target missing: ${link}`
      );
    }
    if (anchor) {
      const source = file ? fs.readFileSync(path.join(root, file), 'utf8') : md;
      const slug = anchor
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .trim()
        .replace(/\s+/g, '-');
      const headings = [...source.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) =>
        m[1]
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s-]/gu, '')
          .trim()
          .replace(/\s+/g, '-')
      );
      assert.ok(
        headings.includes(slug),
        `README link anchor #${anchor} matches no heading`
      );
    }
  }
});

test('AND-23 README: short public format (no developer sections)', () => {
  for (const banned of ['Run it locally', 'Project layout', '## Tests', '## Saves']) {
    assert.ok(
      !md.includes(banned),
      `README must stay short — remove the "${banned}" section`
    );
  }
});

test('AND-23 README: license & disclaimer facts are accurate', () => {
  assert.match(md, /\[MIT License\]\(LICENSE\)/, 'links the MIT LICENSE');
  assert.match(md, /© Nintendo \/[\s\S]*Game Freak \/ Creatures/, 'credits the rights holders');
  assert.match(md, /self-hosted/, 'states the artwork is self-hosted');
  for (const font of ['Andika', 'Fredoka', 'Nunito']) {
    assert.ok(md.includes(font), `font family ${font} must be listed in the disclaimer`);
  }
  assert.match(md, /SIL Open Font License 1\.1/, 'states the font license');
});

test('AND-23 README: facts match the code (4 grades, per-kid profiles)', () => {
  assert.match(md, /grades 0–3/, 'advertises all four grade tracks');
  assert.match(md, /ages 5–8/, 'states the exact age range');
  assert.match(md, /profile/, 'mentions per-kid profiles');
  // Keep the README in sync with the real grade list in the code.
  const profiles = fs.readFileSync(path.join(root, 'js', 'core', 'profiles.js'), 'utf8');
  const m = profiles.match(/var GRADES = \[([^\]]+)\]/);
  assert.ok(m, 'js/core/profiles.js must define GRADES');
  const grades = m[1].split(',').map((g) => g.trim());
  assert.strictEqual(grades.length, 4, 'code must define 4 grade tracks');
  assert.match(md, new RegExp(`grades ${grades[0]}[–-]${grades[grades.length - 1]}`));
});