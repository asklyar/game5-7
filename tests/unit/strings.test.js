// Strings module part 1 — see TASKS.md T13.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');

function load() {
  const sandbox = {};
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/core/strings.js'), 'utf8'), sandbox);
  return sandbox.PM;
}

test('strings: PM.t returns Ukrainian text and interpolates vars', () => {
  const PM = load();
  assert.strictEqual(PM.t('menu.play'), 'Грати');
  assert.strictEqual(PM.t('game.level', { level: 7, suffix: ' · English' }), 'Рівень 7 · English');
});

test('strings: unknown keys fall back to the key', () => {
  assert.strictEqual(load().t('missing.key'), 'missing.key');
});

test('strings: every data-i18n key in index.html exists', () => {
  const PM = load();
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const keys = new Set();
  const regex = /data-i18n(?:-html|-aria)?="([^"]+)"/g;  // U01: -aria keys too
  let match;
  while ((match = regex.exec(html))) keys.add(match[1]);

  assert.ok(keys.size > 0, 'index.html uses data-i18n');
  for (const key of keys) {
    assert.ok(Object.prototype.hasOwnProperty.call(PM.strings.uk, key), `missing key: ${key}`);
  }
});

test('strings: no duplicate keys in the uk block (last one silently wins)', () => {
  const src = fs.readFileSync(path.join(root, 'js/core/strings.js'), 'utf8');
  const seen = new Map();
  const regex = /^\s*"([^"]+)"\s*:/gm;
  let match;
  while ((match = regex.exec(src))) {
    seen.set(match[1], (seen.get(match[1]) || 0) + 1);
  }
  const dupes = [...seen].filter(([, n]) => n > 1).map(([k]) => k);
  assert.deepStrictEqual(dupes, []);
});

test('menu: both Nature tiles use the Nature title key (R10, U01: whole-tile buttons)', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  // U01: one tile per subject; data-testid is rewritten to -5 / -7 at runtime from the profile grade.
  const start = html.indexOf('data-subject="nature"');
  assert.ok(start > 0, 'nature tile exists');
  const tile = html.slice(start, html.indexOf('</button>', start));
  assert.match(tile, /data-i18n="u01\.tile\.nature"/, 'nature tile title key');
  assert.ok(!tile.includes('class="desc"'), 'nature tile has no description');
  assert.ok(!/class="level-card"/.test(html), 'no old level-card columns');
});
