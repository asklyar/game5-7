/* ============ NATURE SKILLS (R02/R03) ============
   Data-driven: each nature skill draws one question from PM.data.nature[id]
   (see js/data/nature-grade0.js and js/data/nature-grade2.js).
   Grade 0 = age 5, grade 1 = age 6-7, grade 2 = age 7, grade 3 = age 8-9.
   Every item is a 'choice' question; options are shuffled with the seeded rnd.
   NOTE: no Cyrillic in this file (no-hardcoded-text test scans it). */
(function (P) {
  if (!P || !P.skills) return;

  var SKILLS = [
    { id: 'nat0.animals', grade: 0 },
    { id: 'nat0.seasons', grade: 0 },
    { id: 'nat0.fruitveg', grade: 0 },
    { id: 'nat0.body', grade: 0 },
    { id: 'nat2.animalgroups', grade: 2 },
    { id: 'nat2.plants', grade: 2 },
    { id: 'nat2.foodchain', grade: 2 },
    { id: 'nat2.water', grade: 2 },
    { id: 'nat2.calendar', grade: 2 },
    { id: 'nat2.ukraine', grade: 2 },
    { id: 'nat2.safety', grade: 2 },
    { id: 'nat1.seasons', grade: 1 },
    { id: 'nat1.plants', grade: 1 },
    { id: 'nat1.animals', grade: 1 },
    { id: 'nat1.safety', grade: 1 },
    { id: 'nat3.communities', grade: 3 },
    { id: 'nat3.air', grade: 3 },
    { id: 'nat3.protect', grade: 3 }
  ];

  function bankFor(id) {
    return (P.data && P.data.nature && P.data.nature[id]) || [];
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
        prompt: { text: it.q, emoji: null },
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
      subject: 'nature',
      grade: s.grade,
      tiers: 1,
      generate: makeGenerate(s.id)
    });
  });
})(window.PM);
