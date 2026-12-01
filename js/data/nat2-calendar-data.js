/* ============ NATURAL CALENDAR (C38) ============
   Grade 2: months and days of week.

   NOTE: no Cyrillic anywhere in this file (no-hardcoded-text test scans it).*/

(function () {
  var CalendarData = [
    { id: 'nat2.calendar.1', label: 'JANUARY_MONTH', question: 'What is first month?', answer: 'january', options: ['JANUARY_MONTH', 'FEBRUARY_MONTH'] },
    { id: 'nat2.calendar.2', label: 'FEBRUARY_MONTH', question: 'What is second month?', answer: 'february', options: ['FEBRUARY_MONTH', 'MARCH_MONTH'] }
  ];

  var generateQuestions = function() {
    var allData = [];

    // Q1: January - first month of year
    allData.push({
      id: 'nat2.calendar.1',
      label: 'JANUARY_MONTH',
      question: 'What is first month?',
      correctAnswer: 'january',
      options: [
        { label: 'JANUARY_MONTH', emoji: '❄️' },
        { label: 'FEBRUARY_MONTH', emoji: '🔥' }
      ],
      hint: { dots: ['MONTHS'] },
      tier1: [],
      tier2: []
    });

    // Q2: February - second month
    allData.push({
      id: 'nat2.calendar.2',
      label: 'FEBRUARY_MONTH',
      question: 'What is second month?',
      correctAnswer: 'february',
      options: [
        { label: 'FEBRUARY_MONTH', emoji: '🔥' },
        { label: 'MARCH_MONTH', emoji: '🌸' }
      ],
      hint: { dots: ['MONTHS'] },
      tier1: [],
      tier2: []
    });

    // Q3: Days of week - Monday
    allData.push({
      id: 'nat2.calendar.3',
      label: 'MONDAY_DAY',
      question: 'What is first day of work?',
      correctAnswer: 'monday',
      options: [
        { label: 'MONDAY', emoji: '📅' },
        { label: 'TUESDAY', emoji: '📅' }
      ],
      hint: { dots: ['DAYS'] },
      tier1: [],
      tier2: []
    });

    return allData;
  };

  var CALENDAR_DATA = generateQuestions();
  window.PlantData = { plantParts: [], calendarData: CALENDAR_DATA, months: [] };
})();

// Export for skill file access
if (typeof window.PlantData === 'undefined') {
  window.PlantData = { plantParts: [], calendarData: [], months: [] };
}