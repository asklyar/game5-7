// Andika font files are self-hosted (no Google Fonts, no third-party requests).
// Files are the Fontsource subsets of Andika 5.3.0 (SIL OFL 1.1), see fonts/ANDIKA-OFL-1.1.txt.
// Latin subset covers English words, Cyrillic covers Ukrainian (incl. і ї є ґ).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const fontsDir = path.join(root, 'fonts');
const FONT_FILES = [
  'andika-latin-400.woff2',
  'andika-latin-700.woff2',
  'andika-cyrillic-400.woff2',
  'andika-cyrillic-700.woff2',
];
const WOFF2_MAGIC = 'wOF2';

test('R04 fonts: Andika woff2 files and OFL license exist', () => {
  assert.ok(fs.existsSync(fontsDir), 'fonts/ directory must exist');
  for (const file of FONT_FILES) {
    assert.ok(fs.existsSync(path.join(fontsDir, file)), `font file ${file} not found`);
  }
  assert.ok(fs.existsSync(path.join(fontsDir, 'ANDIKA-OFL-1.1.txt')), 'OFL license file not found');
});

test('R04 fonts: every font file is WOFF2 (magic "wOF2")', () => {
  for (const file of FONT_FILES) {
    const head = fs.readFileSync(path.join(fontsDir, file)).subarray(0, 4).toString('latin1');
    assert.strictEqual(head, WOFF2_MAGIC, `${file} must be WOFF2`);
  }
});

test('R04 fonts: file sizes are reasonable (10KB - 5MB)', () => {
  for (const file of FONT_FILES) {
    const sizeKB = Math.round(fs.statSync(path.join(fontsDir, file)).size / 1024);
    assert.ok(sizeKB >= 10, `${file} should be at least 10KB`);
    assert.ok(sizeKB <= 5000, `${file} should not exceed 5MB`);
  }
});

test('R04 fonts: main.css declares @font-face for every file', () => {
  const css = fs.readFileSync(path.join(root, 'css', 'main.css'), 'utf8');
  for (const file of FONT_FILES) {
    assert.ok(css.includes(`../fonts/${file}`), `@font-face references ../fonts/${file}`);
  }
  assert.doesNotMatch(css, /fonts\.googleapis|fonts\.gstatic/, 'no Google Fonts requests');
});
