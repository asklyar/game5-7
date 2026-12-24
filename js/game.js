var POKEMON = PM.data.pokemon;
var imgUrl = PM.data.artUrl;
var EN_WORDS_5 = PM.data.words.grade0.map(function(w){ return [w.uk, w.en]; });
var EN_WORDS_7 = PM.data.words.grade2.map(function(w){ return [w.uk, w.en]; });
var LEVEL = 5, MODE = "math", question = null, score = 0, caught = 0, collection = {}, caughtOrder = [];

function show(id){
  var screens = document.querySelectorAll(".screen");
  for (var i = 0; i < screens.length; i++) screens[i].classList.remove("active");
  document.getElementById(id).classList.add("active");
}
function gradeForLevel(level){ return PM.session.gradeForLevel(level); }
function saveGame(){ PM.profiles.saveActive({ collection: collection, order: caughtOrder, score: score, caught: caught }); }
function loadGame(){
  var p = PM.profiles.active();
  if (p){ collection = p.collection; caughtOrder = p.order || []; score = p.score; caught = p.caught; }
  else { collection = {}; caughtOrder = []; score = 0; caught = 0; }
}
function onProfileChanged(){
  loadGame(); updateLevelLabel(); updateStats(); refreshStrip(null);
  if (PM.sessionUI) PM.sessionUI.refreshMenu();
}
function refreshStrip(newId){
  if (!PM.strip) return;
  PM.strip.render(PM.strip.model(collection, POKEMON, caughtOrder), { newId: newId, total: POKEMON.length });
}
function applyTheme(night){
  var body = document.body;
  if (night) body.classList.add("night");
  else body.classList.remove("night");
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
function startGame(level, mode){ PM.sessionUI.start(mode, level); }
function updateLevelLabel(){
  var label = document.getElementById("levelLabel");
  if (!label) return;
  label.textContent = PM.t("game.level", { level: LEVEL, suffix: modeSuffix() });
}
function modeSuffix(){
  if (MODE === "session") return PM.t("session.label");
  if (MODE === "en") return PM.t("game.english");
  if (MODE === "nature") return PM.t("game.nature");
  if (MODE === "ukr") return PM.t("game.ukr");
  return "";
}
function goMenu(){
  if (PM.sessionUI){ PM.sessionUI.abort(); PM.sessionUI.refreshMenu(); }
  show("menu");
}
function openCatalog(){ buildCatalog(); show("catalog"); }
function updateStats(){
  var scoreEl = document.getElementById("score");
  var caughtEl = document.getElementById("caughtCount");
  if (scoreEl) scoreEl.textContent = score;
  if (caughtEl) caughtEl.textContent = caught;
}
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
    "open-poke": function(el){ PM.pokemonModal.open(el.getAttribute("data-arg"), collection, POKEMON); }
  };
  document.addEventListener("click", function(e){
    var el = e.target && e.target.closest ? e.target.closest("[data-action]") : null;
    if (!el) return;
    var fn = ACTIONS[el.getAttribute("data-action")];
    if (fn) fn(el, e);
  });
})();
