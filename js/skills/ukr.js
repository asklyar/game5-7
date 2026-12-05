/* ============ UKRAINIAN SKILLS (R08, R10 four options) ============
   Data-driven: each Ukrainian skill draws one question from PM.data.ukr[id]
   (see js/data/ukr-grade0.js and js/data/ukr-grade2.js).
   Grade 0 = age 5 (pictures + letters), grade 2 = age 7 (reading and grammar basics).
   Every item is a 'choice' question; options are shuffled with the seeded rnd.

   R10: most items show 4 options. Two skills get extra wrong options computed
   here, so no content has to be typed for them:
     ukr0.syllables  missing syllable counts (1..4) are added; a different count is always wrong.
     ukr2.sentence   the correct sentence has a capital letter and an end mark, so a
                     sentence without the capital and/or without the end mark is always wrong.
   Exempt (2-3 options, decided by Andrew 2026-12-03): ukr2.vowels, ukr2.gender, ukr2.stress.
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
    { id: 'ukr2.sentence', grade: 2 },
    { id: 'ukr1.softsign', grade: 1 },
    { id: 'ukr1.capital', grade: 1 },
    { id: 'ukr1.syllables', grade: 1 },
    { id: 'ukr1.wordsentence', grade: 1 },
    { id: 'ukr3.partsofspeech', grade: 3 },
    { id: 'ukr3.opposites', grade: 3 },
    { id: 'ukr3.synonyms', grade: 3 }
  ];

  // Wrong-option candidates per answer, used only to reach 4 options.
  var PAD = {
    'ukr0.syllables': function () { return ['1', '2', '3', '4']; },
    'ukr2.sentence': function (answer) {
      var m = /^(.*?)([.!?]?)$/.exec(answer);
      var body = m[1];
      var end = m[2];
      var lower = body.charAt(0).toLowerCase() + body.slice(1);
      return [lower + end, body + '', lower + ''];
    }
  };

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

  // Add wrong labels (never equal to the answer, never duplicated) until 4 options.
  function padToFour(list, id, answer, rnd) {
    if (!PAD[id] || list.length >= 4) return list;
    var have = {};
    list.forEach(function (o) { have[o[0]] = true; });
    var extra = PAD[id](answer).filter(function (c) {
      return c !== answer && !have[c];
    });
    extra = shuffle(extra, rnd);
    while (list.length < 4 && extra.length) list.push([extra.shift(), '']);
    return list;
  }

  function makeGenerate(id) {
    return function (ctx) {
      var items = bankFor(id);
      if (items.length === 0) throw new Error('PM.skills: no content for ' + id);
      var rnd = typeof ctx.rnd === 'function' ? ctx.rnd : Math.random;
      var idx = Math.min(items.length - 1, Math.floor(rnd() * items.length));
      var it = items[idx];
      var pairs = padToFour(it.o.slice(), id, it.a, rnd);
      var options = shuffle(pairs.map(function (o) {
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
