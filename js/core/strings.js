/* ============ UI STRINGS (T13) ============ */
/* All user-visible text goes through PM.t('key'). Only Ukrainian is shipped. */
window.PM = window.PM || {};
(function(P){
  P.strings = {
    uk: {
      "app.title": "⚡ Математичні Покемони ⚡",
      "app.description": "Вирішуй приклади, вчи англійську та збирай колекцію покемонів!",

      "menu.grade0": "🌱 5 років · 0 клас",
      "menu.grade2": "🚀 7 років · 2 клас",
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
      "menu.catalog": "📖 Каталог",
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
      "game.retry": "Спробуй ще! ❌",
      "game.pickAnswer": "Обери відповідь!",
      "game.answerPlaceholder": "?",
      "catalog.title": "📖 Мій каталог",
      "catalog.stats": "Колекція",
      "catalog.unknown": "???",
      "catalog.notCaught": "Ще не знайдено",
      "catalog.next": "→ {name} далі",
      "catalog.strongest": "Найсильніша форма!",
      "catalog.chainToggle": "▶ Еволюції",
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
      "settings.gameAria": "Налаштування"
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
