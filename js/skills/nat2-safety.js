/* ============ SKILL: nat2.safety (C40) ============
   Grade 2: traffic rules and emergency numbers.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  if (!window.PM || !window.PM.skills) return;

  var r = Math.random;

  window.PM.skills.register({
    id: 'nat2.safety',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.safety',
    tiers: 3,

    generate: function (ctx) {
      var safetyRules = window.PlantData && window.PlantData.safetyRules || [];

      if (!safetyRules || safetyRules.length === 0) {
        return {
          key: 's=' + Math.floor(r() * 2),
          prompt: { text: '', emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { dots: ['SAFE', 'EMERGENCY'] }
        };
      }

      var qIdx = Math.floor(r() * safetyRules.length);
      return {
        key: 's=' + qIdx,
        prompt: { text: safetyRules[qIdx].question || '', emoji: null },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['SAFE', 'EMERGENCY'] }
      };
    }
  });
})();