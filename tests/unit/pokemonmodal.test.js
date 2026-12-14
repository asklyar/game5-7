// Shared Pokémon modal (AND-40): pure model for the wide modal opened from the
// strip, the catalog or the catch flow. The model is the same for every entry
// point, so the two screens can never drift apart.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
// vm contexts have their own prototypes; compare plain JSON copies.
const plain = (v) => JSON.parse(JSON.stringify(v));

const CATALOG = [
  { id: '1', emoji: '🌿', stages: [
    { name: 'A1', dex: 1, emoji: '🌿', ability: 'X1' },
    { name: 'A2', dex: 2, emoji: '🌿', ability: 'X2' },
    { name: 'A3', dex: 3, emoji: '🌿', ability: 'X3' },
  ] },
  { id: '4', emoji: '🔥', stages: [{ name: 'B1', dex: 4, emoji: '🔥', ability: 'Y1' }] },
];

function load() {
  const sandbox = { console };
  sandbox.window = sandbox;
  sandbox.document = null; // model never touches the DOM
  vm.runInNewContext(read('js', 'ui', 'strip.js'), sandbox);
  vm.runInNewContext(read('js', 'ui', 'pokemonmodal.js'), sandbox);
  return sandbox.PM.pokemonModal;
}

test('pokemonmodal: model is null for uncaught, invalid or unknown Pokémon', () => {
  const dd = load();
  assert.strictEqual(dd.model({}, CATALOG, '1'), null);
  assert.strictEqual(dd.model({ '1': -1 }, CATALOG, '1'), null);
  assert.strictEqual(dd.model({ '1': 3 }, CATALOG, '1'), null);
  assert.strictEqual(dd.model({ '1': 0.5 }, CATALOG, '1'), null);
  assert.strictEqual(dd.model({ '99': 0 }, CATALOG, '99'), null);
  assert.strictEqual(dd.model(null, CATALOG, '1'), null);
});

test('pokemonmodal: first form shows next evolution, 1 star, full chain with only the first done', () => {
  const m = load().model({ '1': 0 }, CATALOG, '1');
  const { chain, ...rest } = m;
  assert.deepStrictEqual(plain(rest), {
    id: '1', name: 'A1', dex: 1, emoji: '🌿', stage: 0, total: 3, stars: 1,
    ability: 'X1', nextName: 'A2', en: '',
  });
  assert.deepStrictEqual(plain(m.chain.map((s) => [s.name, s.done, s.stars])), [
    ['A1', true, 1], ['A2', false, 2], ['A3', false, 3],
  ]);
});

test('pokemonmodal: middle form marks earlier forms done and points to the last form', () => {
  const m = load().model({ '1': 1 }, CATALOG, '1');
  assert.strictEqual(m.name, 'A2');
  assert.strictEqual(m.stage, 1);
  assert.strictEqual(m.stars, 2);
  assert.strictEqual(m.nextName, 'A3');
  assert.deepStrictEqual(plain(m.chain.map((s) => s.done)), [true, true, false]);
  assert.strictEqual(m.chain[1].ability, 'X2');
});

test('pokemonmodal: strongest form has no next evolution', () => {
  const m = load().model({ '1': 2 }, CATALOG, '1');
  assert.strictEqual(m.nextName, null);
  assert.strictEqual(m.stars, 3);
  assert.deepStrictEqual(plain(m.chain.map((s) => s.done)), [true, true, true]);
});

test('pokemonmodal: single-stage Pokémon has a one-item chain and no next form', () => {
  const m = load().model({ '4': 0 }, CATALOG, '4');
  assert.strictEqual(m.nextName, null);
  assert.strictEqual(m.total, 1);
  assert.strictEqual(m.chain.length, 1);
  assert.strictEqual(m.chain[0].done, true);
});

// The public surface: the six entry points plus setOnClose are all functions,
// and setOnClose silently ignores anything that is not a function.
test('pokemonmodal: the public API exposes model, stageView, open, close, isOpen, showTrophy and setOnClose as functions', () => {
  const dd = load();
  ['model', 'stageView', 'open', 'close', 'isOpen', 'showTrophy', 'setOnClose'].forEach((k) => {
    assert.strictEqual(typeof dd[k], 'function', 'pokemonModal.' + k + ' must be a function');
  });
});

