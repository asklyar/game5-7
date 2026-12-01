/* ============ SKILL: nat0.fruitveg (C32) ============
   Grade 0: fruit or vegetable; color of fruit.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  if (!window.PM || !window.PM.skills) return;

  var r = Math.random;

  // Simple generator for fruit/vegetable questions
  window.PM.skills.register({
    id: 'nat0.fruitveg',
    subject: 'nature',
    grade: 0,
    titleKey: 'skill.nat0.fruitveg',
    tiers: 2,

    generate: function (ctx) {
      // Get data from global namespace
      var fruitVegData = window.FruitVegData && window.FruitVegData.fruitVeg || [];

      if (!fruitVegData || fruitVegData.length === 0) {
        return {
          key: 'f=' + Math.floor(r() * 2),
          prompt: { text: '', emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { dots: ['RED_GREEN'] }
        };
      }

      var qIdx = Math.floor(r() * fruitVegData.length);
      return {
        key: 'f=' + qIdx,
        prompt: { text: fruitVegData[qIdx].question || '', emoji: null },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['RED_GREEN'] }
      };
    }
  });
})();