/* ============ SKILL: nat2.foodchain (C36) ============
   Grade 2: food chain ecosystems - tile-based input.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  if (!window.PM || !window.PM.skills) return;

  var r = Math.random;

  window.PM.skills.register({
    id: 'nat2.foodchain',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.foodchain',
    tiers: 3,

    generate: function (ctx) {
      var foodChains = window.PlantData && window.PlantData.foodChains || [];

      if (!foodChains || foodChains.length === 0) {
        return {
          key: 'fc=' + Math.floor(r() * 3),
          prompt: { text: '', emoji: null },
          input: 'tiles',
          answer: [],
          options: [],
          hint: { text: null, dots: [] }
        };
      }

      var qIdx = Math.floor(r() * foodChains.length);
      return {
        key: 'fc=' + qIdx,
        prompt: {
          text: foodChains[qIdx].question || '',
          emoji: null
        },
        input: 'tiles',
        answer: JSON.stringify(foodChains[qIdx].steps),
        options: [],
        hint: { text: null, dots: [] }
      };
    }
  });
})();