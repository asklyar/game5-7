/* ============ SKILL: nat2.animalgroups (C34) ============
   Grade 2: classify animals by group.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  if (!window.PM || !window.PM.skills) return;

  var r = Math.random;

  window.PM.skills.register({
    id: 'nat2.animalgroups',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.animalgroups',
    tiers: 3,

    generate: function (ctx) {
      var animalGroups = window.PlantData && window.PlantData.animalGroups || [];

      if (!animalGroups || animalGroups.length === 0) {
        return {
          key: 'group=' + Math.floor(r() * 4),
          prompt: { text: '', emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { dots: ['TURTLE', 'BIRD'] }
        };
      }

      var qIdx = Math.floor(r() * animalGroups.length);
      return {
        key: 'group=' + qIdx,
        prompt: { text: animalGroups[qIdx].question || '', emoji: null },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['TURTLE', 'BIRD'] }
      };
    }
  });
})();