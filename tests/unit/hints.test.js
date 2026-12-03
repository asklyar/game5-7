// Hints: every choice skill (Nature and Ukrainian) points to a hint text in strings.js.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');

function loadStrings() {
  const sandbox = { window: {} };
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/core/strings.js'), 'utf8'), sandbox);
  return sandbox.PM;
}

test('hints: every nature and ukr skill has a non-empty Ukrainian hint in strings', () => {
  const PM = loadStrings();
  const ids = [
    'nat0.animals', 'nat0.seasons', 'nat0.fruitveg', 'nat0.body',
    'nat2.animalgroups', 'nat2.plants', 'nat2.foodchain', 'nat2.water', 'nat2.calendar', 'nat2.ukraine', 'nat2.safety',
    'ukr0.letters', 'ukr0.firstletter', 'ukr0.pictureword', 'ukr0.syllables',
    'ukr2.vowels', 'ukr2.alphabet', 'ukr2.stress', 'ukr2.gender', 'ukr2.sentence',
  ];
  for (const id of ids) {
    const text = PM.strings.uk['hint.' + id];
    assert.ok(typeof text === 'string' && text.length > 0, `hint.${id} exists`);
    assert.match(text, /[А-ЯЄІЇҐа-яєіїґ]/, `hint.${id} is Ukrainian`);
  }
  assert.ok(PM.strings.uk['hint.button'] && PM.strings.uk['settings.hints']);
});
