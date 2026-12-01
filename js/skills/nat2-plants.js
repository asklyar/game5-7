/* ============ SKILL: nat2.plants (C35) ============
   Grade 2: plant parts and functions.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  if (!window.PM || !window.PM.skills) return;

  var r = Math.random;

  window.PM.skills.register({
    id: 'nat2.plants',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.plants',
    tiers: 3,

    generate: function (ctx) {
      var plantParts = window.PlantData && window.PlantData.plantParts || [];

      if (!plantParts || plantParts.length === 0) {
        return {
          key: 'p=' + Math.floor(r() * 3),
          prompt: { text: '', emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { dots: ['STEM', 'FLOWER'] }
        };
      }

      var qIdx = Math.floor(r() * plantParts.length);
      return {
        key: 'p=' + qIdx,
        prompt: { text: plantParts[qIdx].question || '', emoji: null },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['STEM', 'FLOWER'] }
      };
    }
  });
})();