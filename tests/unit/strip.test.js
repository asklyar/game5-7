// Caught-Pokémon strip (E11): ordering model and catch-order persistence.
// The strip shows only the five most recent catches (SHOW_MAX), no arrows.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
// vm contexts have their own Array/Object prototypes; compare plain JSON copies.
const plain = (v) => JSON.parse(JSON.stringify(v));

const CATALOG = [
  { id: '1', emoji: '🌿', stages: [{ name: 'A1', dex: 1, emoji: '🌿' }, { name: 'A2', dex: 2, emoji: '🌿' }] },
  { id: '4', emoji: '🔥', stages: [{ name: 'B1', dex: 4, emoji: '🔥' }] },
  { id: '10', emoji: '🐛', stages: [{ name: 'C1', dex: 10, emoji: '🐛' }, { name: 'C2', dex: 11, emoji: '🐛' }] },
];

function loadStrip() {
  const sandbox = { console };
  sandbox.window = sandbox;
  sandbox.document = null; // model/orderIds never touch the DOM
  vm.runInNewContext(read('js', 'ui', 'strip.js'), sandbox);
  return sandbox.PM.strip;
}

test('strip: orderIds keeps saved catch order and drops unknown, duplicate and out-of-range ids', () => {
  const strip = loadStrip();
  const coll = { '1': 1, '4': 0, '10': 0 };
  const order = ['10', 'nope', '4', '10', '99', '1', 7];
  assert.deepStrictEqual(plain(strip.orderIds(coll, CATALOG, order)), ['10', '4', '1']);
});

test('strip: caught ids missing from saved order follow in numeric id order (old saves)', () => {
  const strip = loadStrip();
  const coll = { '10': 0, '4': 0, '1': 0 };
  assert.deepStrictEqual(plain(strip.orderIds(coll, CATALOG, [])), ['1', '4', '10']);
  assert.deepStrictEqual(plain(strip.orderIds(coll, CATALOG, ['10'])), ['10', '1', '4']);
});

test('strip: invalid stage values are not shown', () => {
  const strip = loadStrip();
  const coll = { '1': -1, '4': 0.5, '10': 9, };
  assert.deepStrictEqual(plain(strip.orderIds(coll, CATALOG, ['1', '4', '10'])), []);
  assert.deepStrictEqual(plain(strip.orderIds(null, CATALOG, ['1'])), []);
});

test('strip: model returns the current stage of each caught Pokémon in order', () => {
  const strip = loadStrip();
  const coll = { '1': 1, '4': 0 };
  assert.deepStrictEqual(plain(strip.model(coll, CATALOG, ['4', '1'])), [
    { id: '4', name: 'B1', dex: 4, emoji: '🔥' },
    { id: '1', name: 'A2', dex: 2, emoji: '🌿' },
  ]);
});

test('strip: model keeps only the five most recent catches (newest last)', () => {
  const strip = loadStrip();
  const big = {};
  const order = [];
  for (let i = 1; i <= 8; i++){ big[String(i)] = 0; order.push(String(i)); }
  assert.deepStrictEqual(plain(strip.model(big, CATALOG.concat(extraCatalog()), order).map((m) => m.id)), ['4', '5', '6', '7', '8']);
});

test('strip: empty collection gives an empty list', () => {
  const strip = loadStrip();
  assert.deepStrictEqual(plain(strip.model({}, CATALOG, [])), []);
});

function extraCatalog(){
  return ['5', '6', '7', '8'].map((id) => ({ id, emoji: '⭐', stages: [{ name: 'X' + id, dex: Number(id), emoji: '⭐' }] }));
}

test('strip: no arrow controls anywhere in the module or the page', () => {
  const src = read('js', 'ui', 'strip.js');
  assert.doesNotMatch(src, /scrollBy|scrollLeft|wireArrows|strip-arrow|strip-row/, 'arrow/scroll logic must be gone');
  const html = read('index.html');
  assert.doesNotMatch(html, /strip-arrow|strip-row|strip-wrap/, 'arrow markup must be gone');
  const css = read('css', 'main.css');
  assert.doesNotMatch(css, /strip-arrow|strip-row|strip-wrap|overflow-x:\s*auto/, 'arrow/scroll styles must be gone');
});

test('profiles: catch order is saved per kid, cleaned, and kept across reads', () => {
  const ls = (() => {
    const data = {};
    return { data,
      getItem: (k) => (Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null),
      setItem: (k, v) => { data[k] = String(v); },
      removeItem: (k) => { delete data[k]; } };
  })();
  const sandbox = { localStorage: ls, console };
  sandbox.window = sandbox;
  vm.runInNewContext(read('js', 'core', 'store.js'), sandbox);
  vm.runInNewContext(read('js', 'core', 'profiles.js'), sandbox);
  const P = sandbox.PM;

  const created = P.profiles.create({ name: 'Аня', avatar: '🦊', grade: 0 });
  assert.strictEqual(P.profiles.get(created.id).order.length, 0);

  P.profiles.saveActive({ collection: { '4': 0, '1': 0 }, order: ['4', '1', '4', '<x>', 5, '1'] });
  assert.deepStrictEqual(plain(P.profiles.active().order), ['4', '1']);

  // A kid created before E11 has no order field: it reads as an empty list.
  const other = P.profiles.create({ name: 'Богдан', avatar: '🐸', grade: 2 });
  P.profiles.setActive(created.id);
  assert.deepStrictEqual(plain(P.profiles.get(other.id).order), []);
});