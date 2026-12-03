// Per-kid profiles (E04): create / switch / save / migrate / corrupt data.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const storeFile = path.join(root, 'js', 'core', 'store.js');
const profilesFile = path.join(root, 'js', 'core', 'profiles.js');
const LABELS = { g0: 'Гравець 0 клас', g2: 'Гравець 2 клас' };

function fakeLocalStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value); },
    removeItem: (key) => { delete data[key]; },
  };
}

function load(ls) {
  const sandbox = { localStorage: ls };
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(storeFile, 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(profilesFile, 'utf8'), sandbox);
  return sandbox.PM;
}

const kid = (name, grade = 0, avatar = '🦊') => ({ name, grade, avatar });

test('profiles: empty storage lists nobody and has no active kid', () => {
  const PM = load(fakeLocalStorage());
  assert.deepEqual(PM.profiles.list(), []);
  assert.strictEqual(PM.profiles.activeId(), null);
  assert.strictEqual(PM.profiles.active(), null);
});

test('profiles: create makes the new kid active and keeps order', () => {
  const PM = load(fakeLocalStorage());
  const a = PM.profiles.create(kid('Аня', 0, '🦊'));
  const b = PM.profiles.create(kid('Богдан', 2, '🐸'));
  assert.strictEqual(a.ok, true);
  assert.strictEqual(b.ok, true);
  assert.notStrictEqual(a.id, b.id);
  assert.deepEqual(PM.profiles.list().map((p) => p.name), ['Аня', 'Богдан']);
  assert.strictEqual(PM.profiles.activeId(), b.id);
  assert.strictEqual(PM.profiles.get(a.id).grade, 0);
  assert.strictEqual(PM.profiles.get(b.id).grade, 2);
});

test('profiles: two kids of the same grade keep separate collections', () => {
  const PM = load(fakeLocalStorage());
  const a = PM.profiles.create(kid('Аня'));
  const b = PM.profiles.create(kid('Іван'));
  PM.profiles.setActive(a.id);
  PM.profiles.saveActive({ collection: { '1': 0, '4': 2 }, score: 5, caught: 2 });
  PM.profiles.setActive(b.id);
  assert.deepEqual(PM.profiles.active().collection, {});
  assert.strictEqual(PM.profiles.active().caught, 0);
  PM.profiles.setActive(a.id);
  assert.deepEqual(PM.profiles.active().collection, { '1': 0, '4': 2 });
  assert.strictEqual(PM.profiles.active().score, 5);
});

test('profiles: switching to an unknown id is refused', () => {
  const PM = load(fakeLocalStorage());
  const a = PM.profiles.create(kid('Аня'));
  assert.strictEqual(PM.profiles.setActive('nobody'), false);
  assert.strictEqual(PM.profiles.activeId(), a.id);
});

test('profiles: saveActive is refused when no kid is active', () => {
  const PM = load(fakeLocalStorage());
  assert.strictEqual(PM.profiles.saveActive({ caught: 1 }), false);
});

test('profiles: at most 4 kids', () => {
  const PM = load(fakeLocalStorage());
  for (let i = 0; i < 4; i++) assert.strictEqual(PM.profiles.create(kid('К' + i)).ok, true);
  assert.deepEqual(PM.profiles.create(kid('Зайвий')), { ok: false, reason: 'full' });
  assert.strictEqual(PM.profiles.list().length, 4);
});

test('profiles: names are sanitised and capped at 12 characters', () => {
  const PM = load(fakeLocalStorage());
  assert.strictEqual(PM.profiles.sanitizeName('  Аня\u0007  <b>x</b> '), 'Аня b x /b');
  assert.strictEqual(PM.profiles.sanitizeName('   \n\t  '), '');
  assert.strictEqual(PM.profiles.sanitizeName(42), '');
  const long = PM.profiles.sanitizeName('АААААААААААААААААААА');
  assert.strictEqual(Array.from(long).length, 12);
  const r = PM.profiles.create(kid('Дуже довге ім\'я для гравця'));
  assert.strictEqual(r.ok, true);
  assert.ok(Array.from(PM.profiles.get(r.id).name).length <= 12);
});

test('profiles: invalid create input is rejected with a reason', () => {
  const PM = load(fakeLocalStorage());
  assert.deepEqual(PM.profiles.create({ name: '   ', avatar: '🦊', grade: 0 }), { ok: false, reason: 'name' });
  assert.deepEqual(PM.profiles.create({ name: 'Аня', avatar: '<img>', grade: 0 }), { ok: false, reason: 'avatar' });
  assert.deepEqual(PM.profiles.create({ name: 'Аня', avatar: '🦊', grade: 5 }), { ok: false, reason: 'grade' });
  assert.deepEqual(PM.profiles.list(), []);
});

