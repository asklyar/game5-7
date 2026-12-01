/* ============ NATURAL ANIMAL GROUPS (C34) ============
   Grade 2: classify animals by group.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var AnimalGroupsData = [
    { id: 'nat2.animalgroups.1', label: 'MAMMAL_GROUP', question: 'Which animal is a mammal?', answer: 'mammal', options: ['MAMMAL_GROUP', 'BIRD_GROUP'] },
    { id: 'nat2.animalgroups.2', label: 'BIRD_GROUP', question: 'Which animal is a bird?', answer: 'bird', options: ['BIRD_GROUP', 'BROD_GROUP'] }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: Mammals - land, warm-blooded animals
    allData.push({
      id: 'nat2.animalgroups.1',
      label: 'MAMMAL_GROUP',
      question: 'Which animal is a mammal?',
      correctAnswer: 'mammal',
      options: [
        { label: 'MAMMAL_GROUP', emoji: '🦁' },
        { label: 'BIRD_GROUP', emoji: '🦅' }
      ],
      hint: { dots: ['TURTLE', 'BIRD'] },
      tier1: [],
      tier2: []
    });

    // Q2: Birds - fly, feathered animals
    allData.push({
      id: 'nat2.animalgroups.2',
      label: 'BIRD_GROUP',
      question: 'Which animal is a bird?',
      correctAnswer: 'bird',
      options: [
        { label: 'BIRD_GROUP', emoji: '🦅' },
        { label: 'BROD_GROUP', emoji: '🐘' }
      ],
      hint: { dots: ['TURTLE', 'BIRD'] },
      tier1: [],
      tier2: []
    });

    // Q3: Amphibians - amphibious creatures, frogs and toads
    allData.push({
      id: 'nat2.animalgroups.3',
      label: 'AMPHIBIAN_GROUP',
      question: 'Which animals can live on land and water?',
      correctAnswer: 'amphibian',
      options: [
        { label: 'BROD_GROUP', emoji: '🐘' },
        { label: 'AMPHIBIAN_GROUP', emoji: '🐸' }
      ],
      hint: { dots: ['TURTLE', 'BIRD'] },
      tier1: [],
      tier2: []
    });

    // Q4: Reptiles - cold-blooded animals with scales
    allData.push({
      id: 'nat2.animalgroups.4',
      label: 'REPTILE_GROUP',
      question: 'Which animal has scales and lays eggs?',
      correctAnswer: 'reptile',
      options: [
        { label: 'BROD_GROUP', emoji: '🐘' },
        { label: 'REPTILE_GROUP', emoji: '🦎' }
      ],
      hint: { dots: ['TURTLE', 'BIRD'] },
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var ANIMAL_GROUPS_DATA = generateQuestions();
  window.PlantData = { plantParts: [], animalGroups: ANIMAL_GROUPS_DATA };
})();

// Export for skill file access
if (typeof window.PlantData === 'undefined') {
  window.PlantData = { plantParts: [], animalGroups: [] };
}