/* ============ THIN DATA ALIASES ============ */
var POKEMON = PM.data.pokemon;
var imgUrl = PM.data.artUrl;
var EN_WORDS_5 = PM.data.words.grade0.map(function(w){ return [w.uk, w.en]; });
var EN_WORDS_7 = PM.data.words.grade2.map(function(w){ return [w.uk, w.en]; });

/* ============ STATE ============ */
var LEVEL = 5;           // 5 = grade 0, 6 = grade 1, 7 = grade 2, 8 = grade 3
var MODE = "math";       // "math", "en", "nature", "ukr" or "session" (E01 mixed round)
var question = null;     // choice: {key, answer}   en: {uk, en, options:[...]}
var score = 0;
var caught = 0;
// collection: id -> current stage index (0-based). -1 / undefined = not caught
var collection = {};
// caught Pokémon ids in catch order (E11 strip); saved per kid
var caughtOrder = [];

function show(id){
  var screens = document.querySelectorAll(".screen");
  for (var i=0;i<screens.length;i++) screens[i].classList.remove("active");
  document.getElementById(id).classList.add("active");
}

function gradeForLevel(level){ return PM.session.gradeForLevel(level); }  // 5..8 -> grade 0..3

/* ============ PERSISTENCE (per-kid profiles, E04) ============ */
// Progress belongs to the active kid (PM.profiles), not to the grade.
function saveGame(){
  PM.profiles.saveActive({ collection: collection, order: caughtOrder, score: score, caught: caught });
}
function loadGame(){
  var p = PM.profiles.active();
  if (p){
    collection = p.collection;
    caughtOrder = p.order || [];
    score = p.score;
    caught = p.caught;
  } else {
    collection = {}; caughtOrder = []; score = 0; caught = 0;
  }
}
// Called by the profile screens after a kid is chosen or created.
function onProfileChanged(){
  loadGame();
  updateLevelLabel();
  updateStats();
  refreshStrip(null);
  if (PM.sessionUI) PM.sessionUI.refreshMenu();
}

/* ============ CAUGHT STRIP (E11) ============ */
// Re-renders the strip from the active kid's collection. newId marks a fresh catch.
function refreshStrip(newId){
  if (!PM.strip) return;
  PM.strip.render(PM.strip.model(collection, POKEMON, caughtOrder), { newId: newId, total: POKEMON.length });
}

/* ============ THEME (day / night) ============ */
function applyTheme(night){
  var body = document.body;
  if (night) body.classList.add("night");
  else body.classList.remove("night");
  // U01: icon-only buttons; the aria-label names what a tap will do.
  var label = PM.t(night ? "u01.aria.day" : "u01.aria.night");
  var shortLabel = night ? "☀️" : "🌙";
  var ids = ["menuThemeBtn", "catalogThemeBtn"];
  for (var i = 0; i < ids.length; i++){
    var btn = document.getElementById(ids[i]);
    if (!btn) continue;
    btn.textContent = shortLabel;
    btn.setAttribute("aria-label", label);
  }
}
function saveTheme(night){
  if (PM.settings) PM.settings.set("theme", night ? "night" : "day");
}
function toggleTheme(){
  var night = !document.body.classList.contains("night");
  applyTheme(night);
  saveTheme(night);
}
function restoreTheme(){
  var night = !!(PM.settings && PM.settings.get("theme") === "night");
  applyTheme(night);
}
restoreTheme();
updateLevelLabel();

/* ============ MENU / NAV ============ */
// U01: every play is a session of one subject (8 questions), see js/ui/session.js.
function startGame(level, mode){
  PM.sessionUI.start(mode, level);
}
function updateLevelLabel(){
  var label = document.getElementById("levelLabel");
  if (!label) return;  // U01: the level text is gone from the game screen
  label.textContent = PM.t("game.level", {
    level: LEVEL,
    suffix: modeSuffix()
  });
}
function modeSuffix(){
  if (MODE === "session") return PM.t("session.label");
  if (MODE === "en") return PM.t("game.english");
  if (MODE === "nature") return PM.t("game.nature");
  if (MODE === "ukr") return PM.t("game.ukr");
  return "";
}
function goMenu(){
  if (PM.sessionUI) { PM.sessionUI.abort(); PM.sessionUI.refreshMenu(); }
  show("menu");
}
function openCatalog(){ buildCatalog(); show("catalog"); }

function updateStats(){
  var scoreEl = document.getElementById("score");
  var caughtEl = document.getElementById("caughtCount");
  if (scoreEl) scoreEl.textContent = score;
  if (caughtEl) caughtEl.textContent = caught;
}



/* ============ ACTION DELEGATION (T09) ============ */
(function(){
  var ACTIONS = {
    "start": function(el){
      var parts = (el.getAttribute("data-arg") || "").split(",");
      startGame(Number(parts[0]), parts[1]);
    },
    "go-menu": function(){ goMenu(); },
    "play-last": function(){ PM.sessionUI.playLast(); },
    "session-again": function(){ PM.sessionUI.again(); },
    "open-catalog": function(){ openCatalog(); },
    "toggle-theme": function(){ toggleTheme(); },
    "close-modal": function(){ closeModal(); },
    "close-modal-catalog": function(){ closeModalOpenCatalog(); },
    "show-hint": function(){ showHint(); },
    "open-poke": function(el){ PM.pokeDetail.open(el.getAttribute("data-arg"), collection, POKEMON); },
    "close-poke": function(){ PM.pokeDetail.close(); },
    "toggle-chain": function(el){
      var card = el.parentElement;
      if (card) card.classList.toggle("expanded");
    }
  };

  document.addEventListener("click", function(e){
    var el = e.target && e.target.closest ? e.target.closest("[data-action]") : null;
    if (!el) return;
    var fn = ACTIONS[el.getAttribute("data-action")];
    if (fn) fn(el, e);
  });
})();