test('pokemonmodal: setOnClose accepts a callback and silently ignores non-functions', () => {
  const dd = load();
  assert.doesNotThrow(() => dd.setOnClose(function noop() {}));
  assert.doesNotThrow(() => dd.setOnClose(null));
  assert.doesNotThrow(() => dd.setOnClose(undefined));
  assert.doesNotThrow(() => dd.setOnClose(42));
  assert.doesNotThrow(() => dd.setOnClose('not-a-function'));
});

// stageView is the pure display data for one chain stage, shared by the info
// column, the sprite layer and the viewer, so all three can never disagree.
test('pokemonmodal: stageView for the first stage shows 1 star and points to the second form', () => {
  const dd = load();
  const m = dd.model({ '1': 0 }, CATALOG, '1');
  assert.deepStrictEqual(plain(dd.stageView(m, 0)), {
    name: 'A1', stars: 1, ability: 'X1', emoji: '🌿', dex: 1, nextName: 'A2',
  });
});

test('pokemonmodal: stageView for the middle stage shows 2 stars and points to the third form', () => {
  const dd = load();
  const m = dd.model({ '1': 0 }, CATALOG, '1');
  assert.deepStrictEqual(plain(dd.stageView(m, 1)), {
    name: 'A2', stars: 2, ability: 'X2', emoji: '🌿', dex: 2, nextName: 'A3',
  });
});

test('pokemonmodal: stageView for the last stage has 3 stars and no next form', () => {
  const dd = load();
  const m = dd.model({ '1': 0 }, CATALOG, '1');
  assert.deepStrictEqual(plain(dd.stageView(m, 2)), {
    name: 'A3', stars: 3, ability: 'X3', emoji: '🌿', dex: 3, nextName: null,
  });
});

test('pokemonmodal: stageView out-of-range indexes fall back to the first chain stage', () => {
  const dd = load();
  const m = dd.model({ '1': 0 }, CATALOG, '1');
  // chain[i] || chain[0]: both a negative index and an index past the end show the first form.
  assert.strictEqual(dd.stageView(m, -1).name, 'A1');
  assert.strictEqual(dd.stageView(m, -1).stars, 1);
  // -1 + 1 = 0 is in range, so the "next" stage is also the first form.
  assert.strictEqual(dd.stageView(m, -1).nextName, 'A1');
  assert.strictEqual(dd.stageView(m, 3).name, 'A1');
  assert.strictEqual(dd.stageView(m, 3).stars, 1);
  assert.strictEqual(dd.stageView(m, 3).nextName, null);
  assert.strictEqual(dd.stageView(m, 10).name, 'A1');
  assert.strictEqual(dd.stageView(m, 10).nextName, null);
});

test('pokemonmodal: stageView falls back to ⭐ and an empty ability for stages without their own emoji', () => {
  const dd = load();
  const catalog = [{ id: '7', stages: [
    { name: 'C1', dex: 7, ability: 'Z1' },
    { name: 'C2', dex: 8 },
  ] }];
  const m = dd.model({ '7': 0 }, catalog, '7');
  assert.strictEqual(m.emoji, '⭐');
  assert.strictEqual(m.chain[1].emoji, '⭐');
  assert.deepStrictEqual(plain(dd.stageView(m, 1)), {
    name: 'C2', stars: 2, ability: '', emoji: '⭐', dex: 8, nextName: null,
  });
  assert.strictEqual(dd.stageView(m, 0).ability, 'Z1');
});

test('pokemonmodal: a stage without an emoji inherits the family emoji before falling back to ⭐', () => {
  const dd = load();
  const catalog = [{ id: '8', emoji: '💧', stages: [{ name: 'D1', dex: 9 }] }];
  const m = dd.model({ '8': 0 }, catalog, '8');
  assert.strictEqual(m.emoji, '💧');
  assert.strictEqual(dd.stageView(m, 0).emoji, '💧');
  assert.strictEqual(dd.stageView(m, 0).name, 'D1');
  assert.strictEqual(dd.stageView(m, 0).stars, 1);
  assert.strictEqual(dd.stageView(m, 0).nextName, null);
});
