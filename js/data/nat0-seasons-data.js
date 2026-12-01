/**
 * ============ NATURAL SEASONS DATA (C31) ============
 * Task: nat0.seasons — Season recognition questions
 * Grade 0, choice input type
 */

(function(){
  var seasons = [
    { id: 'winter', label: 'WINTER', emoji: '❄️' },
    { id: 'spring', label: 'SPRING', emoji: '🌸' },
    { id: 'summer', label: 'SUMMER', emoji: '🌞' },
    { id: 'autumn', label: 'AUTUMN', emoji: '🍂' },
    { id: 'morning', label: 'DAWN', emoji: '🌅' },
    { id: 'afternoon', label: 'DAYTIME', emoji: '🌞' },
    { id: 'evening', label: 'DUSK', emoji: '🌆' },
    { id: 'night', label: 'NIGHT', emoji: '🌙' },
    { id: 'partly-cloudy', label: 'PARTLY_CLOUDY', emoji: '☁️' }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: Winter snow - identifying winter season by snow
    allData.push({
      id: "nat0.seasons.1",
      label: 'WINTER',
      question: 'Where does the snow fall?',
      correctAnswer: 'winter',
      options: [
        { label: 'WINTER', emoji: '❄️' },
        { label: 'SUMMER', emoji: '🌞' }
      ],
      tier1: [],
      tier2: []
    });

    // Q2: Winter - snow/ice
    allData.push({
      id: "nat0.seasons.2",
      label: 'WINTER',
      question: 'Where does the ice form?',
      correctAnswer: 'winter',
      options: [
        { label: 'SUMMER', emoji: '🌞' },
        { label: 'WINTER', emoji: '❄️' }
      ],
      tier1: [],
      tier2: []
    });

    // Q3: Winter - snowball games
    allData.push({
      id: "nat0.seasons.3",
      label: 'WINTER',
      question: 'What do we play in winter?',
      correctAnswer: 'winter',
      options: [
        { label: 'SUMMER', emoji: '🏊' },
        { label: 'WINTER', emoji: '❄️' }
      ],
      tier1: [],
      tier2: []
    });

    // Q4: Winter - activities in snow
    allData.push({
      id: "nat0.seasons.4",
      label: 'WINTER',
      question: 'Where do we make snowballs?',
      correctAnswer: 'winter',
      options: [
        { label: 'SUMMER', emoji: '🏊' },
        { label: 'WINTER', emoji: '❄️' }
      ],
      tier1: [],
      tier2: []
    });

    // Q5: Spring - new life
    allData.push({
      id: "nat0.seasons.5",
      label: 'SPRING',
      question: 'Where do flowers bloom?',
      correctAnswer: 'spring',
      options: [
        { label: 'WINTER', emoji: '❄️' },
        { label: 'SPRING', emoji: '🌸' }
      ],
      tier1: [],
      tier2: []
    });

    // Q6: Spring - new activities
    allData.push({
      id: "nat0.seasons.6",
      label: 'SPRING',
      question: 'What do we do in spring?',
      correctAnswer: 'spring',
      options: [
        { label: 'SUMMER', emoji: '🏊' },
        { label: 'SPRING', emoji: '🌸' }
      ],
      tier1: [],
      tier2: []
    });

    // Q7: Summer - sunny weather
    allData.push({
      id: "nat0.seasons.7",
      label: 'SUMMER',
      question: 'Where is the sun brightest?',
      correctAnswer: 'summer',
      options: [
        { label: 'WINTER', emoji: '❄️' },
        { label: 'SUMMER', emoji: '🌞' }
      ],
      tier1: [],
      tier2: []
    });

    // Q8: Partly cloudy - mixed weather
    allData.push({
      id: "nat0.seasons.8",
      label: 'PARTLY_CLOUDY',
      question: 'Where is the sun between clouds?',
      correctAnswer: 'partly-cloudy',
      options: [
        { label: 'ALL_CLOUDY', emoji: '☁️' },
        { label: 'PARTLY_CLOUDY', emoji: '☁️' }
      ],
      tier1: [],
      tier2: []
    });

    // Q9: Night - stars and moon
    allData.push({
      id: "nat0.seasons.9",
      label: 'NIGHT',
      question: 'Where do stars appear?',
      correctAnswer: 'night',
      options: [
        { label: 'DAYTIME', emoji: '🌞' },
        { label: 'NIGHT', emoji: '🌙' }
      ],
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var SEASONS_DATA = generateQuestions();
  window.SeasonData = SEASONS_DATA;
})();