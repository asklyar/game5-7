// Daily session builder and stats (E01): balance across subjects, no repeats,
// size setting, first-try correct counts, per-profile stats, local day key.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const sessionFile = path.join(root, 'js', 'core', 'session.js');

function load() {
  const sandbox = {};
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(sessionFile, 'utf8'), sandbox);
  return sandbox.PM.session;
}

// Small seeded generator (mulberry32), so every test run is deterministic.
function seeded(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function counts(list) {
  const out = {};
  list.forEach((s) => { out[s] = (out[s] || 0) + 1; });
  return out;
}

function hasNeighbours(list) {
  return list.some((s, i) => i > 0 && s === list[i - 1]);
}

test('session: size is 6, 8 or 10 and defaults to 8', () => {
  const S = load();
  assert.deepStrictEqual([...S.SIZES], [6, 8, 10]);
  assert.strictEqual(S.normalizeSize(6), 6);
  assert.strictEqual(S.normalizeSize('10'), 10);
  assert.strictEqual(S.normalizeSize(8), 8);
  assert.strictEqual(S.normalizeSize(7), 8);
  assert.strictEqual(S.normalizeSize(undefined), 8);
  assert.strictEqual(S.normalizeSize('abc'), 8);
});

test('session: plan has exactly the requested number of questions', () => {
  const S = load();
  for (const size of [6, 8, 10]) {
    for (let seed = 1; seed <= 30; seed++) {
      assert.strictEqual(S.plan(size, S.SUBJECTS, seeded(seed)).length, size);
    }
  }
});

test('session: subjects are balanced (counts differ by at most one)', () => {
  const S = load();
  for (const size of [6, 8, 10]) {
    for (let seed = 1; seed <= 100; seed++) {
      const c = counts(S.plan(size, S.SUBJECTS, seeded(seed)));
      const values = S.SUBJECTS.map((s) => c[s] || 0);
      assert.ok(values.every((v) => v >= 1), `every subject present (size ${size}, seed ${seed})`);
      assert.ok(Math.max(...values) - Math.min(...values) <= 1, `balanced (size ${size}, seed ${seed})`);
    }
  }
});

test('session: size 8 over four subjects gives exactly two of each', () => {
  const S = load();
  const c = counts(S.plan(8, S.SUBJECTS, seeded(7)));
  assert.deepStrictEqual(c, { math: 2, ukr: 2, nature: 2, en: 2 });
});

test('session: same subject is not asked twice in a row when avoidable', () => {
  const S = load();
  for (const size of [6, 8, 10]) {
    for (let seed = 1; seed <= 200; seed++) {
      assert.strictEqual(hasNeighbours(S.plan(size, S.SUBJECTS, seeded(seed))), false,
        `no neighbours (size ${size}, seed ${seed})`);
    }
  }
});

test('session: plan is deterministic for the same seed and can use one subject', () => {
  const S = load();
  assert.deepStrictEqual([...S.plan(8, S.SUBJECTS, seeded(42))], [...S.plan(8, S.SUBJECTS, seeded(42))]);
  const only = [...S.plan(6, ['math'], seeded(3))];
  assert.deepStrictEqual(only, ['math', 'math', 'math', 'math', 'math', 'math']);
});

test('session: a key is asked at most once per session, per subject', () => {
  const S = load();
  const st = S.create(8, S.SUBJECTS, seeded(5));
  assert.strictEqual(S.isSeen(st, 'math', '3+4'), false);
  S.markSeen(st, 'math', '3+4');
  assert.strictEqual(S.isSeen(st, 'math', '3+4'), true);
  assert.strictEqual(S.isSeen(st, 'en', '3+4'), false, 'same key in another subject is different');
  assert.strictEqual(S.isSeen(null, 'math', '3+4'), false, 'no session, nothing is seen');
});

test('session: first-try correct counts, a wrong try still moves on', () => {
  const S = load();
  const st = S.create(6, S.SUBJECTS, seeded(9));
  const first = S.current(st);
  S.answerRight(st);                       // right on the first try
  const second = S.current(st);
  S.answerWrong(st);                       // wrong, then right
  S.answerRight(st);
  const sum = S.summary(st);
  assert.strictEqual(st.index, 2);
  assert.strictEqual(sum.answered, 2);
  assert.strictEqual(sum.correct, 1, 'only the first-try answer counts as correct');
  assert.strictEqual(st.asked[first] + st.asked[second], 2, 'both answers are counted as asked');
  assert.strictEqual(S.current(st), st.plan[2]);
});

test('session: always ends after its size, no failure state', () => {
  const S = load();
  for (const size of [6, 8, 10]) {
    const st = S.create(size, S.SUBJECTS, seeded(size));
    assert.strictEqual(S.isDone(st), false);
    for (let i = 0; i < size; i++) {
      assert.ok(S.current(st), 'a question is waiting');
      S.answerWrong(st);
      S.answerRight(st);
    }
    assert.strictEqual(S.isDone(st), true);
    assert.strictEqual(S.current(st), null);
    assert.strictEqual(S.summary(st).total, size);
    assert.strictEqual(S.summary(st).correct, 0, 'wrong tries never count as correct');
  }
});

test('session: summary lists catches in order', () => {
  const S = load();
  const st = S.create(6, S.SUBJECTS, seeded(2));
  S.noteCatch(st, 'Піка', 25);
  S.noteCatch(st, 'Райчу', 26);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(S.summary(st).caught)),
    [{ name: 'Піка', dex: 25 }, { name: 'Райчу', dex: 26 }]);
});

