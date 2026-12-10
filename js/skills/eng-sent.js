/* ============ SKILL: eng.sent.g2 ============
   English sentence translation skill for grade 2.
   Data-driven: draws one question from PM.data.sentences[id]
   (see js/data/sentences-en.js).
   Prompt: an English sentence. Options: 4 unique Ukrainian translations.
   Distractors are drawn from OTHER sentences in the same topic when the
   topic has at least 4 sentences, otherwise from the whole bank.
   NOTE: no Cyrillic in this file (scanned by no-hardcoded-text test). */
window.PM = window.PM || {};
(function (P) {
  if (!P.skills || typeof P.skills.register !== 'function') return;
  if (P.skills.get && P.skills.get('eng.sent.g2')) return;

  var SKILL_ID = 'eng.sent.g2';

  function bank() {
    return (P.data && P.data.sentences && P.data.sentences[SKILL_ID]) || [];
  }

  function makeRndInt(r) {
    return function (a, b) {
      var lo = Math.min(a, b);
      var hi = Math.max(a, b);
      return lo + Math.floor(r() * (hi - lo + 1));
    };
  }

  function shuffle(list, rInt) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = rInt(0, i);
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  // Pick 3 distractor sentences, preferring the same topic, then the whole bank.
  function pickDistractors(all, target, rInt) {
    function topicPool() {
      var pool = [];
      for (var i = 0; i < all.length; i++) {
        if (all[i] !== target && all[i].topic === target.topic) pool.push(all[i]);
      }
      return pool;
    }
    function otherPool() {
      var pool = [];
      for (var j = 0; j < all.length; j++) {
        if (all[j] !== target) pool.push(all[j]);
      }
      return pool;
    }

    var distractors = [];
    var tp = topicPool();
    while (distractors.length < 3 && tp.length > 0) {
      var idx = rInt(0, tp.length - 1);
      distractors.push(tp.splice(idx, 1)[0]);
    }
    if (distractors.length < 3) {
      var op = otherPool();
      while (distractors.length < 3 && op.length > 0) {
        var oidx = rInt(0, op.length - 1);
        distractors.push(op.splice(oidx, 1)[0]);
      }
    }
    return distractors;
  }

  P.skills.register({
    id: SKILL_ID,
    subject: 'eng',
    grade: 2,
    tiers: 1,
    generate: function (ctx) {
      ctx = ctx || {};
      var all = (ctx.sentences) || bank();
      if (!all || all.length < 4) {
        throw new Error('PM.skills.' + SKILL_ID + ': need at least 4 sentences in bank');
      }
      var r = (typeof ctx.rnd === 'function') ? ctx.rnd : P.rnd;
      var rInt = makeRndInt(r);
      var target = all[rInt(0, all.length - 1)];
      var distractors = pickDistractors(all, target, rInt);
      var picked = [target].concat(distractors);
      var options = [];
      for (var i = 0; i < picked.length; i++) {
        options.push({ label: picked[i].uk, emoji: picked[i].emoji || null });
      }
      options = shuffle(options, rInt);

      return {
        key: target.id,
        prompt: {
          text: target.en,
          emoji: target.emoji || null,
          speak: target.en
        },
        input: 'choice',
        answer: target.uk,
        options: options,
        hint: { key: 'hint.eng.sent.g2' }
      };
    }
  });
})(window.PM);
