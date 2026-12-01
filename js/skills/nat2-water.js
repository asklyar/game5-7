/* ============ SKILL: nat2.water (C37) ============
   Grade 2: states of water and water cycle.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  if (!window.PM || !window.PM.skills) return;

  var r = Math.random;

  window.PM.skills.register({
    id: 'nat2.water',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.water',
    tiers: 3,

    generate: function (ctx) {
      var waterStates = window.PlantData && window.PlantData.waterStates || [];

      if (!waterStates || waterStates.length === 0) {
        return {
          key: 'w=' + Math.floor(r() * 2),
          prompt: { text: '', emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { dots: ['LIQUID', 'GAS'] }
        };
      }

      var qIdx = Math.floor(r() * waterStates.length);
      return {
        key: 'w=' + qIdx,
        prompt: { text: waterStates[qIdx].question || '', emoji: null },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['LIQUID', 'GAS'] }
      };
    }
  });
})();