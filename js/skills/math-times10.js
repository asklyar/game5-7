/* ============ SKILL: math.times10 (T17, R10 choice items) ============
   Grade 2 (a 7-year-old): multiplication table 1..10.

   Behaviour:
     Multiplication: a * b, with 1 <= a <= 10 and 1 <= b <= 10.
     Answer is an integer in 1..100.

   R10: every item is a 'choice' question with exactly 4 number options
   (the answer plus 3 distinct nearest distractors inside 1..100).

   key is normalised so "a*b" and "b*a" are the same question.
   NOTE: no Cyrillic anywhere in this file. The displayed multiplication sign is U+00D7. */
window.PM = window.PM || {};
(function (P) {
  if (!P.skills || typeof P.skills.register !== 'function') return;
  if (P.skills.get && P.skills.get('math.times10')) return;

  var LO = 1, HI = 100;

  function makeRndInt(r) {
    return function (a, b) {
      var lo = Math.min(a, b);
      var hi = Math.max(a, b);
      return lo + Math.floor(r() * (hi - lo + 1));
    };
  }

  // Three distinct wrong numbers in [LO, HI], taken from the nearest ones.
  function distractors(answer, rInt) {
    var pool = [];
    for (var n = LO; n <= HI; n++) if (n !== answer) pool.push(n);
    pool.sort(function (x, y) { return Math.abs(x - answer) - Math.abs(y - answer); });
    pool = pool.slice(0, 6);
    var out = [];
    while (out.length < 3) out.push(pool.splice(rInt(0, pool.length - 1), 1)[0]);
    return out;
  }

  function shuffle(arr, rInt) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = rInt(0, i);
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  P.skills.register({
    id: 'math.times10',
    subject: 'math',
    grade: 2,
    titleKey: 'skill.math.times10',
    tiers: 1,
    generate: function (ctx) {
      ctx = ctx || {};
      var r = (typeof ctx.rnd === 'function') ? ctx.rnd : P.rnd;
      var rInt = makeRndInt(r);
      var a = rInt(1, 10);
      var b = rInt(1, 10);
      var answer = a * b;
      var text = a + ' × ' + b + ' = ?';
      var nums = [a, b].sort(function (x, y) { return x - y; });
      var numbers = shuffle([answer].concat(distractors(answer, rInt)), rInt);
      return {
        key: nums[0] + '*' + nums[1],
        prompt: { text: text, emoji: null, speak: null },
        input: 'choice',
        answer: String(answer),
        options: numbers.map(function (n) { return { label: String(n), emoji: null }; }),
        hint: null
      };
    }
  });
})(window.PM);
