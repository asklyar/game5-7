/* ============ SKILL: math.addsub60 (T17, R10 choice items) ============
   Grade 2 (a 7-year-old): addition and subtraction within 0..60, never negative.

   Behaviour:
     ~50% addition      a + b,  with 0 <= a, 0 <= b, and a + b <= 60
     ~50% subtraction   a - b,  with 0 <= a and 0 <= b <= a, so a - b >= 0
   The answer is always an integer in 0..60.

   R10: every item is a 'choice' question with exactly 4 number options
   (the answer plus 3 distinct nearest distractors inside 0..60).

   key is normalised so "a+b" and "b+a" are the same question.
   NOTE: no Cyrillic anywhere in this file. The displayed minus is U+2212. */
window.PM = window.PM || {};
(function (P) {
  if (!P.skills || typeof P.skills.register !== 'function') return;
  if (P.skills.get && P.skills.get('math.addsub60')) return;

  var MAX = 60;

  function makeRndInt(r) {
    return function (a, b) {
      var lo = Math.min(a, b);
      var hi = Math.max(a, b);
      return lo + Math.floor(r() * (hi - lo + 1));
    };
  }

  // Three distinct wrong numbers in [0, MAX], taken from the nearest ones.
  function distractors(answer, rInt) {
    var pool = [];
    for (var n = 0; n <= MAX; n++) if (n !== answer) pool.push(n);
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

  function build(op, a, b, rInt) {
    var answer = (op === '+') ? a + b : a - b;
    var text = (op === '+')
      ? a + ' + ' + b + ' = ?'
      : a + ' − ' + b + ' = ?';
    var numbers = shuffle([answer].concat(distractors(answer, rInt)), rInt);
    return {
      key: '',
      prompt: { text: text, emoji: null, speak: null },
      input: 'choice',
      answer: String(answer),
      options: numbers.map(function (n) { return { label: String(n), emoji: null }; }),
      hint: null
    };
  }

  P.skills.register({
    id: 'math.addsub60',
    subject: 'math',
    grade: 2,
    titleKey: 'skill.math.addsub60',
    tiers: 1,
    generate: function (ctx) {
      ctx = ctx || {};
      var r = (typeof ctx.rnd === 'function') ? ctx.rnd : P.rnd;
      var rInt = makeRndInt(r);
      var item;
      if (r() < 0.5) {
        // addition: a + b, 0 <= a, 0 <= b, a + b <= MAX
        var a = rInt(0, MAX);
        var b = rInt(0, MAX - a);
        item = build('+', a, b, rInt);
        var nums = [a, b].sort(function (x, y) { return x - y; });
        item.key = nums[0] + '+' + nums[1];
      } else {
        // subtraction: a - b, 0 <= a, 0 <= b <= a -> a - b >= 0
        var c = rInt(0, MAX);
        var d = rInt(0, c);
        item = build('−', c, d, rInt);
        item.key = c + '-' + d;
      }
      return item;
    }
  });
})(window.PM);
