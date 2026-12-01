/* ============ SKILL: nat0.seasons (C31) ============
   Grade 0: season recognition by weather, clothing, and activities.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var SEASON_EMOJI = {
    'winter': '❄️',
    'spring': '🌸',
    'summer': '🌞',
    'autumn': '🍂',
    'morning': '🌅',
    'afternoon': '☀️',
    'evening': '🌆',
    'night': '🌙',
    'partly-cloudy': '⛁'
  };

  function makeIntMin(r, lo, hi) {
    return Math.floor(r() * (hi - lo + 1)) + lo;
  }

  var r = typeof window.PM.rnd === 'function' ? window.PM.rnd : Math.random;

  // Get seasons data from global or use defaults
  if (!window.SeasonData) {
    window.SeasonData = [
      { id: 'winter', label: 'WINTER', emoji: '❄️' },
      { id: 'spring', label: 'SPRING', emoji: '🌸' },
      { id: 'summer', label: 'SUMMER', emoji: '🌞' },
      { id: 'autumn', label: 'AUTUMN', emoji: '🍂' },
      { id: 'morning', label: 'DAWN', emoji: '🌅' },
      { id: 'afternoon', label: 'DAYTIME', emoji: '☀️' },
      { id: 'evening', label: 'DUSK', emoji: '🌆' },
      { id: 'night', label: 'NIGHT', emoji: '🌙' },
      { id: 'partly-cloudy', label: 'PARTLY_CLOUDY', emoji: '⛁' }
    ];
  }

  var registerSkill = function() {
    if (typeof window.PM !== 'undefined') {
      window.PM.skills = window.PM.skills || {};
    }

    var r = typeof window.PM.rnd === 'function' ? window.PM.rnd : makeIntMin(r, 0, 1);

    if (!window.PM.skills) return;

    var item = {
      id: 'nat0.seasons',
      subject: 'nature',
      grade: 0,
      titleKey: 'skill.nat0.seasons',
      tiers: 2,
      generate: function (ctx) {
        var rndFunc = typeof ctx.rnd === 'function' ? ctx.rnd : makeIntMin(r, 0, 1);

        if (!SEASONS_DATA || SEASONS_DATA.length === 0) {
          return {
            key: 's=' + makeIntMin(rndFunc, 0, 2),
            prompt: { text: '', emoji: null },
            input: 'choice',
            answer: makeIntMin(rndFunc, 0, 1),
            options: [],
            hint: { dots: ['SNOW', 'FLOWER'] }
          };
        }

        var qIdx = makeIntMin(rndFunc, 0, SEASONS_DATA.length - 1);
        return {
          key: 's=' + makeIntMin(rndFunc, 0, 3),
          prompt: { text: SEASONS_DATA[qIdx].question || '', emoji: null },
          input: 'choice',
          answer: makeIntMin(rndFunc, 0, 1),
          options: [],
          hint: { text: null, dots: ['SNOW', 'FLOWER'] }
        };
      }
    };

    window.PM.skills.register(item);
  }();
})();

// Make seasons data available to skill file
if (typeof window.SeasonData === 'undefined') {
  window.SeasonData = [
    { id: 'winter', label: 'WINTER', emoji: '❄️' },
    { id: 'spring', label: 'SPRING', emoji: '🌸' },
    { id: 'summer', label: 'SUMMER', emoji: '🌞' },
    { id: 'autumn', label: 'AUTUMN', emoji: '🍂' },
    { id: 'morning', label: 'DAWN', emoji: '🌅' },
    { id: 'afternoon', label: 'DAYTIME', emoji: '☀️' },
    { id: 'evening', label: 'DUSK', emoji: '🌆' },
    { id: 'night', label: 'NIGHT', emoji: '🌙' },
    { id: 'partly-cloudy', label: 'PARTLY_CLOUDY', emoji: '⛁' }
  ];
}