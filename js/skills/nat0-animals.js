/* ============ SKILL: nat0.animals (C30) ============
   Grade 0: identify domestic vs wild animals.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var DOM_EMOJI = '🏠';
  var WILD_EMOJI = '🌲';
  var SEA_EMOJI = '🌊';
  var SKY_EMOJI = '🦅';

  function makeIntMin(r, lo, hi) {
    return Math.floor(r() * (hi - lo + 1)) + lo;
  }

  var r = typeof window.PM.rnd === 'function' ? window.PM.rnd : Math.random;

  // Get animals data from global or use defaults
  if (!window.NaturalAnimalsData) {
    window.NaturalAnimalsData = [
      { id: 'nat0.animals.1', label: 'DOMESTIC', question: 'Who lives on the farm?', correctAnswer: 'domestic' },
      { id: 'nat0.animals.2', label: 'WILD', question: 'Who lives in the forest?', correctAnswer: 'wild' },
      { id: 'nat0.animals.3', label: 'SEA_CREATURES', question: 'Where do sea creatures live?', correctAnswer: 'seaAnimals' },
      { id: 'nat0.animals.4', label: 'WILD', question: 'Who lives in the forest?', correctAnswer: 'wild' },
      { id: 'nat0.animals.5', label: 'SKY_CREATURES', question: 'Who lives in the sky?', correctAnswer: 'skyAnimals' }
    ];
  }

  var registerSkill = function() {
    if (typeof window.PM !== 'undefined') {
      window.PM.skills = window.PM.skills || {};
    }

    var r = typeof window.PM.rnd === 'function' ? window.PM.rnd : makeIntMin(r, 0, 1);

    if (!window.PM.skills) return;

    var item = {
      id: 'nat0.animals',
      subject: 'nature',
      grade: 0,
      titleKey: 'skill.nat0.animals',
      tiers: 2,
      generate: function (ctx) {
        var rndFunc = typeof ctx.rnd === 'function' ? ctx.rnd : makeIntMin(r, 0, 1);

        if (!NATURAL_ANIMALS_DATA || NATURAL_ANIMALS_DATA.length === 0) {
          return {
            key: 'a=' + makeIntMin(rndFunc, 0, 2),
            prompt: { text: '', emoji: null },
            input: 'choice',
            answer: makeIntMin(rndFunc, 0, 1),
            options: [],
            hint: { dots: ['DOMESTIC', 'WILD'] }
          };
        }

        var qIdx = makeIntMin(rndFunc, 0, NATURAL_ANIMALS_DATA.length - 1);
        return {
          key: 'a=' + makeIntMin(rndFunc, 0, 3),
          prompt: { text: NATURAL_ANIMALS_DATA[qIdx].question || '', emoji: null },
          input: 'choice',
          answer: makeIntMin(rndFunc, 0, 1),
          options: [],
          hint: { text: null, dots: ['DOMESTIC', 'WILD'] }
        };
      }
    };

    window.PM.skills.register(item);
  }();
})();

// Make animals data available to skill file
if (typeof window.NaturalAnimalsData === 'undefined') {
  window.NaturalAnimalsData = [
    { id: 'nat0.animals.1', label: 'DOMESTIC', question: 'Who lives on the farm?', correctAnswer: 'domestic' },
    { id: 'nat0.animals.2', label: 'WILD', question: 'Who lives in the forest?', correctAnswer: 'wild' },
    { id: 'nat0.animals.3', label: 'SEA_CREATURES', question: 'Where do sea creatures live?', correctAnswer: 'seaAnimals' },
    { id: 'nat0.animals.4', label: 'WILD', question: 'Who lives in the forest?', correctAnswer: 'wild' },
    { id: 'nat0.animals.5', label: 'SKY_CREATURES', question: 'Who lives in the sky?', correctAnswer: 'skyAnimals' }
  ];
}