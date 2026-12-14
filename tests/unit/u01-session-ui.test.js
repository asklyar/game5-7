// Session UI: grade -> level mapping, single-subject sessions of 8, last played subject per profile.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, 'js', 'core', f), 'utf8');

function fakeLocalStorage() {
  const data = {};
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
}

function load() {
  const sandbox = { localStorage: fakeLocalStorage() };
  sandbox.window = sandbox;
  for (const f of ['store.js', 'profiles.js', 'session.js']) vm.runInNewContext(read(f), sandbox);
  return sandbox.PM;
}

test('grade 0 plays LEVEL 5 and grade 2 plays LEVEL 7 (and back)', () => {
  const S = load().session;
  assert.strictEqual(S.levelForGrade(0), 5);
  assert.strictEqual(S.levelForGrade(2), 7);
  assert.strictEqual(S.levelForGrade(undefined), 5);
  assert.strictEqual(S.gradeForLevel(5), 0);
  assert.strictEqual(S.gradeForLevel(7), 2);
});

test('normalizeSubject: unknown or missing falls back to math', () => {
  const S = load().session;
  assert.strictEqual(S.normalizeSubject('en'), 'en');
  assert.strictEqual(S.normalizeSubject('nature'), 'nature');
  assert.strictEqual(S.normalizeSubject('chess'), 'math');
  assert.strictEqual(S.normalizeSubject(null), 'math');
});

test('single-subject session: 8 questions of one subject, counter ends after 8 correct answers', () => {
  const S = load().session;
  const st = S.createFor('ukr', 8, () => 0.5);
  assert.strictEqual(st.size, 8);
  assert.deepStrictEqual(Array.from(st.plan), new Array(8).fill('ukr'));
  for (let i = 0; i < 8; i++) {
    assert.strictEqual(S.isDone(st), false, 'not done before answer ' + (i + 1));
    assert.strictEqual(S.current(st), 'ukr');
    S.answerRight(st);
  }
  assert.strictEqual(S.isDone(st), true);
  assert.strictEqual(S.current(st), null);
  assert.strictEqual(S.summary(st).answered, 8);
});

test('a wrong try does not advance the counter (no punishment)', () => {
  const S = load().session;
  const st = S.createFor('math', 8, () => 0.5);
  S.answerWrong(st);
  S.answerWrong(st);
  assert.strictEqual(st.index, 0);
  S.answerRight(st);
  assert.strictEqual(st.index, 1);
});

test('default session size is 8', () => {
  const S = load().session;
  assert.strictEqual(S.createFor('en').size, 8);
});

test('profile remembers the last played subject; default math; bad values fall back', () => {
  const P = load().profiles;
  const made = P.create({ name: 'Аня', avatar: '🦊', grade: 0 });
  assert.ok(made.ok);
  assert.strictEqual(P.active().lastSubject, 'math');
  P.saveActive({ lastSubject: 'nature' });
  assert.strictEqual(P.active().lastSubject, 'nature');
  P.saveActive({ score: 3 });  // other saves keep it
  assert.strictEqual(P.active().lastSubject, 'nature');
  P.saveActive({ lastSubject: 'chess' });
  assert.strictEqual(P.active().lastSubject, 'math');
});

test('last subject is per kid', () => {
  const P = load().profiles;
  P.create({ name: 'Аня', avatar: '🦊', grade: 0 });
  P.saveActive({ lastSubject: 'en' });
  const second = P.create({ name: 'Іван', avatar: '🐸', grade: 2 });
  assert.strictEqual(P.active().lastSubject, 'math');
  P.setActive(P.list()[0].id);
  assert.strictEqual(P.active().lastSubject, 'en');
  assert.ok(second.ok);
});
