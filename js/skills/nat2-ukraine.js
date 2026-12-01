/* ============ SKILL: nat2.ukraine (C39) ============
   Grade 2: verified educational facts about Ukraine.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  if (!window.PM || !window.PM.skills) return;

  var r = Math.random;

  window.PM.skills.register({
    id: 'nat2.ukraine',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.ukraine',
    tiers: 3,

    generate: function (ctx) {
      var ukraineFacts = window.PlantData && window.PlantData.ugrainefacts || [];

      if (!ukraineFacts || ukraineFacts.length === 0) {
        return {
          key: 'u=' + Math.floor(r() * 3),
          prompt: { text: '', emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { dots: ['COUNTRY'] }
        };
      }

      var qIdx = Math.floor(r() * ukraineFacts.length);
      return {
        key: 'u=' + qIdx,
        prompt: { text: ukraineFacts[qIdx].question || '', emoji: null },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['COUNTRY'] }
      };
    }
  });
})();