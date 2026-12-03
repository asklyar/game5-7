// Weekly streak (E03): Monday-start weeks, year and DST boundaries, pause day,
// stored day list validation. Pure logic, local day keys only.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');

function load() {
  const sandbox = {};
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js', 'core', 'streak.js'), 'utf8'), sandbox);
  return sandbox.PM.streak;
}

const S = load();

function states(view) {
  return plain(view.days.map((c) => c.state));
}

// Arrays made inside the vm sandbox are not reference-equal to ours; compare plain copies.
function plain(x) {
  return JSON.parse(JSON.stringify(x));
}

test('streak: week starts on Monday (Monday maps to itself, Sunday to the Monday before)', () => {
  assert.strictEqual(S.weekStart('2026-11-30'), '2026-11-30'); // Monday
  assert.strictEqual(S.weekStart('2026-12-03'), '2026-11-30'); // Thursday
  assert.strictEqual(S.weekStart('2026-12-06'), '2026-11-30'); // Sunday, same week
});

test('streak: Sunday to Monday rolls over to a new week', () => {
  assert.strictEqual(S.weekStart('2026-12-06'), '2026-11-30');
  assert.strictEqual(S.weekStart('2026-12-07'), '2026-12-07');
  const sunday = S.weekView(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'], '2026-12-06');
  assert.strictEqual(sunday.played, 4);
  assert.strictEqual(sunday.goalMet, true);
  const monday = S.weekView(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'], '2026-12-07');
  assert.strictEqual(monday.start, '2026-12-07');
  assert.strictEqual(monday.played, 0);
  assert.strictEqual(monday.goalMet, false);
});

test('streak: year boundary (Thursday 31 Dec 2026 and Friday 1 Jan 2027 share a week)', () => {
  assert.strictEqual(S.weekStart('2026-12-31'), '2026-12-28');
  assert.strictEqual(S.weekStart('2027-01-01'), '2026-12-28');
  assert.strictEqual(S.addDays('2026-12-31', 1), '2027-01-01');
  assert.strictEqual(S.addDays('2027-01-01', -1), '2026-12-31');
  const v = S.weekView(['2026-12-28', '2026-12-30', '2026-12-31'], '2027-01-01');
  assert.strictEqual(v.start, '2026-12-28');
  assert.strictEqual(v.played, 3);
  assert.strictEqual(v.days[6].key, '2027-01-03');
});

test('streak: DST weeks use calendar keys, not millisecond math', () => {
  // EU spring forward on Sunday 2026-03-29 (23-hour day), fall back on 2026-10-25.
  assert.strictEqual(S.weekStart('2026-03-29'), '2026-03-23');
  assert.strictEqual(S.addDays('2026-03-28', 1), '2026-03-29');
  assert.strictEqual(S.addDays('2026-03-29', 1), '2026-03-30');
  assert.strictEqual(S.weekStart('2026-10-25'), '2026-10-19');
  assert.strictEqual(S.addDays('2026-10-25', 1), '2026-10-26');
  const v = S.weekView(['2026-03-28', '2026-03-30', '2026-03-31'], '2026-03-31');
  assert.strictEqual(v.start, '2026-03-30');
  assert.strictEqual(v.played, 2);
  assert.strictEqual(v.days[0].key, '2026-03-30');
});

test('streak: days are 7 cells, Monday first, with future and today states', () => {
  const v = S.weekView([], '2026-12-03');
  assert.strictEqual(v.days.length, 7);
  assert.deepStrictEqual(states(v), ['empty', 'empty', 'empty', 'today', 'future', 'future', 'future']);
  assert.strictEqual(v.days[0].key, '2026-11-30');
  assert.strictEqual(v.days[6].key, '2026-12-06');
});

test('streak: goal is 4 days and played days fill their cells', () => {
  const v = S.weekView(['2026-11-30', '2026-12-01', '2026-12-02'], '2026-12-03');
  assert.strictEqual(S.GOAL, 4);
  assert.strictEqual(v.goal, 4);
  assert.strictEqual(v.played, 3);
  assert.strictEqual(v.goalMet, false);
});

test('streak: one free pause day covers a single missed past day', () => {
  // Tue 12-01 missed, Mon/Wed/Thu played: pause covers Tue, so 3 played + 1 pause = goal.
  const v = S.weekView(['2026-11-30', '2026-12-02', '2026-12-03'], '2026-12-03');
  assert.strictEqual(v.pauseUsed, true);
  assert.deepStrictEqual(states(v), ['played', 'pause', 'played', 'played', 'future', 'future', 'future']);
  assert.strictEqual(v.played, 3);
  assert.strictEqual(v.goalMet, true);
});

test('streak: no pause when two or more past days are missed', () => {
  const v = S.weekView(['2026-11-30'], '2026-12-03');
  assert.strictEqual(v.pauseUsed, false);
  assert.ok(!states(v).includes('pause'));
  assert.strictEqual(v.goalMet, false);
});

test('streak: today is never a missed day, so no pause is spent on it', () => {
  const v = S.weekView(['2026-11-30', '2026-12-01', '2026-12-02'], '2026-12-03');
  assert.strictEqual(v.pauseUsed, false);
  assert.strictEqual(v.days[3].state, 'today');
  assert.strictEqual(v.days[3].key, '2026-12-03');
});

test('streak: stored days are validated (bad shapes and strings ignored)', () => {
  assert.deepStrictEqual(plain(S.cleanDays(null)), []);
  assert.deepStrictEqual(plain(S.cleanDays('2026-12-03')), []);
  assert.deepStrictEqual(plain(S.cleanDays({ 0: '2026-12-03' })), []);
  assert.deepStrictEqual(
    plain(S.cleanDays(['2026-12-03', 'bad', 7, null, '2026-02-30', '2026-1-5', '2026-12-01', '2026-12-03'])),
    ['2026-12-01', '2026-12-03']
  );
  assert.deepStrictEqual(plain(S.cleanDays(['2026-12-03', '2026-12-01'])), ['2026-12-01', '2026-12-03']);
});

test('streak: stored list is bounded to the newest 60 days', () => {
  const list = [];
  for (let i = 0; i < 70; i++) list.push(S.addDays('2026-01-01', i));
  const kept = S.cleanDays(list);
  assert.strictEqual(kept.length, S.MAX_DAYS);
  assert.strictEqual(kept[kept.length - 1], S.addDays('2026-01-01', 69));
  assert.strictEqual(kept[0], S.addDays('2026-01-01', 10));
});

test('streak: addDay dedupes and ignores invalid keys', () => {
  assert.deepStrictEqual(plain(S.addDay(['2026-12-01'], '2026-12-01')), ['2026-12-01']);
  assert.deepStrictEqual(plain(S.addDay(['2026-12-01'], '2026-12-03')), ['2026-12-01', '2026-12-03']);
  assert.deepStrictEqual(plain(S.addDay(undefined, 'nope')), []);
});

test('streak: week view never reports negative counts', () => {
  const v = S.weekView(['x', 5], '2026-12-03');
  assert.ok(v.played >= 0);
  assert.strictEqual(v.played, 0);
  assert.strictEqual(v.goalMet, false);
});

test('streak: strings have no negative copy', () => {
  const sandbox = {};
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js', 'core', 'strings.js'), 'utf8'), sandbox);
  const dict = sandbox.PM.strings.uk;
  const keys = Object.keys(dict).filter((k) => k.indexOf('streak.') === 0);
  assert.ok(keys.length >= 10, 'E03 strings present');
  const bad = /програ|втрат|невда|поразк|скину|нуль|не вдал|пропустив|пропуст|знято|лишил|0 днів|штраф|увага|швидше/i;
  keys.forEach((k) => assert.ok(!bad.test(dict[k]), k + ': ' + dict[k]));
});
