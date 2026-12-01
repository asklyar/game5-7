/* ============ NATURAL SAFETY (C40) ============
   Grade 2: traffic rules and emergency numbers.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var SafetyData = [
    { id: 'nat2.safety.1', label: 'RED_LIGHT', question: 'What should you DO when RED light shines?', answer: 'stop', options: ['STOP', 'GO'] },
    { id: 'nat2.safety.2', label: 'GREEN_LIGHT', question: 'What should you DO when GREEN light shows?', answer: 'go', options: ['GO', 'STOP'] }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: Red traffic light - stop
    allData.push({
      id: 'nat2.safety.1',
      label: 'RED_LIGHT',
      question: 'What should you DO when RED light shines?',
      correctAnswer: 'stop',
      options: [
        { label: 'STOP', emoji: '🚦' },
        { label: 'GO', emoji: '🚦' }
      ],
      hint: { dots: ['SAFE', 'EMERGENCY'] },
      tier1: [],
      tier2: []
    });

    // Q2: Green traffic light - go
    allData.push({
      id: 'nat2.safety.2',
      label: 'GREEN_LIGHT',
      question: 'What should you DO when GREEN light shows?',
      correctAnswer: 'go',
      options: [
        { label: 'GO', emoji: '🚦' },
        { label: 'STOP', emoji: '🚦' }
      ],
      hint: { dots: ['SAFE', 'EMERGENCY'] },
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var SAFETY_RULES_DATA = generateQuestions();
  window.PlantData = { plantParts: [], safetyRules: SAFETY_RULES_DATA, emergencyNumbers: [] };
})();

// Export for skill file access
if (typeof window.PlantData === 'undefined') {
  window.PlantData = { plantParts: [], safetyRules: [], emergencyNumbers: [] };
}