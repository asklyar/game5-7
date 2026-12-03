/* ============ UKRAINIAN SKILLS (R08) ============
   Data-driven: each Ukrainian skill draws one question from PM.data.ukr[id]
   (see js/data/ukr-grade0.js and js/data/ukr-grade2.js).
   Grade 0 = age 5 (pictures + letters), grade 2 = age 7 (reading and grammar basics).
   Every item is a 'choice' question; options are shuffled with the seeded rnd.
   NOTE: no Cyrillic in this file (no-hardcoded-text test scans it). */
(function (P) {
  if (!P || !P.skills) return;

  var SKILLS = [
    { id: 'ukr0.letters', grade: 0 },
    { id: 'ukr0.firstletter', grade: 0 },
    { id: 'ukr0.pictureword', grade: 0 },
    { id: 'ukr0.syllables', grade: 0 },
    { id: 'ukr2.vowels', grade: 2 },
    { id: 'ukr2.alphabet', grade: 2 },
    { id: 'ukr2.stress', grade: 2 },
    { id: 'ukr2.gender', grade: 2 },
    { id: 'ukr2.sentence', grade: 2 }
  ];

  function bankFor(id) {
    return (P.data && P.data.ukr && P.data.ukr[id]) || [];
  }

  function shuffle(arr, rnd) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function makeGenerate(id) {
    return function (ctx) {
      var items = bankFor(id);
      if (items.length === 0) throw new Error('PM.skills: no content for ' + id);
      var rnd = typeof ctx.rnd === 'function' ? ctx.rnd : Math.random;
      var idx = Math.min(items.length - 1, Math.floor(rnd() * items.length));
      var it = items[idx];
      var options = shuffle(it.o.map(function (o) {
        return { label: o[0], emoji: o[1] || null };
      }), rnd);
      return {
        key: id + ':' + idx,
        prompt: { text: it.q, emoji: it.p || null },
        input: 'choice',
        answer: it.a,
        options: options,
        hint: { key: 'hint.' + id }
      };
    };
  }

  SKILLS.forEach(function (s) {
    P.skills.register({
      id: s.id,
      subject: 'ukr',
      grade: s.grade,
      tiers: 1,
      generate: makeGenerate(s.id)
    });
  });
})(window.PM);
