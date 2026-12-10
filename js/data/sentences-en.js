/* ============ DATA: English sentences, grade 2 (age 7) ============
   Shape: PM.data.sentences[skillId] = [ { id, en, uk, topic } ]
   en = English sentence shown as the prompt, uk = correct Ukrainian translation.
   The skill draws 3 distractor translations from OTHER sentences in the same
   topic (falling back to the whole bank), so the "can" topic below uses the
   same sentence forms as other topics but its own unique Ukrainian ids.
   Grade 2 (age 7): simple present, can, have got, imperative, basic questions.
   Vocabulary matches the school syllabus. Content status: DRAFT (Andrew checks
   the Ukrainian column before it is marked reviewed). */
window.PM = window.PM || {};
window.PM.data = window.PM.data || {};
PM.data = PM.data || {};
PM.data.sentences = PM.data.sentences || {};

PM.data.sentences["eng.sent.g2"] = [
  /* ---- food & drink (10) ---- */
  { id: "s2-food-01", en: "I like apples.", uk: "Мені подобаються яблука.", topic: "food" },
  { id: "s2-food-02", en: "I don't like onions.", uk: "Мені не подобаються цибулина.", topic: "food" },
  { id: "s2-food-03", en: "I eat porridge for breakfast.", uk: "Я їм кашу на сніданок.", topic: "food" },
  { id: "s2-food-04", en: "She drinks tea with milk.", uk: "Вона п'є чай з молоком.", topic: "food" },
  { id: "s2-food-05", en: "We have bread and cheese.", uk: "У нас є хліб і сир.", topic: "food" },
  { id: "s2-food-06", en: "Do you like milk?", uk: "Тобі подобається молоко?", topic: "food" },
  { id: "s2-food-07", en: "My mum makes a cake.", uk: "Моя мама готує торт.", topic: "food" },
  { id: "s2-food-08", en: "The soup is hot.", uk: "Суп гарячий.", topic: "food" },
  { id: "s2-food-09", en: "I want an egg, please.", uk: "Дайте, будь ласка, яйце.", topic: "food" },
  { id: "s2-food-10", en: "Bananas are sweet.", uk: "Банани солодкі.", topic: "food" },

  /* ---- seasons & weather (10) ---- */
  { id: "s2-season-01", en: "I like summer.", uk: "Мені подобається літо.", topic: "seasons" },
  { id: "s2-season-02", en: "Winter is cold.", uk: "Зима холодна.", topic: "seasons" },
  { id: "s2-season-03", en: "Spring is warm.", uk: "Весна тепла.", topic: "seasons" },
  { id: "s2-season-04", en: "It is sunny today.", uk: "Сьогодні сонячно.", topic: "seasons" },
  { id: "s2-season-05", en: "It is rainy in autumn.", uk: "Восени дощово.", topic: "seasons" },
  { id: "s2-season-06", en: "Snow is white.", uk: "Сніг білий.", topic: "seasons" },
  { id: "s2-season-07", en: "I don't like winter.", uk: "Мені не подобається зима.", topic: "seasons" },
  { id: "s2-season-08", en: "The sun is bright.", uk: "Сонце яскраве.", topic: "seasons" },
  { id: "s2-season-09", en: "We play in the rain.", uk: "Ми граємо під дощем.", topic: "seasons" },
  { id: "s2-season-10", en: "Autumn is golden.", uk: "Осінь золота.", topic: "seasons" },

  /* ---- time (10) ---- */
  { id: "s2-time-01", en: "I get up at seven.", uk: "Я встаю о сьомій.", topic: "time" },
  { id: "s2-time-02", en: "We go to school at eight.", uk: "Ми йдемо до школи о восьмій.", topic: "time" },
  { id: "s2-time-03", en: "I do my homework at four.", uk: "Я роблю домашнє завдання о четвертій.", topic: "time" },
  { id: "s2-time-04", en: "Lunch is at one.", uk: "Обід о першій.", topic: "time" },
  { id: "s2-time-05", en: "I go to bed at nine.", uk: "Я йду спати о дев'ятій.", topic: "time" },
  { id: "s2-time-06", en: "On Saturday I rest.", uk: "У суботу я відпочиваю.", topic: "time" },
  { id: "s2-time-07", en: "I have four lessons today.", uk: "Сьогодні в мене чотири уроки.", topic: "time" },
  { id: "s2-time-08", en: "What time is it?", uk: "Котра година?", topic: "time" },
  { id: "s2-time-09", en: "It is five o'clock.", uk: "П'ята година.", topic: "time" },
  { id: "s2-time-10", en: "I play after school.", uk: "Я граю після школи.", topic: "time" },

  /* ---- actions (verbs) (10) ---- */
  { id: "s2-action-01", en: "I can run fast.", uk: "Я можу швидко бігати.", topic: "actions" },
  { id: "s2-action-02", en: "She can swim.", uk: "Вона вміє плавати.", topic: "actions" },
  { id: "s2-action-03", en: "We sing and dance at the party.", uk: "Ми співаємо і танцюємо на святкуванні.", topic: "actions" },
  { id: "s2-action-04", en: "I can draw a nice picture.", uk: "Я вмію малювати гарний малюнок.", topic: "actions" },
  { id: "s2-action-05", en: "He reads a book.", uk: "Він читає книжку.", topic: "actions" },
  { id: "s2-action-06", en: "They play football.", uk: "Вони грають у футбол.", topic: "actions" },
  { id: "s2-action-07", en: "I can ride a bike.", uk: "Я вмію кататися на велосипеді.", topic: "actions" },
  { id: "s2-action-08", en: "She dances well.", uk: "Вона добре танцює.", topic: "actions" },
  { id: "s2-action-09", en: "We can help you.", uk: "Ми можемо тобі допомогти.", topic: "actions" },
  { id: "s2-action-10", en: "The bird flies.", uk: "Птах летить.", topic: "actions" },

  /* ---- animals (10) ---- */
  { id: "s2-animal-01", en: "The cat sleeps.", uk: "Кіт спить.", topic: "animals" },
  { id: "s2-animal-02", en: "The dog runs.", uk: "Собака біжить.", topic: "animals" },
  { id: "s2-animal-03", en: "A fox lives in the forest.", uk: "Лиса живе в лісі.", topic: "animals" },
  { id: "s2-animal-04", en: "The wolf is big.", uk: "Вовк великий.", topic: "animals" },
  { id: "s2-animal-05", en: "The whale is huge.", uk: "Кит величезний.", topic: "animals" },
  { id: "s2-animal-06", en: "I have a cat.", uk: "У мене є кіт.", topic: "animals" },
  { id: "s2-animal-07", en: "She has a dog.", uk: "У неї є собака.", topic: "animals" },
  { id: "s2-animal-08", en: "The tiger is orange.", uk: "Тигр помаранчевий.", topic: "animals" },
  { id: "s2-animal-09", en: "Do you have a fish?", uk: "У тебе є рибка?", topic: "animals" },
  { id: "s2-animal-10", en: "The bear sleeps in winter.", uk: "Ведмідь спить узимку.", topic: "animals" },

  /* ---- colours & things (10) ---- */
  { id: "s2-thing-01", en: "I have a red ball.", uk: "У мене є червоний м'яч.", topic: "things" },
  { id: "s2-thing-02", en: "The sky is blue.", uk: "Небо синє.", topic: "things" },
  { id: "s2-thing-03", en: "The grass is green.", uk: "Трава зелена.", topic: "things" },
  { id: "s2-thing-04", en: "I like this toy.", uk: "Мені подобається ця іграшка.", topic: "things" },
  { id: "s2-thing-05", en: "That is a car.", uk: "Це машина.", topic: "things" },
  { id: "s2-thing-06", en: "My bag is big.", uk: "Моя сумка велика.", topic: "things" },
  { id: "s2-thing-07", en: "The book is on the table.", uk: "Книжка на столі.", topic: "things" },
  { id: "s2-thing-08", en: "I have a new pencil.", uk: "У мене є новий олівець.", topic: "things" },
  { id: "s2-thing-09", en: "The chair is near the door.", uk: "Стілець біля дверей.", topic: "things" },
  { id: "s2-thing-10", en: "Give me the ball.", uk: "Дай, будь ласка, м'яча.", topic: "things" },

  /* ---- family & people (10) ---- */
  { id: "s2-family-01", en: "This is my mum.", uk: "Це моя мама.", topic: "family" },
  { id: "s2-family-02", en: "I help my dad.", uk: "Я допомагаю татові.", topic: "family" },
  { id: "s2-family-03", en: "My brother is six.", uk: "Мій брат — шість років.", topic: "family" },
  { id: "s2-family-04", en: "My sister is small.", uk: "Моя сестра маленька.", topic: "family" },
  { id: "s2-family-05", en: "Grandma is kind.", uk: "Моя бабуся добра.", topic: "family" },
  { id: "s2-family-06", en: "I see a doctor.", uk: "Я бачу лікаря.", topic: "family" },
  { id: "s2-family-07", en: "We live in a big city.", uk: "Ми живемо у великому місті.", topic: "family" },
  { id: "s2-family-08", en: "I like my family.", uk: "Я люблю свою сім'ю.", topic: "family" },
  { id: "s2-family-09", en: "My dad works.", uk: "Мій тато працює.", topic: "family" },
  { id: "s2-family-10", en: "I love my mum!", uk: "Я люблю свою маму!", topic: "family" },

  /* ---- school (10) ---- */
  { id: "s2-school-01", en: "I go to school.", uk: "Я ходжу до школи.", topic: "school" },
  { id: "s2-school-02", en: "I have a pen.", uk: "У мене є ручка.", topic: "school" },
  { id: "s2-school-03", en: "The lesson is interesting.", uk: "Урок цікавий.", topic: "school" },
  { id: "s2-school-04", en: "I read a book.", uk: "Я читаю книжку.", topic: "school" },
  { id: "s2-school-05", en: "We draw at the lesson.", uk: "Ми малюємо на уроці.", topic: "school" },
  { id: "s2-school-06", en: "I like my teacher.", uk: "Мені подобається вчителька.", topic: "school" },
  { id: "s2-school-07", en: "My friend is a pupil.", uk: "Мій друг — учень.", topic: "school" },
  { id: "s2-school-08", en: "We learn English.", uk: "Ми вивчаємо англійську.", topic: "school" },
  { id: "s2-school-09", en: "School is fun.", uk: "Школа — це весело.", topic: "school" },
  { id: "s2-school-10", en: "I have many friends.", uk: "У мене багато друзів.", topic: "school" },

  /* ---- home & surroundings (10) ---- */
  { id: "s2-home-01", en: "I live in a house.", uk: "Я живу в будинку.", topic: "home" },
  { id: "s2-home-02", en: "There is a tree.", uk: "Є дерево.", topic: "home" },
  { id: "s2-home-03", en: "The window is big.", uk: "Вікно велике.", topic: "home" },
  { id: "s2-home-04", en: "The bed is soft.", uk: "Ліжко м'яке.", topic: "home" },
  { id: "s2-home-05", en: "My room is small.", uk: "Кімната маленька.", topic: "home" },
  { id: "s2-home-06", en: "There is a cat under the chair.", uk: "Під стільцем є кіт.", topic: "home" },
  { id: "s2-home-07", en: "The kitchen is big.", uk: "Кухня велика.", topic: "home" },
  { id: "s2-home-08", en: "The garden is green.", uk: "Сад зелений.", topic: "home" },
  { id: "s2-home-09", en: "The roof is red.", uk: "Дах червоний.", topic: "home" },
  { id: "s2-home-10", en: "The door is open.", uk: "Двері відчинені.", topic: "home" },

  /* ---- feelings & opinions (10) ---- */
  { id: "s2-feel-01", en: "I am happy.", uk: "Я щасливий.", topic: "feelings" },
  { id: "s2-feel-02", en: "I am sad.", uk: "Я засмучений.", topic: "feelings" },
  { id: "s2-feel-03", en: "I am not angry.", uk: "Я не злюся.", topic: "feelings" },
  { id: "s2-feel-04", en: "It is good.", uk: "Це добре.", topic: "feelings" },
  { id: "s2-feel-05", en: "It is bad.", uk: "Це погано.", topic: "feelings" },
  { id: "s2-feel-06", en: "I like ice cream.", uk: "Мені подобається морозиво.", topic: "feelings" },
  { id: "s2-feel-07", en: "I am fine.", uk: "Я добре.", topic: "feelings" },
  { id: "s2-feel-08", en: "Thank you!", uk: "Дякую!", topic: "feelings" },
  { id: "s2-feel-09", en: "Help me, please.", uk: "Допоможи, будь ласка.", topic: "feelings" },
  { id: "s2-feel-10", en: "Goodbye! Bye-bye!", uk: "До побачення!", topic: "feelings" },

  /* ---- abilities & needs: can / have got / want (10, unique ids) ---- */
  { id: "s2-can-01", en: "I can jump high.", uk: "Я можу стрибати високо.", topic: "can" },
  { id: "s2-can-02", en: "He can dance.", uk: "Він вміє танцювати.", topic: "can" },
  { id: "s2-can-03", en: "She has got a dog.", uk: "У неї є собачка.", topic: "can" },
  { id: "s2-can-04", en: "I have got a cat.", uk: "У мене є кошеня.", topic: "can" },
  { id: "s2-can-05", en: "I need a pen.", uk: "Мені потрібна ручка.", topic: "can" },
  { id: "s2-can-06", en: "I want to play.", uk: "Я хочу грати.", topic: "can" },
  { id: "s2-can-07", en: "We can sing together.", uk: "Ми можемо співати разом.", topic: "can" },
  { id: "s2-can-08", en: "I live in Kyiv.", uk: "Я живу в Києві.", topic: "can" },
  { id: "s2-can-09", en: "I can count to ten.", uk: "Я вмію рахувати до десяти.", topic: "can" },
  { id: "s2-can-10", en: "I am seven.", uk: "Мені сім.", topic: "can" }
];
