/* ============ NATURAL FRUIT/VEG (C32) ============
   Grade 0: fruit or vegetable; color of fruit.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var FruitsVegData = [
    { id: 'nat0.fruitveg.1', label: 'REDDY_ORANGE', question: 'What is RED?', answer: 'red', options: ['RED', 'YELLOW'] },
    { id: 'nat0.fruitveg.2', label: 'GREENAPPLE', question: 'What is GREEN?', answer: 'green', options: ['GREEN', 'RED'] },
    { id: 'nat0.fruitveg.3', label: 'ORANGEAPPLE', question: 'What is ORANGE?', answer: 'orange', options: ['ORANGE', 'YELLOW'] }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: Red vs green (fruit color recognition)
    allData.push({
      id: 'nat0.fruitveg.1',
      label: 'REDDY_ORANGE',
      question: 'What is RED?',
      correctAnswer: 'red',
      options: [
        { label: 'RED', emoji: '🔴' },
        { label: 'YELLOW', emoji: '🟡' }
      ],
      hint: { dots: ['RED_GREEN'] },
      tier1: [],
      tier2: []
    });

    // Q2: Green (fruit color recognition)
    allData.push({
      id: 'nat0.fruitveg.2',
      label: 'GREENAPPLE',
      question: 'What is GREEN?',
      correctAnswer: 'green',
      options: [
        { label: 'GREEN', emoji: '🟢' },
        { label: 'RED', emoji: '🔴' }
      ],
      hint: { dots: ['RED_GREEN'] },
      tier1: [],
      tier2: []
    });

    // Q3: Orange (fruit color recognition)
    allData.push({
      id: 'nat0.fruitveg.3',
      label: 'ORANGEAPPLE',
      question: 'What is ORANGE?',
      correctAnswer: 'orange',
      options: [
        { label: 'ORANGE', emoji: '🟠' },
        { label: 'YELLOW', emoji: '🟡' }
      ],
      hint: { dots: ['RED_GREEN'] },
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var FRUITS_VEG_DATA = generateQuestions();
  window.FruitVegData = { fruitVeg: FRUITS_VEG_DATA, seasons: [] };
})();

// Export for skill file access
if (typeof window.FruitVegData === 'undefined') {
  window.FruitVegData = { fruitVeg: [], seasons: [] };
}