// T23: Verify Andika font loading (requires actual font files to be present)

const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');

test('T23: Andika font files exist', function() {
  const fontsDir = path.join(root, 'fonts');

  // Check directory exists
  assert.ok(fs.existsSync(fontsDir), 'T23: fonts/ directory must exist');

  // Check required font files
  const requiredFiles = [
    'Andika-Regular.woff2',
    'Andika-Bold.woff2'
  ];

  requiredFiles.forEach(file => {
    assert.ok(fs.existsSync(path.join(fontsDir, file)),
      `T23: Required font file ${file} not found`);
  });

  // Check license file (SIL OFL)
  const licenseFile = 'ANDIKA-OFL-1.1.txt';
  assert.ok(fs.existsSync(path.join(fontsDir, licenseFile)),
    `T23: License file ${licenseFile} not found`);
});

test('T23: Font files are valid woff2 format', function() {
  const fontsDir = path.join(root, 'fonts');

  ['Andika-Regular.woff2', 'Andika-Bold.woff2'].forEach(file => {
    try {
      const content = fs.readFileSync(path.join(fontsDir, file));

      // woff2 files start with a specific magic header
      assert.strictEqual(content.slice(0, 4), '\xFE\FO\xFF',
        `${file} must be WOFF2 format`);
    } catch (e) {
      throw new Error(`Failed to read ${file}: ${e.message}`);
    }
  });
});

test('T23: Font file sizes are reasonable (10KB - 5MB)', function() {
  const fontsDir = path.join(root, 'fonts');

  ['Andika-Regular.woff2', 'Andika-Bold.woff2'].forEach(file => {
    const filePath = path.join(fontsDir, file);
    const stats = fs.statSync(filePath);
    const sizeKB = Math.round(stats.size / 1024);

    assert.ok(sizeKB >= 10, `${file} should be at least 10KB`);
    assert.ok(sizeKB <= 5000, `${file} should not exceed 5MB`);

    console.log(`   ${file}: ${sizeKB}KB`);
  });
});
