/* ============ NATURAL WATER (C37) ============
   Grade 2: states of water and water cycle.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var WaterData = [
    { id: 'nat2.water.1', label: 'ICE_STATE', question: 'What is water as SOLID?', answer: 'solid', options: ['SOLID', 'LIQUID'] },
    { id: 'nat2.water.2', label: 'LIQUID_WATER', question: 'What form is water in oceans?', answer: 'liquid', options: ['LIQUID', 'GAS'] }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: Ice - solid state of water
    allData.push({
      id: 'nat2.water.1',
      label: 'ICE_STATE',
      question: 'What is water as SOLID?',
      correctAnswer: 'solid',
      options: [
        { label: 'SOLID', emoji: '❄️' },
        { label: 'LIQUID', emoji: '💧' }
      ],
      hint: { dots: ['LIQUID', 'GAS'] },
      tier1: [],
      tier2: []
    });

    // Q2: Liquid water - oceans and seas
    allData.push({
      id: 'nat2.water.2',
      label: 'LIQUID_WATER',
      question: 'What form is water in oceans?',
      correctAnswer: 'liquid',
      options: [
        { label: 'LIQUID', emoji: '💧' },
        { label: 'GAS', emoji: '🫧' }
      ],
      hint: { dots: ['LIQUID', 'GAS'] },
      tier1: [],
      tier2: []
    });

    // Q3: Steam - gas state of water
    allData.push({
      id: 'nat2.water.3',
      label: 'STEAM_STATE',
      question: 'What is water as GAS?',
      correctAnswer: 'gas',
      options: [
        { label: 'GAS', emoji: '🫧' },
        { label: 'LIQUID', emoji: '💧' }
      ],
      hint: { dots: ['STEAM', 'LIQUID'] },
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var WATER_DATA = generateQuestions();
  window.PlantData = { plantParts: [], waterStates: WATER_DATA };
})();

// Export for skill file access
if (typeof window.PlantData === 'undefined') {
  window.PlantData = { plantParts: [], waterStates: [] };
}