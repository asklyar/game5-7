/* ============ SKILL: nat0.body (C33) ============
   Grade 0: body parts and senses.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  if (!window.PM || !window.PM.skills) return;

  var r = Math.random;

  window.PM.skills.register({
    id: 'nat0.body',
    subject: 'nature',
    grade: 0,
    titleKey: 'skill.nat0.body',
    tiers: 2,

    generate: function (ctx) {
      var bodyParts = window.PlantData && window.PlantData.plantParts || [];

      if (!bodyParts || bodyParts.length === 0) {
        return {
          key: 'b=' + Math.floor(r() * 2),
          prompt: { text: '', emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { dots: ['EYE', 'EAR'] }
        };
      }

      var qIdx = Math.floor(r() * bodyParts.length);
      return {
        key: 'b=' + qIdx,
        prompt: { text: bodyParts[qIdx].question || '', emoji: null },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['EYE', 'EAR'] }
      };
    }
  });
})();