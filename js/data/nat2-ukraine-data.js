/* ============ NATURAL UKRAINE FACTS (C39) ============
   Grade 2: verified educational facts about Ukraine.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var UkraineFactsData = [
    { id: 'nat2.ukraine.1', label: 'KYIV_CAPITAL', question: 'What is capital of country?', answer: 'kyiv', options: ['KYIV_CAPITAL', 'DNIPRO_CITY'] },
    { id: 'nat2.ukraine.2', label: 'DNIPRO_CITY', question: 'Where is Dnipro river located?', answer: 'ukraine', options: ['UKRAINE', 'RUSSIA'] }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: Kyiv - capital of Ukraine
    allData.push({
      id: 'nat2.ukraine.1',
      label: 'KYIV_CAPITAL',
      question: 'What is capital of country?',
      correctAnswer: 'kyiv',
      options: [
        { label: 'KYIV_CAPITAL', emoji: '🏛️' },
        { label: 'DNIPRO_CITY', emoji: '💧' }
      ],
      hint: { dots: ['COUNTRY'] },
      tier1: [],
      tier2: []
    });

    // Q2: Dnipro - river located in Ukraine
    allData.push({
      id: 'nat2.ukraine.2',
      label: 'DNIPRO_CITY',
      question: 'Where is Dnipro river located?',
      correctAnswer: 'ukraine',
      options: [
        { label: 'UKRAINE', emoji: '🏔️' },
        { label: 'RUSSIA', emoji: '⛰️' }
      ],
      hint: { dots: ['COUNTRY'] },
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var UKRAINE_FACTS_DATA = generateQuestions();
  window.PlantData = { plantParts: [], ukraineFacts: UKRAINE_FACTS_DATA, countries: [] };
})();

// Export for skill file access
if (typeof window.PlantData === 'undefined') {
  window.PlantData = { plantParts: [], ukraineFacts: [], countries: [] };
}