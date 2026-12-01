// Collection / reward logic — see TASKS.md T19.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');

// Load the Pokémon data + the collection module into a fresh sandbox.
function load() {
  const sandbox = {};
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/data/pokemon.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/features/collection.js'), 'utf8'), sandbox);
  return sandbox.PM;
}

// A tiny roster so the tests are deterministic and readable.
//   a: 3 stages (max index 2)   b: 2 stages (max index 1)   c: 1 stage (max index 0)
const ROSTER = [
  { id: 'a', stages: [{ name: 'A1' }, { name: 'A2' }, { name: 'A3' }] },
  { id: 'b', stages: [{ name: 'B1' }, { name: 'B2' }] },
  { id: 'c', stages: [{ name: 'C1' }] },
];

function withRoster(PM) {
  PM.data.pokemon = ROSTER;
  return PM;
}

// ---- starsFor ----------------------------------------------------------

test('starsFor: 1 star for stage 0, +1 per stage, capped at 5', () => {
  const PM = load();
  assert.strictEqual(PM.collection.starsFor(0), 1);
  assert.strictEqual(PM.collection.starsFor(1), 2);
  assert.strictEqual(PM.collection.starsFor(3), 4);
  assert.strictEqual(PM.collection.starsFor(4), 5);
  assert.strictEqual(PM.collection.starsFor(10), 5); // capped
});

// ---- new catch adds stage 0 -------------------------------------------

test('award: a new catch adds stage 0 and is not an evolution', () => {
  const PM = withRoster(load());
  const collection = {};
  // rnd() -> 0 picks the first catchable Pokémon ("a").
  const result = PM.collection.award({ collection, rnd: () => 0 });
  assert.strictEqual(result.pokemonId, 'a');
  assert.strictEqual(result.stageIndex, 0);
  assert.strictEqual(result.evolved, false);
  assert.strictEqual(result.stars, 1);
  assert.strictEqual(collection.a, 0);
});

// ---- repeat evolves ----------------------------------------------------

test('award: catching a caught Pokémon again evolves it to the next stage', () => {
  const PM = withRoster(load());
  const collection = { a: 0 }; // "a" is caught at stage 0, can evolve to 1
  const result = PM.collection.award({ collection, rnd: () => 0 });
  assert.strictEqual(result.pokemonId, 'a');
  assert.strictEqual(result.stageIndex, 1);
  assert.strictEqual(result.evolved, true);
  assert.strictEqual(result.stars, 2);
  assert.strictEqual(collection.a, 1);
});

// ---- fully evolved never selected --------------------------------------

test('pickNext: a fully evolved Pokémon is never selected', () => {
  const PM = withRoster(load());
  // "c" has a single stage, so at stage 0 it is fully evolved.
  const collection = { c: 0 };
  for (let i = 0; i < 200; i++) {
    const id = PM.collection.pickNext(collection, () => i / 200);
    assert.notStrictEqual(id, 'c', `rnd=${(i / 200).toFixed(3)} selected fully-evolved c`);
  }
});

test('pickNext: only Pokémon that can still evolve are candidates', () => {
  const PM = withRoster(load());
  // "a" fully evolved (stage 2), "b" caught at 0 (can evolve), "c" uncaught (can evolve).
  const collection = { a: 2 };
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    seen.add(PM.collection.pickNext(collection, () => i / 200));
  }
  assert.ok(seen.has('b') && seen.has('c'), 'both catchable Pokémon appear');
  assert.ok(!seen.has('a'), 'fully evolved "a" never appears');
});

// ---- completion detected ----------------------------------------------

test('isComplete: false while any Pokémon can still evolve', () => {
  const PM = withRoster(load());
  assert.strictEqual(PM.collection.isComplete({}), false);
  assert.strictEqual(PM.collection.isComplete({ a: 2, b: 1, c: 0 }), true);
  assert.strictEqual(PM.collection.isComplete({ a: 2, b: 0, c: 0 }), false); // b not maxed
});

test('award: returns null once the whole collection is complete', () => {
  const PM = withRoster(load());
  const collection = { a: 2, b: 1, c: 0 }; // every Pokémon at its strongest form
  assert.strictEqual(PM.collection.isComplete(collection), true);
  assert.strictEqual(PM.collection.award({ collection, rnd: () => 0 }), null);
});

// ---- real roster sanity ------------------------------------------------

test('award: works against the real roster', () => {
  const PM = load(); // real roster, not overridden
  assert.ok(PM.data.pokemon.length >= 90);
  const result = PM.collection.award({ collection: {}, rnd: () => 0 });
  assert.ok(result, 'a catch is produced');
  assert.strictEqual(result.stageIndex, 0);
  assert.strictEqual(result.evolved, false);
  const p = PM.data.pokemon.find((x) => x.id === result.pokemonId);
  assert.ok(p, 'the awarded Pokémon exists in the roster');
});
