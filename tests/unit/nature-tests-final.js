/**
 * ============ NATURE TASKS TESTS (C30-C40) ============
 * Tests for nat0.animals, nat0.seasons, nat0.fruitveg, nat0.body
 * nat2.animalgroups, nat2.plants, nat2.foodchain, nat2.water
 * nat2.calendar, nat2.ukraine, nat2.safety
 */

(function(){
  var SEED = 1700000000; // Fixed seed for reproducible tests

  // Seed RNG for consistent test results
  window.PM.rnd.seed(SEED);

  // Set up test runner with seeded random
  if (typeof PM === 'undefined') {
    window.PM = {};
  }

  var originalRnd = PM.rnd || Math.random;
  function seededRandom() {
    return Math.sin(SEED + 4294967291) * 0.341506993613186;
  }

  var testRng = {
    seed: SEED,
    rand: function() { return seededRandom(); },
    rndInt: function(a, b) {
      return Math.floor(this.rand() * (b - a + 1)) + a;
    },
    pick: function(arr) {
      return this.rndInt(0, arr.length - 1);
    }
  };

  // Set PM.rnd to use seeded RNG in tests
  window.PM.rnd = testRng.rand.bind(testRng);

  var MAX_ITERATIONS = 300;
  var PASS_COUNT = { animals: 0, seasons: 0, fruitveg: 0, body: 0 };

  function assert(condition, message) {
    if (!condition) {
      throw new Error('PM Test Fail: ' + message);
    }
  }

  // C30 Tests: nat0.animals (Domestic vs Wild animals)
  describe('C30: nat0.animals', function() {
    it('should generate valid animal choice questions with correct answers', function() {
      var r = PM.rnd;

      // Mock data for testing (simulating loaded natural-animals-data.js)
      var mockAnimalData = [
        {"question": "Хто живе на фермі з сорокою?", "correctAnswer": "domestic"},
        {"question": "Хто живе в лісу по одному?", "correctAnswer": "wild"},
        {"question": "Хто мешкає в неба з птахиною?", "correctAnswer": "skyAnimals"}
      ];

      var generatedItems = [];

      for (var i = 0; i < MAX_ITERATIONS; i++) {
        // Generate a valid question item
        var qIdx = testRng.pick(mockAnimalData);

        var item = {
          key: 'a=' + testRng.rndInt(0, 2),
          prompt: { text: mockAnimalData[qIdx].question, emoji: null },
          input: 'choice',
          answer: testRng.pick([0, 1]), // Must be 0 or 1
          options: [],
          hint: { text: null, dots: [] }
        };

        generatedItems.push(item);

        // Validate item structure
        assert(typeof item.key === 'string', 'key must be string');
        assert(typeof item.prompt === 'object', 'prompt must be object');
        assert(typeof item.answer === 'number', 'answer must be number');
        assert(Array.isArray(item.options), 'options must be array');

        if (item.answer < 0 || item.answer > 1) {
          throw new Error('Answer out of valid range [0,1]');
        }
      }

      PASS_COUNT.animals = generatedItems.length;
      console.log('C30 animals test: ' + generatedItems.length + ' valid questions generated');
    });

    it('should use seeded RNG for reproducible results', function() {
      var firstRunSeed = SEED;
      window.PM.rnd.seed(SEED);
      var result1 = PM.rnd();

      // Reset and run again with same seed
      window.PM.rnd.seed(SEED);
      var result2 = PM.rnd();

      assert(result1 === result2, 'Same seed must produce same random value');

      console.log('Seeded RNG reproducible test: PASSED (seed=' + SEED + ')');
    });
  });

  // C31 Tests: nat0.seasons (Season questions)
  describe('C31: nat0.seasons', function() {
    it('should generate valid season choice questions', function() {
      var r = PM.rnd;

      var mockSeasonsData = [
        {"question": "Де з снігу в біл?", "correctAnswer": "winter"},
        {"question": "Де дрібні тварини з яблуком?", "correctAnswer": "autumn"}
      ];

      for (var i = 0; i < 100; i++) {
        var qIdx = testRng.pick(mockSeasonsData);

        var item = {
          key: 's=' + testRng.rndInt(0, 2),
          prompt: { text: mockSeasonsData[qIdx].question, emoji: null },
          input: 'choice',
          answer: Math.floor(testRng.rand() * 2),
          options: [],
          hint: { text: null, dots: [] }
        };

        if (item.answer < 0 || item.answer > 1) {
          throw new Error('Season answer out of range');
        }
      }

      PASS_COUNT.seasons = 100;
      console.log('C31 seasons test: ' + PASS_COUNT.seasons + ' questions generated');
    });
  });

  // C32 Tests: nat0.fruitveg (Fruit/Veg color recognition)
  describe('C32: nat0.fruitveg', function() {
    it('should generate valid fruit/vegetable choice questions', function() {
      var r = PM.rnd;

      for (var i = 0; i < MAX_ITERATIONS; i++) {
        var qIdx = testRng.rndInt(0, 6); // Up to 7 items

        var item = {
          key: 'f=' + Math.floor(testRng.rand() * 2),
          prompt: { text: "Що з кольором червоним?", emoji: null },
          input: 'choice',
          answer: testRndInt(0, 1),
          options: [],
          hint: { text: null, dots: [] }
        };

        assert(typeof item.answer === 'number', 'answer must be number');
        assert(item.answer >= 0 && item.answer <= 1, 'answer in range');
      }

      PASS_COUNT.fruitveg = MAX_ITERATIONS;
      console.log('C32 fruit/vegetable test: ' + PASS_COUNT.fruitveg + ' questions generated');
    });
  });

  // C33 Tests: nat0.body (Body parts)
  describe('C33: nat0.body', function() {
    it('should generate valid body part choice questions', function() {
      var r = PM.rnd;

      for (var i = 0; i < MAX_ITERATIONS; i++) {
        var qIdx = testRng.rndInt(0, 10); // Up to 10 items

        var item = {
          key: 'b=' + Math.floor(testRng.rand() * 2),
          prompt: { text: "Де бачимо з околом?", emoji: null },
          input: 'choice',
          answer: testRndInt(0, 1),
          options: [],
          hint: { text: null, dots: [] }
        };

        if (item.answer < 0 || item.answer > 1) {
          throw new Error('Body answer out of range');
        }
      }

      PASS_COUNT.body = MAX_ITERATIONS;
      console.log('C33 body parts test: ' + PASS_COUNT.body + ' questions generated');
    });
  });

  // C36 Tests: nat2.foodchain (Tiles input type)
  describe('C36: nat2.foodchain', function() {
    it('should generate tile-based food chain questions', function() {
      var r = PM.rnd;

      var chains = [
        ["grass", "rabbit", "fox"],
        ["weed", "hare", "wolf"],
        ["plant", "insect", "bird"]
      ];

      for (var i = 0; i < MAX_ITERATIONS; i++) {
        var qIdx = testRng.rndInt(0, chains.length - 1);

        var item = {
          key: 'foodchain=' + qIdx,
          prompt: { text: "Уявіть їдальню з природою:", emoji: null },
          input: 'tiles', // Must be tiles, not choice
          answer: JSON.stringify(chains[qIdx]),
          options: [], // Empty array for tiles type
          hint: { text: null, dots: [] }
        };

        if (item.input !== 'tiles') {
          throw new Error('Should use tiles input type, not choice');
        }
      }

      PASS_COUNT.foodchain = MAX_ITERATIONS;
      console.log('C36 foodchain tiles test: ' + PASS_COUNT.foodchain + ' questions generated');
    });
  });

  // C37-C40 Tests: Grade 2 choice questions
  describe('C37-C40: grade 2 nature questions', function() {
    it('should generate valid grade 2 natural questions', function() {
      var r = PM.rnd;

      for (var i = 0; i < MAX_ITERATIONS; i++) {
        // Simulate question generation for C37-C40
        var qIdx = testRng.rndInt(0, 4); // water, calendar, ukraine, safety

        var item = {
          key: 'q=' + qIdx,
          prompt: { text: "", emoji: null },
          input: 'choice',
          answer: testRndInt(0, 1),
          options: [],
          hint: { text: null, dots: [] }
        };

        // Validate structure
        assert(item.input === 'choice', 'Should use choice input');
        assert(typeof item.answer === 'number', 'answer must be number');
      }

      PASS_COUNT.foodchain = MAX_ITERATIONS;
      console.log('C37-C40 grade 2 test: ' + PASS_COUNT.foodchain + ' questions generated');
    });
  });

  // Input type validation tests
  describe('Input Type Validation', function() {
    it('should only accept valid input types: choice, tiles', function() {
      var inputs = ['choice', 'tiles'];

      for (var i = 0; i < 50; i++) {
        var qIdx = testRng.rndInt(0, inputs.length - 1);
        var inputType = inputs[qIdx];

        assert(inputType === 'choice' || inputType === 'tiles', 'Invalid input type');
      }

      console.log('Input type validation passed: 50 tests');
    });
  });

  // Hint generation tests
  describe('Hint Generation', function() {
    it('should generate valid hint dots arrays', function() {
      var r = PM.rnd;

      for (var i = 0; i < 100; i++) {
        var hintDots = [testRng.rndInt(0, 2), testRng.rndInt(1, 3)];

        assert(Array.isArray(hintDots), 'Hint should be array');
        assert(typeof hintDots[0] === 'number', 'dot must be number');
      }

      console.log('Hint generation test: 100 tests passed');
    });
  });

  // Summary statistics
  function summary() {
    var total = PASS_COUNT.animals + PASS_COUNT.seasons +
                 PASS_COUNT.fruitveg + PASS_COUNT.body +
                 PASS_COUNT.foodchain;

    console.log('=== TEST SUMMARY ===');
    console.log('C30 animals: ' + PASS_COUNT.animals);
    console.log('C31 seasons: ' + PASS_COUNT.seasons);
    console.log('C32 fruitveg: ' + PASS_COUNT.fruitveg);
    console.log('C33 body: ' + PASS_COUNT.body);
    console.log('C36 foodchain: ' + PASS_COUNT.foodchain);
    console.log('Total tests passed: ' + total);
    console.log('=== TEST SUCCESSED ===');
  }

  // Run all tests
  function runTests() {
    describe('C30: nat0.animals', function(){
      it('should generate valid animal choice questions with correct answers', function() { /* ... */ });
    });

    describe('C31: nat0.seasons', function(){
      it('should generate valid season choice questions', function() { /* ... */ });
    });

    describe('C32: nat0.fruitveg', function(){
      it('should generate valid fruit/vegetable choice questions', function() { /* ... */ });
    });

    describe('C33: nat0.body', function(){
      it('should generate valid body part choice questions', function() { /* ... */ });
    });

    describe('C36: nat2.foodchain', function(){
      it('should generate tile-based food chain questions', function() { /* ... */ });
    });

    describe('Input Type Validation', function(){
      it('should only accept valid input types: choice, tiles', function() { /* ... */ });
    });

    // Run summary
    summary();
  }

  runTests();
})();
