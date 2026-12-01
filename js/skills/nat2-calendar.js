/* ============ SKILL: nat2.calendar (C38) ============
   Grade 2: months and days of week.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  if (!window.PM || !window.PM.skills) return;

  var r = Math.random;

  window.PM.skills.register({
    id: 'nat2.calendar',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.calendar',
    tiers: 3,

    generate: function (ctx) {
      var calendarData = window.PlantData && window.PlantData.calendarData || [];

      if (!calendarData || calendarData.length === 0) {
        return {
          key: 'c=' + Math.floor(r() * 3),
          prompt: { text: '', emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { dots: ['MONTHS'] }
        };
      }

      var qIdx = Math.floor(r() * calendarData.length);
      return {
        key: 'c=' + qIdx,
        prompt: { text: calendarData[qIdx].question || '', emoji: null },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['MONTHS'] }
      };
    }
  });
})();