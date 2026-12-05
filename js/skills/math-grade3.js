/* ============ SKILLS: math.tables3, math.divide3 (grade 3, age 8-9) ============
   Multiplication table 2..9 (times 1..10) and the matching division.
   One item = one question with exactly 4 number options (answer + 3 nearest distractors).
   NOTE: no Cyrillic. Displayed signs: × (U+00D7) and ÷ (U+00F7). */
window.PM = window.PM || {};
(function (P) {
  if (!P.skills || typeof P.skills.register !== 'function') return;
  if (P.skills.get && P.skills.get('math.tables3')) return;

  function makeRndInt(r) {
    return function (a, b) {
      var lo = Math.min(a, b);
      var hi = Math.max(a, b);
      return lo + Math.floor(r() * (hi - lo + 1));
    };
  }

  // Three distinct wrong numbers in [lo, hi] taken from the nearest candidates.
  function distractors(answer, rInt, lo, hi) {
    var pool = [];
    for (var n = lo; n <= hi; n++) if (n !== answer) pool.push(n);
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

  function choiceItem(key, text, answer, numbers) {
    return {
      key: key,
      prompt: { text: text, emoji: null, speak: null },
      input: 'choice',
      answer: String(answer),
      options: numbers.map(function (n) { return { label: String(n), emoji: null }; }),
      hint: null
    };
  }

  P.skills.register({
    id: 'math.tables3',
    subject: 'math',
    grade: 3,
    titleKey: 'skill.math.tables3',
    tiers: 1,
    generate: function (ctx) {
      ctx = ctx || {};
      var r = (typeof ctx.rnd === 'function') ? ctx.rnd : P.rnd;
      var rInt = makeRndInt(r);
      var a = rInt(2, 9);
      var b = rInt(1, 10);
      var answer = a * b;
      var nums = [a, b].sort(function (x, y) { return x - y; });
      var numbers = shuffle([answer].concat(distractors(answer, rInt, 1, 100)), rInt);
      return choiceItem(nums[0] + '*' + nums[1], a + ' × ' + b + ' = ?', answer, numbers);
    }
  });

  P.skills.register({
    id: 'math.divide3',
    subject: 'math',
    grade: 3,
    titleKey: 'skill.math.divide3',
    tiers: 1,
    generate: function (ctx) {
      ctx = ctx || {};
      var r = (typeof ctx.rnd === 'function') ? ctx.rnd : P.rnd;
      var rInt = makeRndInt(r);
      var divisor = rInt(2, 9);
      var quotient = rInt(1, 10);
      var dividend = divisor * quotient;
      var numbers = shuffle([quotient].concat(distractors(quotient, rInt, 1, 10)), rInt);
      return choiceItem('d:' + dividend + '/' + divisor, dividend + ' ÷ ' + divisor + ' = ?', quotient, numbers);
    }
  });
})(window.PM);
