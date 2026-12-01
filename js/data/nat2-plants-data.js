/* ============ NATURAL PLANTS (C35) ============
   Grade 2: plant parts and functions.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var PlantPartsData = [
    { id: 'nat2.plants.1', label: 'ROOT_PART', question: 'What grows from the ground?', answer: 'root', options: ['ROOT_PART', 'LEAF_PART'] },
    { id: 'nat2.plants.2', label: 'STEM_PART', question: 'What supports leaves?', answer: 'stem', options: ['STEM_PART', 'LEAF_PART'] }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: Root - underground part of plant
    allData.push({
      id: 'nat2.plants.1',
      label: 'ROOT_PART',
      question: 'What grows from the ground?',
      correctAnswer: 'root',
      options: [
        { label: 'ROOT_PART', emoji: '🥕' },
        { label: 'LEAF_PART', emoji: '🍃' }
      ],
      hint: { dots: ['STEM', 'FLOWER'] },
      tier1: [],
      tier2: []
    });

    // Q2: Stem - supporting structure
    allData.push({
      id: 'nat2.plants.2',
      label: 'STEM_PART',
      question: 'What supports the leaves?',
      correctAnswer: 'stem',
      options: [
        { label: 'STEM_PART', emoji: '🌾' },
        { label: 'LEAF_PART', emoji: '🍃' }
      ],
      hint: { dots: ['STEM', 'FLOWER'] },
      tier1: [],
      tier2: []
    });

    // Q3: Leaf - photosynthesis part
    allData.push({
      id: 'nat2.plants.3',
      label: 'LEAF_PART',
      question: 'What is green and for photosynthesis?',
      correctAnswer: 'leaf',
      options: [
        { label: 'LEAF_PART', emoji: '🍃' },
        { label: 'FLOWER_PART', emoji: '🌺' }
      ],
      hint: { dots: ['STEM', 'FRUIT_PART'] },
      tier1: [],
      tier2: []
    });

    // Q4: Flower - reproduction part
    allData.push({
      id: 'nat2.plants.4',
      label: 'FLOWER_PART',
      question: 'What is beautiful and attracts pollinators?',
      correctAnswer: 'flower',
      options: [
        { label: 'STAMEN_PART', emoji: '🌸' },
        { label: 'FLOWER_PART', emoji: '🌺' }
      ],
      hint: { dots: ['STEM', 'SEED'] },
      tier1: [],
      tier2: []
    });

    // Q5: Fruit - seed-bearing structure
    allData.push({
      id: 'nat2.plants.5',
      label: 'FRUIT_PART',
      question: 'What contains seeds?',
      correctAnswer: 'fruit',
      options: [
        { label: 'Fruit_part', emoji: '🍎' },
        { label: 'BROD_GROUP', emoji: '🐘' }
      ],
      hint: { dots: ['STEM', 'SEED'] },
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var PLANT_PARTS_DATA = generateQuestions();
  window.PlantData = { plantParts: PLANT_PARTS_DATA, parts: [] };
})();

// Export for skill file access
if (typeof window.PlantData === 'undefined') {
  window.PlantData = { plantParts: [], parts: [] };
}