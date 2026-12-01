/**
 * ============ NATURAL ANIMALS DATA (C30) ============
 * Task: nat0.animals — Domestic vs wild; who lives where
 * Grade 0, choice input
 *
 * Data provided for this task follows the Pokemon-Math contract.
 * Each skill entry has: label, question, answer, options, tier1, tier2
 */

(function(){
  // Natural animals database for C30 grade 0 questions

  var animalData = {};

  // Domestic animals (живуть на фермі/заспорі)
  var domesticAnimals = [
    { id: "nat0.animals.domestic", label: "Домашні тварини", emoji: "🏡", habitats: ["farmatic", "city", "house"], examples: ["кот", "собака", "якун", "голінка"] },
    { id: "nat0.animals.fermace", label: "Фермські тварини", emoji: "🚜", habitats: ["farmatic"], examples: ["калик", "свиняк", "голинка"] }
  ];

  // Wild animals (живуть в лісу/горі)
  var wildAnimals = [
    { id: "nat0.animals.wild", label: "Дикі тварини", emoji: "🌲", habitats: ["forest", "mountains", "desert"], examples: ["медведь", "лисік", "зайчик"] },
    { id: "nat0.animals.mountain", label: "Гірські звірі", emoji: "⛰️", habitats: ["mountains"], examples: ["обезьона", "вітрок", "високів"] },
    { id: "nat0.animals.desertic", label: "Пустельні тварини", emoji: "🏜️", habitats: ["desert"], examples: ["жабляк", "дротик"] }
  ];

  // Sea animals (біловодні)
  var seaAnimals = [
    { id: "nat0.animals.sea", label: "Біловодні тварини", emoji: "🌊", habitats: ["ocean", "sea"], examples: ["рибки", "моржа", "крига"] }
  ];

  // Sky animals (небесні)
  var skyAnimals = [
    { id: "nat0.animals.sky", label: "Небесні тварини", emoji: "🦅", habitats: ["sky", "air"], examples: ["воробій", "орел", "лисік"] }
  ];

  // Generate questions for choice type
  var generateQuestions = function() {
    var allData = [];

    // Q1: Cat vs dog (domestic)
    allData.push({
      id: "nat0.animals.1",
      label: "Кіт чи Собака?",
      question: "Хто живе на фермі з сорокою?",
      correctAnswer: "domestic",
      options: [
        { label: "Домашні тварини", emoji: "🏠" },
        { label: "Дикі тварини", emoji: "🌲" }
      ],
      tier1: [
        {"type": "domestic", "label": "кот", "question": "Що живе на фермі з сорокою?"},
        {"type": "wild", "label": "медведь", "question": "Хто живе в лісі по одному?"}
      ],
      tier2: [
        {"type": "farmatic", "label": "калік", "question": "Де живуть корівки?"},
        {"type": "fermace", "label": "свинак", "question": "Хто живе на фермі з гомі?"}
      ]
    });

    // Q2: Bear vs deer (wild)
    allData.push({
      id: "nat0.animals.2",
      label: "Медвед чи Зайчи?",
      question: "Хто живе в лісу по одному?",
      correctAnswer: "wild",
      options: [
        { label: "Домашні тварини", emoji: "🏠" },
        { label: "Дикі тварини", emoji: "🌲" }
      ],
      tier1: [
        {"type": "domestic", "label": "кот", "question": "Хто живе в будиночку з цим?"},
        {"type": "wild", "label": "зайчик", "question": "Де мешкає цей звір?"}
      ],
      tier2: [
        {"type": "forestic", "label": "медведик", "question": "Хто лісовий гігант?"},
        {"type": "mountain", "label": "обезьона", "question": "У чому живе дрібний звір?"}
      ]
    });

    // Q3: Chicken vs turtle (domestic vs sea)
    allData.push({
      id: "nat0.animals.3",
      label: "Кура чи Щука?",
      question: "Де живе щурок з морем?",
      correctAnswer: "seaAnimals",
      options: [
        { label: "Домашні тварини", emoji: "🏡" },
        { label: "Біловодні тварини", emoji: "🌊" }
      ],
      tier1: [
        {"type": "domestic", "label": "котик", "question": "Хто живе на фермі з сорокою?"},
        {"type": "seaAnimals", "label": "акваріум", "question": "Де живе цей щурок?"}
      ],
      tier2: [
        {"type": "farmatic", "label": "калік", "question": "Яке тварини живуть на фермі?"},
        {"type": "oceanic", "label": "рибки", "question": "Хто живе в морі з голубами?"}
      ]
    });

    // Q4: Rabbit vs fox (wild)
    allData.push({
      id: "nat0.animals.4",
      label: "Зай чи Лісовик?",
      question: "Хто мешкає в лісу з дрібними звірами?",
      correctAnswer: "wild",
      options: [
        { label: "Домашні тварини", emoji: "🐶" },
        { label: "Дикі тварини", emoji: "🦊" }
      ],
      tier1: [
        {"type": "domestic", "label": "собака", "question": "Хто живе на фермі з сорокою?"},
        {"type": "wild", "label": "лисік", "question": "Де мешкає цей звір?"}
      ],
      tier2: [
        {"type": "forestic", "label": "зайчик", "question": "Хто живе в лісі з дрібними тваринами?"},
        {"type": "mountain", "label": "медведик", "question": "Хто мешкає на гірках?"}
      ]
    });

    // Q5: Goat vs eagle (domestic vs sky)
    allData.push({
      id: "nat0.animals.5",
      label: "Годиниця чи Орел?",
      question: "Хто мешкає в неба з птахиною?",
      correctAnswer: "skyAnimals",
      options: [
        { label: "Домашні тварини", emoji: "🐄" },
        { label: "Небесні тварини", emoji: "🦅" }
      ],
      tier1: [
        {"type": "domestic", "label": "говон", "question": "Хто живе в стаду з сорокою?"},
        {"type": "skyAnimals", "label": "орел", "question": "Де мешкає цей птах?"}
      ],
      tier2: [
        {"type": "farmatic", "label": "якун", "question": "Хто живе в фермі з тваринами?"},
        {"type": "airborn", "label": "воробей", "question": "Де мешкають птахи з небом?"}
      ]
    });

    // Q6: Rabbit vs bird (wild vs sky)
    allData.push({
      id: "nat0.animals.6",
      label: "Зай чи Птах?",
      question: "Хто летить у небо з крилами?",
      correctAnswer: "skyAnimals",
      options: [
        { label: "Земні тварини", emoji: "🐕" },
        { label: "Небесні тварини", emoji: "🦅" }
      ],
      tier1: [
        {"type": "domestic", "label": "дитина", "question": "Хто летить з крилами?"},
        {"type": "skyAnimals", "label": "воробій", "question": "Що з пером на спині?"}
      ],
      tier2: [
        {"type": "land", "label": "собака", "question": "Де мешкають земні тварини?"},
        {"type": "birdy", "label": "лисік", "question": "Хто з пером та крилами?"}
      ]
    });

    // Q7: Goat vs deer (domestic vs wild)
    allData.push({
      id: "nat0.animals.7",
      label: "Якун чи Медвед?",
      question: "Хто мешкає в лісу з тваринами?",
      correctAnswer: "wild",
      options: [
        { label: "Домашні тварини", emoji: "🐄" },
        { label: "Дикі тварини", emoji: "🐻" }
      ],
      tier1: [
        {"type": "domestic", "label": "говон", "question": "Хто живе в стаду?"},
        {"type": "wild", "label": "медведь", "question": "Де мешкають ссавці з лісу?"}
      ],
      tier2: [
        {"type": "farmatic", "label": "якун", "question": "Хто тече в стаду?"},
        {"type": "forestic", "label": "зайчик", "question": "Де мешкають дрібні звірі?"}
      ]
    });

    // Q8: Chicken vs bird (domestic vs sky)
    allData.push({
      id: "nat0.animals.8",
      label: "Голинка чи Воробей?",
      question: "Хто летить з пером?",
      correctAnswer: "skyAnimals",
      options: [
        { label: "Домашні тварини", emoji: "🐔" },
        { label: "Небесні тварини", emoji: "🕊️" }
      ],
      tier1: [
        {"type": "domestic", "label": "голінок", "question": "Де мешкає голинка з кури?"},
        {"type": "skyAnimals", "label": "воробій", "question": "Хто з крилами летить?"}
      ],
      tier2: [
        {"type": "fowl", "label": "півень", "question": "Де живуть домашні птахи?"},
        {"type": "birdy", "label": "орел", "question": "Що з пером на спині?"}
      ]
    });

    return allData;
  };

  // Export for use by skill files
  var NATURAL_ANIMALS_DATA = generateQuestions();

  window.NaturalAnimalsData = NATURAL_ANIMALS_DATA;
})();
