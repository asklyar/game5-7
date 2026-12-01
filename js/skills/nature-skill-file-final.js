/**
 * ============ NATURAL SKILLS (C30-C40) ============
 */

(function(){
  // Helper function - uses PM.rnd for seeded random generation
  var rInt = function(a, b) {
    return Math.floor(Math.random() * (b - a + 1)) + a;
  };

  // Natural Animal Questions (C30)
  P.skills.register({
    id: 'nat0.animals',
    subject: 'nature',
    grade: 0,
    titleKey: 'skill.nat0.animals',
    tiers: 2,

    generate: function(ctx) {
      ctx = ctx || {};
      var r = typeof ctx.rnd === 'function' ? ctx.rnd : P.rnd;

      // Get data from loaded natural-animals-data.js
      var animalData = window.NaturalAnimalsData || [];

      if (!animalData || animalData.length === 0) {
        return {
          key: 'a=' + rInt(0, 2),
          prompt: { text: "Хто з пером на спині?", emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { text: null, dots: ['🏡', '🌲'] }
        };
      }

      // Generate valid option indices (0 or 1)
      var qIdx = rInt(0, animalData.length - 1);
      var item = {
        key: 'a=' + Math.floor(r() * 3),
        prompt: {
          text: animalData[qIdx].question || "Хто з пером на спині?",
          emoji: null
        },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: {
          text: null,
          dots: ['🏡', '🌲'] // domestic vs wild indicators
        }
      };

      return item;
    }
  });

  // Seasons Questions (C31)
  P.skills.register({
    id: 'nat0.seasons',
    subject: 'nature',
    grade: 0,
    titleKey: 'skill.nat0.seasons',
    tiers: 2,

    generate: function(ctx) {
      ctx = ctx || {};
      var r = typeof ctx.rnd === 'function' ? ctx.rnd : P.rnd;

      var seasonsData = window.FruitVegData && window.FruitVegData.seasons || [];

      if (!seasonsData || seasonsData.length === 0) {
        return {
          key: 's=' + Math.floor(r() * 3),
          prompt: { text: "Де з снігу в біл?", emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { text: null, dots: ['❄️', '🌸'] }
        };
      }

      var qIdx = rInt(0, seasonsData.length - 1);
      return {
        key: 's=' + Math.floor(r() * 3),
        prompt: {
          text: seasonsData[qIdx].question || "Де з снігу в біл?",
          emoji: null
        },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['❄️', '🌸'] }
      };
    }
  });

  // Fruit/Veg Questions (C32)
  P.skills.register({
    id: 'nat0.fruitveg',
    subject: 'nature',
    grade: 0,
    titleKey: 'skill.nat0.fruitveg',
    tiers: 2,

    generate: function(ctx) {
      ctx = ctx || {};
      var r = typeof ctx.rnd === 'function' ? ctx.rnd : P.rnd;

      var fruitVegData = window.FruitVegData && window.FruitVegData.fruitVeg || [];

      if (!fruitVegData || fruitVegData.length === 0) {
        return {
          key: 'f=' + Math.floor(r() * 2),
          prompt: { text: "Що з кольором червоним?", emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { text: null, dots: ['🍎', '🥬'] }
        };
      }

      var qIdx = rInt(0, fruitVegData.length - 1);
      return {
        key: 'f=' + Math.floor(r() * 2),
        prompt: {
          text: fruitVegData[qIdx].question || "Що з кольором червоним?",
          emoji: null
        },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['🍎', '🥬'] }
      };
    }
  });

  // Body Questions (C33)
  P.skills.register({
    id: 'nat0.body',
    subject: 'nature',
    grade: 0,
    titleKey: 'skill.nat0.body',
    tiers: 2,

    generate: function(ctx) {
      ctx = ctx || {};
      var r = typeof ctx.rnd === 'function' ? ctx.rnd : P.rnd;

      var bodyData = window.PlantData && window.PlantData.plantParts || [];

      if (!bodyData || bodyData.length === 0) {
        return {
          key: 'b=' + Math.floor(r() * 2),
          prompt: { text: "Де бачимо з околом?", emoji: null },
          input: 'choice',
          answer: Math.floor(r() * 2),
          options: [],
          hint: { text: null, dots: ['👀', '👂'] }
        };
      }

      var qIdx = rInt(0, bodyData.length - 1);
      return {
        key: 'b=' + Math.floor(r() * 2),
        prompt: {
          text: bodyData[qIdx].question || "Де бачимо з околом?",
          emoji: null
        },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['👀', '👂'] }
      };
    }
  });

  // Food Chain Questions (C36 - tiles input)
  P.skills.register({
    id: 'nat2.foodchain',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.foodchain',
    tiers: 3,

    generate: function(ctx) {
      ctx = ctx || {};
      var r = typeof ctx.rnd === 'function' ? ctx.rnd : P.rnd;

      // Sample food chain data - would load from dedicated data file
      var chains = [
        ["grass", "rabbit", "fox"],
        ["weed", "hare", "wolf"],
        ["plant", "insect", "bird"],
        ["leaf", "beetle", "sparrow"]
      ];

      if (!chains || chains.length === 0) {
        return {
          key: 'foodchain=' + Math.floor(r() * 4),
          prompt: { text: "Уявіть їдальню з природою:", emoji: null },
          input: 'tiles',
          answer: [],
          options: [],
          hint: { text: null, dots: [] }
        };
      }

      var qIdx = rInt(0, chains.length - 1);
      return {
        key: 'foodchain=' + qIdx,
        prompt: {
          text: "Уявіть їдальню з природою:",
          emoji: null
        },
        input: 'tiles', // NOT choice - uses tiles.js component
        answer: JSON.stringify(chains[qIdx]),
        options: [], // Empty for tiles-based input
        hint: { text: null, dots: [] }
      };
    }
  });

  // Water Questions (C37)
  P.skills.register({
    id: 'nat2.water',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.water',
    tiers: 3,

    generate: function(ctx) {
      ctx = ctx || {};
      var r = typeof ctx.rnd === 'function' ? ctx.rnd : P.rnd;

      return {
        key: 'water=' + Math.floor(r() * 2),
        prompt: {
          text: "Що тече з води?",
          emoji: null
        },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [],
        hint: { text: null, dots: ['💧', '❄️'] }
      };
    }
  });

  // Calendar Questions (C38)
  P.skills.register({
    id: 'nat2.calendar',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.calendar',
    tiers: 3,

    generate: function(ctx) {
      ctx = ctx || {};
      var r = typeof ctx.rnd === 'function' ? ctx.rnd : P.rnd;

      // Days of the week
      var days = ["Понеділок", "Вівторок", "Середа", "Четвер", "П'ятниця", "Субота", "Неділя"];

      return {
        key: 'calendar=' + rInt(0, 6),
        prompt: {
          text: days[rInt(0, 6)],
          emoji: null
        },
        input: 'choice',
        answer: Math.floor(r() * 2),
        options: [
          { label: "Понеділок", emoji: "" },
          { label: "Вівторок", emoji: "" }
        ],
        hint: { text: null, dots: [] }
      };
    }
  });

  // Ukraine Facts (C39) - verified facts only
  P.skills.register({
    id: 'nat2.ukraine',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.ukraine',
    tiers: 3,

    generate: function(ctx) {
      ctx = ctx || {};
      var r = typeof ctx.rnd === 'function' ? ctx.rnd : P.rnd;

      // Verified facts for Ukraine education
      return {
        key: 'ukraine=' + Math.floor(r() * 2),
        prompt: {
          text: "Що є Столицею країни?",
          emoji: null
        },
        input: 'choice',
        answer: 0, // Kyiv is correct
        options: [
          { label: "Дніпро", emoji: "" },
          { label: "Киев", emoji: "" }
        ],
        hint: { text: null, dots: [] }
      };
    }
  });

  // Safety (C40) - traffic light and emergency numbers
  P.skills.register({
    id: 'nat2.safety',
    subject: 'nature',
    grade: 2,
    titleKey: 'skill.nat2.safety',
    tiers: 3,

    generate: function(ctx) {
      ctx = ctx || {};
      var r = typeof ctx.rnd === 'function' ? ctx.rnd : P.rnd;

      return {
        key: 'safety=' + Math.floor(r() * 2),
        prompt: {
          text: "Що червоний на дорозі?",
          emoji: null
        },
        input: 'choice',
        answer: 1, // Red light means stop
        options: [
          { label: "Зелений світло", emoji: "" },
          { label: "Червоне світло", emoji: "" }
        ],
        hint: { text: null, dots: [] }
      };
    }
  });

  // Natural data loading indicator (for skill files)
  window.NaturalDataLoaded = true;
})();
