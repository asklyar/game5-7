/* ============ NATURAL BODY (C33) ============
   Grade 0: body parts and senses.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var BodyPartsData = [
    { id: 'nat0.body.1', label: 'EYE_SEE', question: 'What do we use to SEE?', answer: 'eye', options: ['EYE_SEE', 'EAR_LISTEN'] },
    { id: 'nat0.body.2', label: 'EAR_HEAR', question: 'What do we use to HEAR?', answer: 'ear', options: ['EAR_LISTEN', 'EYE_SEE'] },
    { id: 'nat0.body.3', label: 'NOSE_SMELL', question: 'What do we use to SMELL?', answer: 'nose', options: ['NOSE_SMELL', 'MOUTH_TASTE'] },
    { id: 'nat0.body.4', label: 'MOUTH_TASTE', question: 'What do we use to TASTE?', answer: 'mouth', options: ['MOUTH_TASTE', 'HAND_TOUCH'] },
    { id: 'nat0.body.5', label: 'HAND_TOUCH', question: 'What do we use to TOUCH?', answer: 'hand', options: ['HAND_TOUCH', 'FOOT_WALK'] }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: Eyes - seeing
    allData.push({
      id: 'nat0.body.1',
      label: 'EYE_SEE',
      question: 'What do we use to SEE?',
      correctAnswer: 'eye',
      options: [
        { label: 'EYE_SEE', emoji: '👀' },
        { label: 'EAR_LISTEN', emoji: '👂' }
      ],
      hint: { dots: ['EYE', 'EAR'] },
      tier1: [],
      tier2: []
    });

    // Q2: Ears - hearing
    allData.push({
      id: 'nat0.body.2',
      label: 'EAR_HEAR',
      question: 'What do we use to HEAR?',
      correctAnswer: 'ear',
      options: [
        { label: 'EAR_LISTEN', emoji: '👂' },
        { label: 'EYE_SEE', emoji: '👀' }
      ],
      hint: { dots: ['EYE', 'EAR'] },
      tier1: [],
      tier2: []
    });

    // Q3: Nose - smelling
    allData.push({
      id: 'nat0.body.3',
      label: 'NOSE_SMELL',
      question: 'What do we use to SMELL?',
      correctAnswer: 'nose',
      options: [
        { label: 'NOSE_SMELL', emoji: '👃' },
        { label: 'MOUTH_TASTE', emoji: '👄' }
      ],
      hint: { dots: ['NOSE', 'MOUTH'] },
      tier1: [],
      tier2: []
    });

    // Q4: Mouth - tasting
    allData.push({
      id: 'nat0.body.4',
      label: 'MOUTH_TASTE',
      question: 'What do we use to TASTE?',
      correctAnswer: 'mouth',
      options: [
        { label: 'MOUTH_TASTE', emoji: '👄' },
        { label: 'HAND_TOUCH', emoji: '✋' }
      ],
      hint: { dots: ['MOUTH', 'HAND'] },
      tier1: [],
      tier2: []
    });

    // Q5: Hand - touching
    allData.push({
      id: 'nat0.body.5',
      label: 'HAND_TOUCH',
      question: 'What do we use to TOUCH?',
      correctAnswer: 'hand',
      options: [
        { label: 'HAND_TOUCH', emoji: '✋' },
        { label: 'FOOT_WALK', emoji: '🦶' }
      ],
      hint: { dots: ['HAND', 'FOOT'] },
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var BODY_PARTS_DATA = generateQuestions();
  window.PlantData = { plantParts: BODY_PARTS_DATA, parts: [] };
})();

// Export for skill file access
if (typeof window.PlantData === 'undefined') {
  window.PlantData = { plantParts: [], parts: [] };
}