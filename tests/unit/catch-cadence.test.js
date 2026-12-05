// Catch cadence (F-catch): a Pokémon is caught after a random 3, 4 or 5 correct answers
// given on the first try. Wrong-then-right answers never count toward a catch.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
function load() {
  const sandbox = { console };
  sandbox.window = sandbox;
  for (const f of ['js/core/session.js']) {
    vm.runInNewContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox);
  }
  return sandbox.PM;
}

// Deterministic generator: a seeded LCG in [0, 1).
function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test('catch cadence: nextCatchGap is 3, 4 or 5 and covers all three values', () => {
  const P = load();
  assert.strictEqual(P.session.nextCatchGap(() => 0), 3);
  assert.strictEqual(P.session.nextCatchGap(() => 0.5), 4);
  assert.strictEqual(P.session.nextCatchGap(() => 0.999), 5);
  const rnd = lcg(11);
  for (let i = 0; i < 500; i++) {
    const g = P.session.nextCatchGap(rnd);
    assert.ok(g >= 3 && g <= 5, `gap ${g} out of range`);
  }
});

test('catch cadence: catches on the gap-th first-try correct answer, then re-rolls', () => {
  const P = load();
  // rnd always 0 -> the first gap is 3.
  const state = P.session.create(8, ['math'], () => 0);
  assert.strictEqual(P.session.catchDue(state, true), false);
  assert.strictEqual(P.session.catchDue(state, true), false);
  assert.strictEqual(P.session.catchDue(state, true), true);
  // After a catch the next gap is drawn again (still 3 with this rnd).
  assert.strictEqual(P.session.catchDue(state, true), false);
  assert.strictEqual(P.session.catchDue(state, true), false);
  assert.strictEqual(P.session.catchDue(state, true), true);
});

test('catch cadence: a wrong-then-right answer never catches and does not move the count', () => {
  const P = load();
  const state = P.session.create(8, ['math'], () => 0);
  assert.strictEqual(P.session.catchDue(state, true), false);   // 2 left
  for (let i = 0; i < 10; i++) {
    assert.strictEqual(P.session.catchDue(state, false), false);
  }
  assert.strictEqual(P.session.catchDue(state, true), false);   // 1 left
  assert.strictEqual(P.session.catchDue(state, true), true);
});

test('catch cadence: without a session state a first-try answer catches, a retry does not', () => {
  const P = load();
  assert.strictEqual(P.session.catchDue(null, true), true);
  assert.strictEqual(P.session.catchDue(null, false), false);
});

test('catch cadence: over many answers catches are between one in five and one in three', () => {
  const P = load();
  const state = P.session.create(8, ['math'], lcg(2026));
  let answers = 0, catches = 0;
  for (let i = 0; i < 3000; i++) {
    answers++;
    if (P.session.catchDue(state, true)) catches++;
  }
  const ratio = catches / answers;
  assert.ok(ratio >= 1 / 5 - 0.01 && ratio <= 1 / 3 + 0.01, `ratio ${ratio}`);
});
