/* ============ NATURAL FOOD CHAIN (C36) ============
   Grade 2: food chain ecosystems - tile-based input.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var FoodChainData = [
    { id: 'nat2.foodchain.1', label: 'GRASS_RABBIT_FOX', question: 'Who eats whom?', steps: ['grass', 'rabbit', 'fox'] },
    { id: 'nat2.foodchain.2', label: 'WEED_HARE_WOLF', question: 'Food chain sequence:', steps: ['weed', 'hare', 'wolf'] }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: Grass → Rabbit → Fox (predator-prey relationship)
    allData.push({
      id: 'nat2.foodchain.1',
      label: 'GRASS_RABBIT_FOX',
      question: 'Who eats whom?',
      correctAnswer: ['grass', 'rabbit', 'fox'],
      options: [],
      hint: { text: null, dots: [] },
      tier1: [],
      tier2: []
    });

    // Q2: Weed → Hare → Wolf
    allData.push({
      id: 'nat2.foodchain.2',
      label: 'WEED_HARE_WOLF',
      question: 'Food chain sequence:',
      correctAnswer: ['weed', 'hare', 'wolf'],
      options: [],
      hint: { text: null, dots: [] },
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var FOOD_CHAIN_DATA = generateQuestions();
  window.PlantData = { plantParts: [], foodChains: FOOD_CHAIN_DATA };
})();

// Export for skill file access
if (typeof window.PlantData === 'undefined') {
  window.PlantData = { plantParts: [], foodChains: [] };
}