// Daily badge (E02/AND-13): the earned state and the played-days count come from
// the stored day list, validated on read. Pure logic, local day keys only, so the
// tests run in Node. Midnight and DST boundaries are checked through key
// arithmetic, the same way E03's streak.test.js does it.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
// vm contexts have their own Array/Object prototypes; compare plain JSON copies.
const plain = (v) => JSON.parse(JSON.stringify(v));

// The badge view is pure logic on the stored stats; load the core modules the
// same way the browser does (session reads the cleaned days list from streak).
function load() {
  const sandbox = {};
  sandbox.window = sandbox;
  for (const f of ['session.js', 'streak.js']) {
    vm.runInNewContext(read('js', 'core', f), sandbox);
  }
  return sandbox.PM;
}

test('badge: today in the stored days list earns the badge', () => {
  const S = load();
  const v = S.session.badgeView({ days: ['2026-12-07', '2026-12-08'] }, '2026-12-08');
  assert.strictEqual(v.earned, true);
  assert.strictEqual(v.count, 2);
});

test('badge: a day not in the list is simply not earned, nothing goes negative', () => {
  const S = load();
  const v = S.session.badgeView({ days: ['2026-12-07'] }, '2026-12-08');
  assert.strictEqual(v.earned, false);
  assert.strictEqual(v.count, 1);
  const empty = S.session.badgeView({}, '2026-12-08');
  assert.strictEqual(empty.earned, false);
  assert.strictEqual(empty.count, 0);
  const junk = S.session.badgeView(null, '2026-12-08');
  assert.strictEqual(junk.earned, false);
  assert.strictEqual(junk.count, 0);
});

test('badge: stored days are validated on read (bad shapes and strings ignored)', () => {
  const S = load();
  assert.strictEqual(S.session.badgeView({ days: '2026-12-08' }, '2026-12-08').earned, false,
    'a bare string is not a list');
  assert.strictEqual(S.session.badgeView({ days: { 0: '2026-12-08' } }, '2026-12-08').count, 0,
    'an object is not a list');
  const v = S.session.badgeView(
    { days: ['2026-12-08', 'bad', 7, null, '2026-02-30', '2026-1-5', '2026-12-07', '2026-12-08'] },
    '2026-12-08'
  );
  assert.strictEqual(v.earned, true);
  assert.strictEqual(v.count, 2, 'only the two real, unique keys count; junk and duplicates drop');
});

test('badge: the stored list is bounded to the newest 60 days, the count never drops', () => {
  const S = load();
  const days = [];
  for (let i = 0; i < 70; i++) days.push(S.streak.addDays('2026-01-01', i));
  const v = S.session.badgeView({ days: days }, S.streak.addDays('2026-01-01', 69));
  assert.strictEqual(v.count, S.streak.MAX_DAYS, 'the count saturates at the cap');
  assert.strictEqual(v.earned, true, 'the newest day is today');
});

test('badge: dayKey flips at local midnight', () => {
  const S = load();
  const at = (y, mo, d, h = 0, mi = 0, s = 0, ms = 0) => new Date(y, mo, d, h, mi, s, ms).getTime();
  assert.strictEqual(S.session.dayKey(at(2026, 11, 8, 23, 59, 59, 999)), '2026-12-08');
  assert.strictEqual(S.session.dayKey(at(2026, 11, 9, 0, 0, 0, 0)), '2026-12-09');
  assert.strictEqual(S.session.dayKey(at(2027, 0, 1, 12)), '2027-01-01');
});

test('badge: DST days advance the key by one, calendar math only', () => {
  const S = load();
  // EU spring forward on Sunday 2026-03-29 (23-hour day), fall back on 2026-10-25.
  assert.strictEqual(S.streak.addDays('2026-03-28', 1), '2026-03-29');
  assert.strictEqual(S.streak.addDays('2026-03-29', 1), '2026-03-30');
  assert.strictEqual(S.streak.addDays('2026-10-25', 1), '2026-10-26');
  // A day earned across a DST change still counts once.
  const v = S.session.badgeView({ days: ['2026-03-28', '2026-03-29', '2026-03-30'] }, '2026-03-30');
  assert.strictEqual(v.earned, true);
  assert.strictEqual(v.count, 3);
});

test('badge: the count line never repeats a day, duplicates in storage are dropped', () => {
  const S = load();
  const v = S.session.badgeView({ days: ['2026-12-08', '2026-12-08', '2026-12-07', '2026-12-07'] }, '2026-12-08');
  assert.strictEqual(v.count, 2, 'duplicate keys count once');
});

test('badge: strings have no negative copy', () => {
  const sandbox = {};
  sandbox.window = sandbox;
  vm.runInNewContext(read('js', 'core', 'strings.js'), sandbox);
  const dict = sandbox.PM.strings.uk;
  const keys = Object.keys(dict).filter((k) => k.indexOf('badge.') === 0);
  assert.ok(keys.length >= 3, 'E02 badge strings present');
  const bad = /програ|втрат|невда|поразк|скину|нуль|не вдал|пропустив|пропуст|знято|лишил|0 днів|штраф|увага|швидше/i;
  keys.forEach((k) => assert.ok(!bad.test(dict[k]), k + ': ' + dict[k]));
});