test('profiles: migrates old per-grade saves and keeps the old keys', () => {
  const old0 = { collection: { '1': 0 }, score: 3, caught: 3 };
  const old2 = { collection: { '2': 1 }, score: 5, caught: 4 };
  const ls = fakeLocalStorage({
    pokemath_profile_g0: JSON.stringify(old0),
    pokemath_profile_g2: JSON.stringify(old2),
  });
  const PM = load(ls);
  assert.strictEqual(PM.profiles.migrate(LABELS), 2);
  const list = PM.profiles.list();
  assert.deepEqual(list.map((p) => p.name), ['Гравець 0 клас', 'Гравець 2 клас']);
  assert.deepEqual(list.map((p) => p.grade), [0, 2]);
  assert.deepEqual(PM.profiles.get(list[0].id).collection, old0.collection);
  assert.strictEqual(PM.profiles.get(list[1].id).caught, 4);
  assert.strictEqual(PM.profiles.activeId(), list[0].id);
  assert.deepEqual(JSON.parse(ls.data.pokemath_profile_g0), old0, 'old g0 key untouched');
  assert.deepEqual(JSON.parse(ls.data.pokemath_profile_g2), old2, 'old g2 key untouched');
});

test('profiles: migration runs once and never duplicates kids', () => {
  const ls = fakeLocalStorage({ pokemath_profile_g0: JSON.stringify({ collection: {}, score: 1, caught: 1 }) });
  const PM = load(ls);
  assert.strictEqual(PM.profiles.migrate(LABELS), 1);
  assert.strictEqual(PM.profiles.migrate(LABELS), 0);
  assert.strictEqual(PM.profiles.list().length, 1);
});

test('profiles: fresh install migrates to nothing and is marked migrated', () => {
  const ls = fakeLocalStorage();
  const PM = load(ls);
  assert.strictEqual(PM.profiles.migrate(LABELS), 0);
  assert.strictEqual(PM.profiles.list().length, 0);
  // A kid created later must not be wiped or re-imported.
  PM.profiles.create(kid('Аня'));
  assert.strictEqual(PM.profiles.migrate(LABELS), 0);
  assert.strictEqual(PM.profiles.list().length, 1);
});

test('profiles: corrupt index is treated as empty, not a crash', () => {
  const ls = fakeLocalStorage({ pokemath_profiles: '{not json' });
  const PM = load(ls);
  assert.deepEqual(PM.profiles.list(), []);
  assert.strictEqual(PM.profiles.create(kid('Аня')).ok, true);
});

test('profiles: index entries pointing at missing or corrupt records are dropped', () => {
  const good = { name: 'Аня', avatar: '🦊', grade: 0, collection: {}, score: 0, caught: 0 };
  const ls = fakeLocalStorage({
    pokemath_profiles: JSON.stringify({ version: 1, order: ['ghost', 'bad', 'good1', 'good1', '../x'], active: 'ghost', migrated: true }),
    pokemath_p_bad: JSON.stringify({ name: '', avatar: '🦊' }),
    pokemath_p_good1: JSON.stringify(good),
  });
  const PM = load(ls);
  assert.deepEqual(PM.profiles.list().map((p) => p.id), ['good1']);
  assert.strictEqual(PM.profiles.activeId(), null, 'active pointed at a dropped kid');
});

test('profiles: corrupt record fields are clamped, not trusted', () => {
  const ls = fakeLocalStorage({
    pokemath_profiles: JSON.stringify({ version: 1, order: ['k1'], active: 'k1', migrated: true }),
    pokemath_p_k1: JSON.stringify({
      name: 'Аня\u0000',
      avatar: '<script>',
      grade: 9,
      collection: { '1': 0, '__proto__': 1, 'x y': 2, '2': -1, '3': 'five', '4': 99 },
      score: -4,
      caught: 'many',
    }),
  });
  const PM = load(ls);
  const p = PM.profiles.active();
  assert.strictEqual(p.name, 'Аня');
  assert.strictEqual(p.avatar, '🦊');
  assert.strictEqual(p.grade, 0);
  assert.deepEqual(p.collection, { '1': 0 });
  assert.strictEqual(p.score, 0);
  assert.strictEqual(p.caught, 0);
  assert.strictEqual(Object.keys(p.collection).includes('__proto__'), false);
});

test('profiles: a record that is not an object is ignored safely', () => {
  const ls = fakeLocalStorage({
    pokemath_profiles: JSON.stringify({ version: 1, order: ['k1'], active: null, migrated: true }),
    pokemath_p_k1: JSON.stringify([1, 2, 3]),
  });
  const PM = load(ls);
  assert.deepEqual(PM.profiles.list(), []);
});

test('profiles: works when localStorage throws (memory fallback)', () => {
  const throwing = {
    getItem() { throw new Error('denied'); },
    setItem() { throw new Error('denied'); },
    removeItem() { throw new Error('denied'); },
  };
  const PM = load(throwing);
  const a = PM.profiles.create(kid('Аня'));
  assert.strictEqual(a.ok, true);
  assert.strictEqual(PM.profiles.active().name, 'Аня');
});