test('session: applyStats adds one session and per-subject counts', () => {
  const S = load();
  const st = S.create(6, ['math'], seeded(1));
  S.answerRight(st); S.answerWrong(st); S.answerRight(st);
  const first = S.applyStats(undefined, st, '2026-12-03');
  assert.strictEqual(first.sessions, 1);
  assert.strictEqual(first.lastDate, '2026-12-03');
  assert.strictEqual(first.asked.math, 2);
  assert.strictEqual(first.correct.math, 1);
  const second = S.applyStats(first, st, '2026-12-04');
  assert.strictEqual(second.sessions, 2);
  assert.strictEqual(second.lastDate, '2026-12-04');
  assert.strictEqual(second.asked.math, 4);
  assert.strictEqual(second.correct.math, 2);
  assert.strictEqual(second.correct.en, 0);
});

test('session: applyStats drops junk from storage', () => {
  const S = load();
  const st = S.create(6, S.SUBJECTS, seeded(1));
  const out = S.applyStats({ sessions: -4, lastDate: 'yesterday', asked: { math: 'x', hack: 9, ukr: -1 }, correct: [1] }, st, 'bad');
  assert.strictEqual(out.sessions, 1);
  assert.strictEqual(out.lastDate, '');
  assert.strictEqual(out.asked.math, 0);
  assert.strictEqual(out.asked.ukr, 0);
  assert.strictEqual(Object.prototype.hasOwnProperty.call(out.asked, 'hack'), false);
  assert.deepStrictEqual(Object.keys(out.correct).sort(), ['en', 'math', 'nature', 'ukr']);
});

test('session: dayKey uses the local calendar day (midnight edges, padding)', () => {
  const S = load();
  const at = (y, mo, d, h = 0, mi = 0, s = 0) => new Date(y, mo, d, h, mi, s).getTime();
  assert.strictEqual(S.dayKey(at(2026, 11, 3, 0, 0, 0)), '2026-12-03');
  assert.strictEqual(S.dayKey(at(2026, 11, 3, 23, 59, 59)), '2026-12-03');
  assert.strictEqual(S.dayKey(at(2026, 11, 4, 0, 0, 0)), '2026-12-04');
  assert.strictEqual(S.dayKey(at(2027, 0, 5, 12)), '2027-01-05');
});
