/**
 * ============ NATURAL ANIMALS DATA (C30) ============
 * Task: nat0.animals — Domestic vs wild; who lives where
 * Grade 0, choice input type
 */

(function(){
  var animalData = {};

  var domesticAnimals = [
    { id: "nat0.animals.domestic", label: 'DOMESTIC', emoji: '🏡', habitats: ['farmatic', 'city', 'house'] },
    { id: "nat0.animals.fermace", label: 'FARM_ANIMALS', emoji: '🚜', habitats: ['farmatic'] }
  ];

  var wildAnimals = [
    { id: 'nat0.animals.wild', label: 'WILD', emoji: '🌲', habitats: ['forest', 'mountains', 'desert'] },
    { id: "nat0.animals.mountain", label: "MOUNTAIN_CREATURES", emoji: '⛰️', habitats: ['mountains'] },
    { id: "nat0.animals.desertic", label: 'DESERT_ANIMALS', emoji: '🏜️', habitats: ['desert'] }
  ];

  var seaAnimals = [
    { id: "nat0.animals.sea", label: 'SEA_CREATURES', emoji: '🌊', habitats: ['ocean', 'sea'] }
  ];

  var skyAnimals = [
    { id: 'nat0.animals.sky', label: 'SKY_CREATURES', emoji: '🦅', habitats: ['sky', 'air'] }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: Domestic animals - farm
    allData.push({
      id: "nat0.animals.1",
      label: 'DOMESTIC',
      question: 'Who lives on the farm?',
      correctAnswer: 'domestic',
      options: [
        { label: 'DOMESTIC', emoji: '🏠' },
        { label: 'WILD', emoji: '🌲' }
      ],
      tier1: [],
      tier2: []
    });

    // Q2: Wild animals - forest
    allData.push({
      id: "nat0.animals.2",
      label: 'WILD',
      question: 'Who lives in the forest?',
      correctAnswer: 'wild',
      options: [
        { label: 'DOMESTIC', emoji: '🏠' },
        { label: 'WILD', emoji: '🌲' }
      ],
      tier1: [],
      tier2: []
    });

    // Q3: Sea creatures
    allData.push({
      id: "nat0.animals.3",
      label: 'SEA_CREATURES',
      question: 'Where do sea creatures live?',
      correctAnswer: 'seaAnimals',
      options: [
        { label: 'DOMESTIC', emoji: '🏡' },
        { label: 'SEA_CREATURES', emoji: '🌊' }
      ],
      tier1: [],
      tier2: []
    });

    // Q4: Wild animals - forest
    allData.push({
      id: "nat0.animals.4",
      label: 'WILD',
      question: 'Who lives in the forest?',
      correctAnswer: 'wild',
      options: [
        { label: 'DOMESTIC', emoji: '🐶' },
        { label: 'WILD', emoji: '🦊' }
      ],
      tier1: [],
      tier2: []
    });

    // Q5: Sky creatures
    allData.push({
      id: "nat0.animals.5",
      label: 'SKY_CREATURES',
      question: 'Who lives in the sky?',
      correctAnswer: 'skyAnimals',
      options: [
        { label: 'DOMESTIC', emoji: '🐄' },
        { label: 'SKY_CREATURES', emoji: '🦅' }
      ],
      tier1: [],
      tier2: []
    });

    // Q6: Sky creatures - flight
    allData.push({
      id: "nat0.animals.6",
      label: 'SKY_CREATURES',
      question: 'Who flies with wings?',
      correctAnswer: 'skyAnimals',
      options: [
        { label: 'LAND_ANIMALS', emoji: '🐕' },
        { label: 'SKY_CREATURES', emoji: '🦅' }
      ],
      tier1: [],
      tier2: []
    });

    // Q7: Wild animals - forest
    allData.push({
      id: "nat0.animals.7",
      label: 'WILD',
      question: 'Who lives in the forest?',
      correctAnswer: 'wild',
      options: [
        { label: 'DOMESTIC', emoji: '🐄' },
        { label: 'WILD', emoji: '🐻' }
      ],
      tier1: [],
      tier2: []
    });

    // Q8: Sky creatures - flight
    allData.push({
      id: "nat0.animals.8",
      label: 'SKY_CREATURES',
      question: 'Who flies?',
      correctAnswer: 'skyAnimals',
      options: [
        { label: 'DOMESTIC', emoji: '🐔' },
        { label: 'SKY_CREATURES', emoji: '🕊️' }
      ],
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var NATURAL_ANIMALS_DATA = generateQuestions();
  window.NaturalAnimalsData = NATURAL_ANIMALS_DATA;
  window.DomesticAnimals = domesticAnimals;
  window.WildAnimals = wildAnimals;
  window.SeaAnimals = seaAnimals;
  window.SkyAnimals = skyAnimals;
})();