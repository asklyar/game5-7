// Grades 1 and 3 (F-grades): level mapping, new skills, and the new Pokémon batch.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
function run(sandbox, files) {
  for (const f of files) vm.runInNewContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox);
  return sandbox.PM;
}
function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

test('grades: grade 0..3 map to levels 5..8 and back', () => {
  const sb = { console }; sb.window = sb;
  const P = run(sb, ['js/core/session.js']);
  assert.deepStrictEqual([0, 1, 2, 3].map((g) => P.session.levelForGrade(g)), [5, 6, 7, 8]);
  assert.deepStrictEqual([5, 6, 7, 8].map((l) => P.session.gradeForLevel(l)), [0, 1, 2, 3]);
  assert.strictEqual(P.session.levelForGrade(9), 5);
  assert.strictEqual(P.session.gradeForLevel(4), 0);
});

test('grades: skill registry accepts grades 0..3 and rejects 4', () => {
  const sb = { console }; sb.window = sb;
  const P = run(sb, ['js/skills/registry.js']);
  const base = { subject: 'math', titleKey: 'x', tiers: 1,
    generate: () => ({ key: 'k', prompt: { text: 'q', emoji: null }, input: 'choice', answer: 'a',
      options: [{ label: 'a', emoji: null }, { label: 'b', emoji: null }], hint: null }) };
  for (const g of [0, 1, 2, 3]) P.skills.register(Object.assign({ id: 'g' + g, grade: g }, base));
  assert.throws(() => P.skills.register(Object.assign({ id: 'g4', grade: 4 }, base)), /grade must be 0, 1, 2 or 3/);
});

function fullSandbox() {
  const sb = { console, URLSearchParams, location: { search: '?seed=5' } }; sb.window = sb;
  return run(sb, [
    'js/data/words-en.js', 'js/data/words-en-grades13.js', 'js/core/rng.js', 'js/skills/registry.js',
    'js/skills/math-add20.js', 'js/skills/math-addsub60.js', 'js/skills/math-times10.js',
    'js/skills/math-grade3.js', 'js/skills/eng-vocab.js',
    'js/data/nature-grade0.js', 'js/data/nature-grade1.js', 'js/data/nature-grade2.js', 'js/data/nature-grade3.js',
    'js/skills/nature.js',
    'js/data/ukr-grade0.js', 'js/data/ukr-grade1.js', 'js/data/ukr-grade2.js', 'js/data/ukr-grade3.js',
    'js/skills/ukr.js',
  ]);
}

test('grades: every grade 1 and grade 3 skill is registered', () => {
  const P = fullSandbox();
  const ids = (subject, grade) => JSON.parse(JSON.stringify(P.skills.list({ subject, grade }).map((s) => s.id).sort()));
  assert.deepStrictEqual(ids('math', 3), ['math.divide3', 'math.tables3']);
  assert.deepStrictEqual(ids('eng', 1), ['eng.vocab.g1']);
  assert.deepStrictEqual(ids('eng', 3), ['eng.vocab.g3']);
  assert.deepStrictEqual(ids('nature', 1), ['nat1.animals', 'nat1.plants', 'nat1.safety', 'nat1.seasons']);
  assert.deepStrictEqual(ids('nature', 3), ['nat3.air', 'nat3.communities', 'nat3.protect']);
  assert.deepStrictEqual(ids('ukr', 1), ['ukr1.capital', 'ukr1.softsign', 'ukr1.syllables', 'ukr1.wordsentence']);
  assert.deepStrictEqual(ids('ukr', 3), ['ukr3.opposites', 'ukr3.partsofspeech', 'ukr3.synonyms']);
});

test('grades: math tables3 and divide3 give correct answers with 4 distinct options', () => {
  const P = fullSandbox();
  const rnd = lcg(99);
  for (const id of ['math.tables3', 'math.divide3']) {
    for (let i = 0; i < 300; i++) {
      const item = P.skills.get(id).generate({ rnd });
      const labels = item.options.map((o) => o.label);
      assert.strictEqual(new Set(labels).size, 4, `${id} options distinct`);
      assert.ok(labels.includes(item.answer), `${id} answer present`);
      const [a, op, b] = item.prompt.text.match(/^(\d+) ([×÷]) (\d+)/).slice(1);
      const expected = op === '×' ? Number(a) * Number(b) : Number(a) / Number(b);
      assert.strictEqual(Number(item.answer), expected, `${id}: ${item.prompt.text} = ${item.answer}`);
    }
  }
});

test('pokemon batch 2: 100 new families, unique ids and dex numbers, complete stages', () => {
  const sb = { console }; sb.window = sb;
  const P = run(sb, ['js/data/pokemon.js', 'js/data/pokemon-extra.js']);
  const all = P.data.pokemon;
  assert.strictEqual(all.length, 198);
  const ids = all.map((p) => p.id);
  assert.strictEqual(new Set(ids).size, ids.length, 'ids unique');
  const dex = [];
  all.forEach((p) => p.stages.forEach((s) => {
    dex.push(s.dex);
    assert.ok(s.name && s.emoji && s.ability, `stage ${s.dex} complete`);
  }));
  assert.strictEqual(new Set(dex).size, dex.length, 'dex unique');
  assert.strictEqual(dex.length, 389);
  assert.ok(all.slice(98).every((p) => Number(p.id) >= 101 && Number(p.id) <= 200), 'new ids are 101..200');
});
