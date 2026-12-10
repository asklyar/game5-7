// English sentence translation skill — grade 2.
// The skill draws an English sentence and offers 4 Ukrainian translations.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');

function load(search) {
  const sandbox = { URLSearchParams, location: { search: search || '' }, console };
  sandbox.window = sandbox;
  for (const f of [
    'js/data/words-en.js',
    'js/data/sentences-en.js',
    'js/core/rng.js',
    'js/skills/registry.js',
    'js/skills/eng-vocab.js',
    'js/skills/eng-sent.js'
  ]) {
    vm.runInNewContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox);
  }
  return sandbox.PM;
}

test('sentences-en data bank is complete and unique', () => {
  const PM = load('?seed=1');
  const bank = PM.data.sentences['eng.sent.g2'];
  assert.ok(Array.isArray(bank) && bank.length >= 100, 'at least 100 sentences');

  const ids = new Set();
  const ens = new Set();
  const uks = new Set();
  for (const s of bank) {
    assert.ok(s.id, 'sentence has id');
    assert.ok(!ids.has(s.id), 'duplicate id ' + s.id);
    ids.add(s.id);
    assert.strictEqual(typeof s.en, 'string');
    assert.ok(s.en.length > 0, 'sentence has en');
    assert.ok(!ens.has(s.en), 'duplicate en ' + s.en);
    ens.add(s.en);
    assert.strictEqual(typeof s.uk, 'string');
    assert.ok(s.uk.length > 0, s.en + ' has uk translation');
    assert.ok(!uks.has(s.uk), 'duplicate uk ' + s.uk);
    uks.add(s.uk);
    assert.strictEqual(typeof s.topic, 'string');
  }
});

test('eng.sent.g2: 500 seeded questions validate, 4 unique options, includes answer', () => {
  const PM = load('?seed=456');

  for (let i = 0; i < 500; i++) {
    const item = PM.skills.next('eng.sent.g2', { tier: 0 });

    assert.strictEqual(PM.skills.validate(item), item);
    assert.strictEqual(item.input, 'choice');
    assert.strictEqual(typeof item.key, 'string');
    assert.ok(item.key.length > 0, 'key is non-empty');
    assert.strictEqual(typeof item.prompt.text, 'string');
    assert.ok(item.prompt.text.length > 0, 'prompt.text is non-empty');

    assert.strictEqual(item.options.length, 4, 'options length is 4');
    const labels = new Set();
    let hasAnswer = false;
    for (const opt of item.options) {
      assert.ok(!labels.has(opt.label), 'duplicate label: ' + opt.label);
      labels.add(opt.label);
      if (opt.label === item.answer) hasAnswer = true;
    }
    assert.ok(hasAnswer, 'options include answer');
  }
});

test('eng.sent.g2: same seed gives same sequence, different seed differs', () => {
  function sequence(seed, n) {
    const PM = load('?seed=' + seed);
    const out = [];
    for (let i = 0; i < n; i++) {
      const item = PM.skills.next('eng.sent.g2', { tier: 0 });
      out.push(item.key + ':' + item.answer + ':' + item.options.map(o => o.label).join(','));
    }
    return out;
  }

  const s1 = sequence(42, 20);
  const s2 = sequence(42, 20);
  const s3 = sequence(999, 20);

  assert.deepStrictEqual(s1, s2, 'same seed produces identical sequence');
  assert.notDeepStrictEqual(s1, s3, 'different seed produces different sequence');
});
