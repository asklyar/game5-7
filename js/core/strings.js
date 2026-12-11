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
      "modal.currentForm": "Current form",
      "modal.nextForm": "Next form: {name}",
      "modal.strongestForm": "Strongest form!",
      "modal.dragHint": "Drag to rotate",
      "modal.viewForm": "View {name}",

      "settings.title": "⚙️ Налаштування",
      "settings.done": "Готово",
      "settings.sound": "🔊 Звук",
      "settings.animations": "✨ Анімації",
      "settings.aria": "Налаштування",
      "settings.gameAria": "Налаштування",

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

      // E12 pokemon detail card
      "detail.close": "Закрити",
      "detail.form": "Форма {n} з {total}",
      "detail.ability": "⚡ {ability}",
      "detail.next": "→ Наступна форма: {name}",
      "detail.strongest": "Найсильніша форма!",
      "detail.chainTitle": "Еволюції",
      "detail.model3d.alt": "3D-модель: {name}",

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
