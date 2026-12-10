/* ============ UI STRINGS (T13) ============ */
/* All user-visible text goes through PM.t('key'). Only Ukrainian is shipped. */
window.PM = window.PM || {};
(function(P){
  P.strings = {
    uk: {
      "app.title": "⚡ Математичні Покемони ⚡",
      "app.description": "Вирішуй приклади, вчи англійську та збирай колекцію покемонів!",

      "menu.grade0": "🌱 5 років · 0 клас",
      "menu.grade1": "🌷 6 років · 1 клас",
      "menu.grade2": "🚀 7 років · 2 клас",
      "menu.grade3": "🎒 8 років · 3 клас",
      "menu.math": "➕ Математика",
      "menu.eng": "🔤 English",
      "menu.nature": "🌿 Природа",
      "menu.math0.desc": "Додавання і віднімання<br>до числа 20",
      "menu.math2.desc": "Додавання і віднімання до 60<br>та множення до 10",
      "menu.eng0.desc": "Тварини, кольори та числа<br>англійською",
      "menu.eng2.desc": "Їжа, часи, дії та тварини<br>англійською",
      "menu.nature0.desc": "Тварини, час, плоди<br>українською",
      "menu.nature2.desc": "Категорії рослин, природа<br>українською",
      "menu.ukr": "📝 Українська мова",
      "menu.ukr0.desc": "Букви, склади<br>та малюнки",
      "menu.ukr2.desc": "Голосні, наголос<br>та речення",
      "menu.play": "Грати",
      "menu.catalog": "Колекція",
      "theme.night": "🌙 Нічний режим",
      "theme.day": "☀️ День",

      "game.level": "Рівень {level}{suffix}",
      "game.english": " · English",
      // R02 nature
      "game.nature": " · Природа",
      // R08 ukrainian
      "game.ukr": " · Українська",
      "game.question.ukr": "Обери правильну відповідь",
      // hints (optional per question, switched by settings "hints")
      "hint.nat0.animals": "Домашні тварини живуть поруч із людиною.",
      "hint.nat0.seasons": "Подивись, що відбувається з природою: сніг, листя, квіти.",
      "hint.nat0.fruitveg": "Овочі ростуть на грядці, а фрукти — на деревах або кущах.",
      "hint.nat0.body": "Подумай, чим ти це відчуваєш: очима, вухами, носом, язиком чи руками.",
      "hint.nat2.animalgroups": "Подумай, чим вкрите тіло тварини: шерстю, пір’ям чи лускою.",
      "hint.nat2.plants": "Подумай, із яких частин складається рослина: корінь, стебло, листя.",
      "hint.nat2.foodchain": "Подумай, хто ким живиться: рослинами їдять травоїдні тварини.",
      "hint.nat2.water": "Подумай, де живе ця тварина: у воді, на суші чи в повітрі.",
      "hint.nat2.calendar": "Згадай, у якій послідовності йдуть місяці та пори року.",
      "hint.nat2.ukraine": "Подумай про природу нашої країни та її символи.",
      "hint.nat2.safety": "Подумай, що безпечно робити, а що може бути небезпечним.",
      "hint.ukr0.letters": "Велика літера схожа на малу, тільки більша.",
      "hint.ukr0.firstletter": "Назви малюнок уголос і подивись на першу літеру слова.",
      "hint.ukr0.pictureword": "Скажи, що зображено на малюнку, і знайди таке слово.",
      "hint.ukr0.syllables": "Промовляй слово і плескай у долоні на кожен склад.",
      "hint.ukr2.vowels": "Голосні літери: а, е, є, и, і, ї, о, у, ю, я.",
      "hint.ukr2.alphabet": "Пригадай порядок літер в алфавіті.",
      "hint.ukr2.stress": "Наголошений склад вимовляємо голосніше і довше.",
      "hint.ukr2.gender": "Він — чоловічий рід, вона — жіночий, воно — середній.",
      "hint.ukr2.sentence": "Речення починається з великої літери і закінчується крапкою, знаком питання або оклику.",
      "hint.math": "Рахуй на пальцях або уяви, що додаєш чи віднімаєш предмети.",
      "hint.nat1.seasons": "Подивись, що відбувається з природою: сніг, листя, квіти.",
      "hint.nat1.plants": "Згадай, що рослина бере з ґрунту і що їй потрібно від сонця.",
      "hint.nat1.animals": "Подумай, що тварина дає людям або де вона живе.",
      "hint.nat1.safety": "Подумай, що може бути небезпечним, а що безпечним.",
      "hint.nat3.communities": "Подумай, які рослини й тварини живуть разом у лісі, на лузі чи у водоймі.",
      "hint.nat3.air": "Подумай, що потрібне всім живим істотам і що є в ґрунті.",
      "hint.nat3.protect": "Подумай, як люди можуть берегти природу.",
      "hint.ukr1.softsign": "М’який знак (ь) пом’якшує попередню літеру, як у слові «день».",
      "hint.ukr1.capital": "Велику літеру пишемо на початку речення, в іменах і назвах міст.",
      "hint.ukr1.syllables": "Промовляй слово повільно і плескай у долоні на кожен склад.",
      "hint.ukr1.wordsentence": "Речення — це кілька слів, які разом щось розповідають.",
      "hint.ukr3.partsofspeech": "Іменник — це предмет, прикметник — ознака, дієслово — дія.",
      "hint.ukr3.opposites": "Антоніми — слова з протилежним значенням, як день і ніч.",
      "hint.ukr3.synonyms": "Синоніми — слова з близьким значенням, як радий і щасливий.",
      "hint.button": "💡 Підказка",
      "settings.hints": "💡 Підказки",
      "game.question.nature": "Обери правильну відповідь",
      "game.score": "Стикування:",
      "game.caught": "Знайдено:",
      "game.menu": "🏠 Меню",
      "game.question.math": "Обери правильну відповідь!",
      "game.question.en": "Обери правильний переклад!",
      "game.praise": "Молодець! ✅",
      "game.retry": "Спробуй ще 🙂",
      "game.pickAnswer": "Обери відповідь!",
      "game.answerPlaceholder": "?",
      "catalog.title": "📖 Моя колекція",
      "catalog.stats": "Колекція",
      "catalog.unknown": "???",
      "catalog.notCaught": "Ще не знайдено",
      "catalog.evo": "Еволюції",
      "catalog.next": "→ {name} далі",
      "catalog.strongest": "Найсильніша форма!",
      "catalog.summary": "Знайдено покемонів: {caught} з {total}  |  Усього зірок: {stars}/{max}",

      "modal.next": "Далі!",
      "modal.newPokemon": "Новий покемон у колекції!",
      "modal.evolution": "⭐ Еволюція! {from} → {to}",
      "modal.completeTitle": "Ура!",
      "modal.complete": "Колекцію завершено!",
      "modal.completeNote": "Усі покемони досягли найсильнішої форми!",

      "settings.title": "⚙️ Налаштування",
      "settings.done": "Готово",
      "settings.sound": "🔊 Звук",
      "settings.voice": "🗣️ Голос",
      "settings.animations": "✨ Анімації",
      "settings.aria": "Налаштування",
      "settings.gameAria": "Налаштування",

      // E06 voice prompts
      "game.speakAria": "Прослушати запитання",
      "settings.voiceUnavailable": "Голос недоступний на цьому пристрої",

      // E04 profiles
      "profiles.title": "Хто грає?",
      "profiles.add": "+ Новий гравець",
      "profiles.full": "Можна створити до 4 гравців.",
      "profiles.newTitle": "Новий гравець",
      "profiles.nameLabel": "Як тебе звати?",
      "profiles.namePlaceholder": "Ім'я (до 12 літер)",
      "profiles.avatarLabel": "Обери аватар",
      "profiles.gradeLabel": "Твій клас",
      "profiles.grade0": "🌱 0 клас",
      "profiles.grade1": "🌷 1 клас",
      "profiles.grade2": "🚀 2 клас",
      "profiles.grade3": "🎒 3 клас",
      "profiles.save": "Готово!",
      "profiles.cancel": "Назад",
      "profiles.nameError": "Напиши своє ім'я.",
      "profiles.gradeError": "Обери свій клас.",
      "profiles.switch": "👤 {name} · Змінити",
      "profiles.legacy0": "Гравець 0 клас",
      "profiles.legacy2": "Гравець 2 клас",
      // E11 caught strip
      "strip.label": "Мої покемони",
      "strip.empty": "Спіймай першого покемона, і він з'явиться тут!",
      "strip.count": "Відкрито покемонів: {opened} з {total}  ·  ще {left}, щоб відкрити всіх",
      "hint.en": "Подивись на картинку і згадай, як це слово звучить англійською.",
      "hint.eng.sent.g2": "Переклади речення англійською і вибери правильний варіант.",

      // E12 pokemon detail card
      "detail.close": "Закрити",
      "detail.form": "Форма {n} з {total}",
      "detail.ability": "⚡ {ability}",
      "detail.next": "→ Наступна форма: {name}",
      "detail.strongest": "Найсильніша форма!",
      "detail.chainTitle": "Еволюції",

      // E01 daily session
      "session.start": "⚡ Грати сьогодні",
      "session.sizeLabel": "Питань:",
      "session.sizeAria": "Скільки питань у грі",
      "session.label": " · Сьогодні",
      "session.progress": "Питання {n} з {total}",
      "session.endTitle": "Гарна робота!",
      "session.endCorrect": "Правильно з першого разу: {correct} з {total}",
      "session.endCaught": "Спіймано покемонів: {caught}",
      "session.endNext": "Далі",
      "session.byeTitle": "До завтра!",
      "session.byeText": "Сьогодні ти добре попрацював. Завтра на тебе чекатимуть нові покемони!",
      "session.again": "Ще раз",
      "session.exit": "Вихід",
      // E03 weekly streak (gentle: no negative copy, no reset-to-zero)
      "streak.title": "Цього тижня: {n} з 7 днів",
      "streak.aria": "Дні цього тижня",
      "streak.goalMet": "Ціль на тиждень досягнуто. Молодець!",
      "streak.onWay": "Ти на шляху! Ціль на тиждень: {goal} дні",
      "streak.d0": "Пн",
      "streak.d1": "Вт",
      "streak.d2": "Ср",
      "streak.d3": "Чт",
      "streak.d4": "Пт",
      "streak.d5": "Сб",
      "streak.d6": "Нд",

      // E02 daily badge (gentle: the count never drops, no guilt or urgency copy)
      "badge.aria": "Значок дня",
      "badge.earned": "Сьогодні вже є значок! Молодець! Днів зіграно: {n}",
      "badge.none": "Пограй сьогодні — і значок з'явиться! Днів зіграно: {n}",

      // U01 redesign
      "u01.tile.math": "Математика",
      "u01.tile.ukr": "Українська мова",
      "u01.tile.en": "English",
      "u01.tile.nature": "Природа",
      "u01.menu": "Меню",
      "u01.end.title": "Молодець! До завтра!",
      "u01.aria.night": "Нічний режим",
      "u01.aria.day": "Денний режим"
    }
  };

  P.t = function(key, vars){
    var dict = P.strings.uk;
    var text = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : key;
    if (vars){
      Object.keys(vars).forEach(function(name){
        text = text.split("{" + name + "}").join(String(vars[name]));
      });
    }
    return text;
  };

  P.applyStrings = function(root){
    var scope = root || (typeof document !== "undefined" ? document : null);
    if (!scope || !scope.querySelectorAll) return;
    if (typeof document !== "undefined" && (!root || root === document)) {
      document.title = P.t("app.title");
      var meta = document.querySelector('meta[data-i18n-meta]');
      if (meta) meta.setAttribute("content", P.t(meta.getAttribute("data-i18n-meta")));
    }
    var labelled = scope.querySelectorAll("[data-i18n-aria]");
    for (var a = 0; a < labelled.length; a++){
      labelled[a].setAttribute("aria-label", P.t(labelled[a].getAttribute("data-i18n-aria")));
    }
    var nodes = scope.querySelectorAll("[data-i18n], [data-i18n-html]");
    for (var i = 0; i < nodes.length; i++){
      var el = nodes[i];
      var htmlKey = el.getAttribute("data-i18n-html");
      var key = htmlKey || el.getAttribute("data-i18n");
      var text = P.t(key);
      if (htmlKey) el.innerHTML = text;
      else el.textContent = text;
    }
  };

  if (typeof document !== "undefined"){
    if (document.readyState === "loading"){
      document.addEventListener("DOMContentLoaded", function(){ P.applyStrings(); });
    } else {
      P.applyStrings();
    }
  }
})(window.PM);
