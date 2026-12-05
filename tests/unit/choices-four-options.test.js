// R10: every choice question shows exactly 4 different options, in every subject.
// Exempt (Andrew, 2026-12-03): ukr2.vowels (2 options), ukr2.gender (3), ukr2.stress (2-3)
// cannot reach 4 correct, different options with the current content; they must keep
// 2-3 options and are listed here so the exemption is explicit.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const EXEMPT = { 'ukr2.vowels': [2, 2], 'ukr2.gender': [3, 3], 'ukr2.stress': [2, 3] };

function loadAll() {
  const sandbox = { URLSearchParams, location: { search: '?seed=7' }, console };
  sandbox.window = sandbox;
  const files = [
    'js/data/words-en.js',
    'js/data/words-en-grades13.js',
    'js/skills/math-grade3.js',
    'js/core/rng.js',
    'js/skills/registry.js',
    'js/skills/math-add20.js',
    'js/skills/math-addsub60.js',
    'js/skills/math-times10.js',
    'js/skills/eng-vocab.js',
    'js/data/nature-grade0.js',
    'js/data/nature-grade2.js',
    'js/data/nature-grade1.js',
    'js/data/nature-grade3.js',
    'js/skills/nature.js',
    'js/data/ukr-grade0.js',
    'js/data/ukr-grade2.js',
    'js/data/ukr-grade1.js',
    'js/data/ukr-grade3.js',
    'js/skills/ukr.js',
  ];
  for (const f of files) {
    vm.runInNewContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox);
  }
  return sandbox.PM;
}

test('every choice skill shows exactly 4 different options with the answer among them (exempt listed)', () => {
  const PM = loadAll();
  const choiceSkills = PM.skills.list().filter((s) => s.id.indexOf('math.') === 0
    || s.id.indexOf('eng.') === 0 || s.id.indexOf('nat') === 0 || s.id.indexOf('ukr') === 0);
  assert.ok(choiceSkills.length >= 20, 'skills found: ' + choiceSkills.length);

  for (const skill of choiceSkills) {
    for (let i = 0; i < 300; i++) {
      const item = PM.skills.next(skill.id, { tier: 0 });
      assert.strictEqual(item.input, 'choice', skill.id + ' is a choice skill');
      const labels = item.options.map((o) => o.label);
      assert.strictEqual(new Set(labels).size, labels.length, skill.id + ': options differ');
      assert.ok(labels.includes(String(item.answer)), skill.id + ': answer is an option');
      if (EXEMPT[skill.id]) {
        const [lo, hi] = EXEMPT[skill.id];
        assert.ok(labels.length >= lo && labels.length <= hi, skill.id + ' exempt count: ' + labels.length);
      } else {
        assert.strictEqual(labels.length, 4, skill.id + ' must show 4 options, got ' + labels.length);
      }
    }
  }
});
