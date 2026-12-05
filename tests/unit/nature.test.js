// Nature skills (R02/R03): content loads, every skill generates valid
// Ukrainian choice questions, grade mapping and no-repeat work for nature items.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const FILES = [
  'js/skills/registry.js',
  'js/data/nature-grade0.js',
  'js/data/nature-grade2.js',
  'js/data/nature-grade1.js',
  'js/data/nature-grade3.js',
  'js/skills/nature.js',
  'js/features/no-repeat.js',
];

function load() {
  const sandbox = { console };
  sandbox.window = sandbox;
  sandbox.PM = {};
  vm.createContext(sandbox);
  for (const f of FILES) {
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox, { filename: f });
  }
  return sandbox.PM;
}

// Small seeded PRNG so the 200-run checks are repeatable.
function seeded(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const CYRILLIC = /[Ѐ-ӿ]/;

test('nature: 4 skills for grade 0 and 7 skills for grade 2 are registered', () => {
  const PM = load();
  const g0 = PM.skills.list({ subject: 'nature', grade: 0 }).map((s) => s.id).sort();
  const g2 = PM.skills.list({ subject: 'nature', grade: 2 }).map((s) => s.id).sort();
  assert.strictEqual(g0.join(','), 'nat0.animals,nat0.body,nat0.fruitveg,nat0.seasons');
  assert.strictEqual(g2.join(','), 'nat2.animalgroups,nat2.calendar,nat2.foodchain,nat2.plants,nat2.safety,nat2.ukraine,nat2.water');
});

test('nature: every skill has at least 6 Ukrainian items with a valid answer', () => {
  const PM = load();
  for (const s of PM.skills.list({ subject: 'nature' })) {
    const bank = PM.data.nature[s.id];
    assert.ok(Array.isArray(bank) && bank.length >= 6, `${s.id} has >= 6 items`);
    for (const it of bank) {
      assert.ok(CYRILLIC.test(it.q), `${s.id} question is Ukrainian: ${it.q}`);
      const labels = it.o.map((o) => o[0]);
      assert.ok(labels.includes(it.a), `${s.id} answer "${it.a}" is one of its options`);
      assert.strictEqual(new Set(labels).size, labels.length, `${s.id} options unique: ${it.q}`);
      assert.ok(labels.length >= 2 && labels.length <= 4, `${s.id} has 2-4 options: ${it.q}`);
    }
  }
});

test('nature: every skill generates 200 valid choice items (seeded)', () => {
  const PM = load();
  for (const s of PM.skills.list({ subject: 'nature' })) {
    const rnd = seeded(42);
    for (let i = 0; i < 200; i++) {
      const item = s.generate({ rnd, tier: 0 });
      const checked = PM.skills.validate(item);
      assert.strictEqual(checked.input, 'choice');
      assert.ok(checked.options.some((o) => o.label === checked.answer), `${s.id} run ${i}`);
      assert.ok(CYRILLIC.test(checked.prompt.text), `${s.id} prompt is Ukrainian`);
    }
  }
});

test('nature: next() picks from a grade list and returns a valid item', () => {
  const PM = load();
  const ids = PM.skills.list({ subject: 'nature', grade: 2 }).map((s) => s.id);
  const rnd = seeded(7);
  for (let i = 0; i < 100; i++) {
    const item = PM.skills.next(ids, { rnd, tier: 0 });
    assert.ok(ids.some((id) => item.key.startsWith(id + ':')), `key ${item.key} belongs to grade 2`);
  }
});

test('nature: no-repeat uses item keys and does not throw', () => {
  const PM = load();
  const q = { key: 'nat0.animals:3' };
  assert.strictEqual(PM.noRepeat.check(q, 'nat'), true);
  PM.noRepeat.record(q, 'nat');
  assert.strictEqual(PM.noRepeat.check(q, 'nat'), false);
  assert.strictEqual(PM.noRepeat.check({ key: 'nat0.animals:4' }, 'nat'), true);
});

test('nature: skill files contain no Ukrainian text (content lives in data files)', () => {
  const src = fs.readFileSync(path.join(root, 'js/skills/nature.js'), 'utf8');
  assert.strictEqual(CYRILLIC.test(src), false);
});
