// Ukrainian-language skills (R08): content loads, every skill generates valid
// choice questions, facts that can be computed are checked by code.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const FILES = [
  'js/skills/registry.js',
  'js/data/ukr-grade0.js',
  'js/data/ukr-grade2.js',
  'js/data/ukr-grade1.js',
  'js/data/ukr-grade3.js',
  'js/skills/ukr.js',
  'js/features/no-repeat.js',
];
const VOWELS = 'аеєиіїоуюя';
const ALPHABET = 'абвгґдеєжзиіїйклмнопрстуфхцчшщюя'; // 32 letters, ь not used
const CYRILLIC = /[Ѐ-ӿ]/;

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

function seeded(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const G0 = ['ukr0.letters', 'ukr0.firstletter', 'ukr0.pictureword', 'ukr0.syllables'];
const G2 = ['ukr2.vowels', 'ukr2.alphabet', 'ukr2.stress', 'ukr2.gender', 'ukr2.sentence'];

test('ukr: 4 skills for grade 0 and 5 skills for grade 2 are registered', () => {
  const PM = load();
  const g0 = PM.skills.list({ subject: 'ukr', grade: 0 }).map((s) => s.id).sort();
  const g2 = PM.skills.list({ subject: 'ukr', grade: 2 }).map((s) => s.id).sort();
  // join(): arrays from the vm sandbox are not reference-equal to test arrays
  assert.strictEqual(g0.join(','), [...G0].sort().join(','));
  assert.strictEqual(g2.join(','), [...G2].sort().join(','));
});

test('ukr: every skill has at least 20 distinct Ukrainian items with a valid answer', () => {
  const PM = load();
  for (const id of [...G0, ...G2]) {
    const bank = PM.data.ukr[id];
    assert.ok(Array.isArray(bank) && bank.length >= 20, `${id} has >= 20 items (got ${bank && bank.length})`);
    const distinct = new Set(bank.map((it) => [it.q, it.p || '', it.a].join('|')));
    assert.ok(distinct.size >= 20, `${id} has >= 20 distinct items`);
    for (const it of bank) {
      assert.ok(CYRILLIC.test(it.q), `${id} prompt is Ukrainian: ${it.q}`);
      const labels = it.o.map((o) => o[0]);
      assert.ok(labels.includes(it.a), `${id} answer "${it.a}" is one of its options`);
      assert.strictEqual(new Set(labels).size, labels.length, `${id} options unique: ${it.q}`);
      assert.ok(labels.length >= 2 && labels.length <= 4, `${id} has 2-4 options: ${it.q}`);
    }
  }
});

test('ukr: every skill generates 200 valid choice items (seeded)', () => {
  const PM = load();
  for (const s of PM.skills.list({ subject: 'ukr' })) {
    const rnd = seeded(42);
    for (let i = 0; i < 200; i++) {
      const item = PM.skills.validate(s.generate({ rnd, tier: 0 }));
      assert.strictEqual(item.input, 'choice');
      assert.ok(item.options.some((o) => o.label === item.answer), `${s.id} run ${i}`);
      assert.ok(CYRILLIC.test(item.prompt.text), `${s.id} prompt is Ukrainian`);
    }
  }
});

test('ukr: next() picks from a grade list and stays inside that grade', () => {
  const PM = load();
  const ids = PM.skills.list({ subject: 'ukr', grade: 2 }).map((s) => s.id);
  const rnd = seeded(7);
  for (let i = 0; i < 100; i++) {
    const item = PM.skills.next(ids, { rnd, tier: 0 });
    assert.ok(ids.some((id) => item.key.startsWith(id + ':')), `key ${item.key} belongs to grade 2`);
  }
});

test('ukr: syllable items have answers 1-4 and options 1-4 (counts checked at build time)', () => {
  // The bank stores pictures and counts, not words. The build script
  // (docs/R08-ukr-review.md source) asserts count == number of vowel letters for every word.
  const PM = load();
  for (const it of PM.data.ukr['ukr0.syllables']) {
    assert.ok(Number(it.a) >= 1 && Number(it.a) <= 4, `answer ${it.a} is 1-4`);
    assert.ok(it.o.every((o) => Number(o[0]) >= 1 && Number(o[0]) <= 4), 'options are 1-4');
  }
});

test('ukr: vowel/consonant items classify each letter correctly', () => {
  const PM = load();
  for (const it of PM.data.ukr['ukr2.vowels']) {
    const letter = it.q.match(/«(.)»/)[1];
    const expected = VOWELS.includes(letter) ? 'голосна' : 'приголосна';
    assert.strictEqual(it.a, expected, `letter ${letter}`);
  }
  assert.strictEqual(PM.data.ukr['ukr2.vowels'].length, ALPHABET.length);
});

test('ukr: alphabet items give the next letter of the 32-letter alphabet', () => {
  const PM = load();
  for (const it of PM.data.ukr['ukr2.alphabet']) {
    const letter = it.q.match(/«(.)»/)[1];
    assert.strictEqual(it.a, ALPHABET[ALPHABET.indexOf(letter) + 1], `after ${letter}`);
  }
});

test('ukr: letter items give the capital of the same letter', () => {
  const PM = load();
  for (const it of PM.data.ukr['ukr0.letters']) {
    const letter = it.q.charAt(0);
    assert.strictEqual(it.a, letter.toUpperCase());
    assert.ok(ALPHABET.includes(letter), `${letter} is a Ukrainian letter`);
  }
});

test('ukr: stress items ask for a syllable of the word that is in the options', () => {
  const PM = load();
  for (const it of PM.data.ukr['ukr2.stress']) {
    const word = it.q.match(/«(.+)»/)[1];
    const syllables = it.o.map((o) => o[0]);
    assert.ok(syllables.join('') === word, `syllables of ${word} join to the word`);
    assert.strictEqual(syllables.filter((s) => s === it.a).length, 1, `${word} stressed syllable is unique`);
  }
});

test('ukr: gender items use he/she/it and the sentence items are capitalised and punctuated', () => {
  const PM = load();
  for (const it of PM.data.ukr['ukr2.gender']) {
    assert.ok(['він', 'вона', 'воно'].includes(it.a));
  }
  for (const it of PM.data.ukr['ukr2.sentence']) {
    assert.ok(/^[А-ЯЄІЇҐ]/.test(it.a), `starts with capital: ${it.a}`);
    assert.ok(/[.!?]$/.test(it.a), `ends with a mark: ${it.a}`);
    const wrong = it.o.filter((o) => o[0] !== it.a).map((o) => o[0]);
    assert.ok(wrong.every((w) => !(/^[А-ЯЄІЇҐ]/.test(w) && /[.!?]$/.test(w))), 'distractors are wrong');
  }
});

test('ukr: skill files contain no Cyrillic text (content lives in data files)', () => {
  const src = fs.readFileSync(path.join(root, 'js/skills/ukr.js'), 'utf8');
  assert.strictEqual(CYRILLIC.test(src), false);
});

test('ukr: no-repeat has a bucket for Ukrainian choice questions', () => {
  const PM = load();
  const q = { key: 'ukr0.letters:3' };
  assert.strictEqual(PM.noRepeat.check(q, 'ukr'), true);
  PM.noRepeat.record(q, 'ukr');
  assert.strictEqual(PM.noRepeat.check(q, 'ukr'), false);
});
