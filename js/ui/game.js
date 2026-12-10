/* ============ QUESTION FLOW (R10) ============
   Every subject (math, Ukrainian, Nature, English) shows the same thing:
   the question text, an optional hint, and exactly 4 answer buttons in 2 columns. */
function rnd(a,b){ return PM.rndInt(a, b); }

var missedThisQuestion = false;  // a wrong try on the current question (no catch then)

// E06: what the speak button reads aloud on the current question.
// prompt.speak (when a skill provides one, e.g. the English word) wins over prompt.text.
var speakText = null;
var speakKey = null;

function newQuestion(){
  missedThisQuestion = false;
  document.getElementById("feedback").textContent = "";
  document.getElementById("feedback").className = "feedback";
  renderPromptEmoji(null);
  renderHint(null);
  renderSpeakButton();
  document.getElementById("englishArea").style.display = "block";

  // In a daily session (E01) the subject comes from the session plan.
  var subject = (MODE === "session") ? PM.sessionUI.currentSubject() : MODE;
  if (subject === "en"){ newEnglishQuestion(); return; }
  if (subject === "nature"){ newChoiceQuestion("nature", 0); return; }
  if (subject === "ukr"){ newChoiceQuestion("ukr", 0); return; }
  newMathQuestion();
}

// Math: grades 0-1 use math.add20; grade 2 uses math.addsub60 twice and math.times10 once;
// grade 3 uses the table skills (math.tables3, math.divide3).
function newMathQuestion(){
  var ids;
  if (LEVEL <= 6) ids = ['math.add20'];
  else if (LEVEL === 7) ids = ['math.addsub60', 'math.addsub60', 'math.times10'];
  else ids = ['math.tables3', 'math.tables3', 'math.divide3'];
  newChoiceFromIds(ids, 'math', 0);
}

/* ============ ENGLISH QUESTION ============ */
// Grade 2 English mixes word questions and sentence-translation questions.
// The sentence skill is used on every other question so both get equal practice.
function englishSkillIds(){
  var grade = gradeForLevel(LEVEL);
  var ids = ['eng.vocab.g' + grade];
  if (grade === 2 && PM.skills.get && PM.skills.get('eng.sent.g2')) ids.push('eng.sent.g2');
  return ids;
}

function newEnglishQuestion(){
  var ids = englishSkillIds();
  var item = PM.skills.next(ids, { tier: 0 });
  var options = item.options.map(function(o){ return o.label; });

  question = { key: item.key, uk: item.prompt.text, en: item.answer, options: options };
  var seenInSession = PM.sessionUI.isSeen("en", item.key);
  if (!seenInSession && PM.noRepeat.check(question, 'en')) {
    PM.sessionUI.markSeen("en", item.key);
    setQuestionText(item.prompt.text);
    setSpeakPrompt(item);
    renderHint(null, "en");
    var box = document.getElementById("enOptions");
    box.innerHTML = "";
    for (var o=0;o<options.length;o++){
      var btn = document.createElement("button");
      btn.className = optionClass(options[o]);
      btn.textContent = options[o];
      (function(opt, el){
        el.onclick = function(){ checkEnglish(opt, el); };
      })(options[o], btn);
      box.appendChild(btn);
    }
    renderSpeakButton();
    PM.noRepeat.record(question, 'en');
  } else {
    newEnglishQuestion();
  }
}

// Tile text size: long labels get a smaller class so they stay inside the tile (U01).
function optionClass(label){
  return "en-option" + (String(label).length > 11 ? " long" : "");
}
function setQuestionText(text){
  var el = document.getElementById("question");
  el.textContent = text;
  el.classList.toggle("long", String(text).length > 16);
}

/* ============ VOICE (E06) ============
   The speak button sits next to the hint. It shows only when the "voice" setting
   is on AND the device can actually speak Ukrainian; a tap reads the question
   aloud (a pre-recorded file wins over TTS, see js/features/voice.js). */
function setSpeakPrompt(item){
  var p = item && item.prompt;
  var text = (p && p.speak) ? p.speak : (p ? p.text : "");
  speakText = text ? String(text) : null;
  speakKey = (item && item.key) ? String(item.key) : null;
}

function renderSpeakButton(){
  var btn = document.getElementById("speakBtn");
  if (!btn) return;
  var on = false;
  try {
    on = !!(PM.voice && PM.voice.enabled() && PM.voice.available() && speakText);
  } catch (e) { on = false; }
  btn.setAttribute("aria-label", PM.t("game.speakAria"));
  if (speakKey) btn.setAttribute("data-speak-key", speakKey);
  else btn.removeAttribute("data-speak-key");
  btn.style.display = on ? "inline-flex" : "none";
}

// Tap on the speak button: pre-recorded audio first, TTS fallback (js/features/voice.js).
function speakQuestion(){
  if (!PM.voice || !PM.voice.enabled()) return;
  if (!speakText) return;
  PM.voice.speak(speakKey, speakText);
}

function checkEnglish(opt, btn){
  var buttons = document.getElementById("enOptions").querySelectorAll(".en-option");
  if (opt === question.en){
    for (var i=0;i<buttons.length;i++) buttons[i].onclick = null;
    btn.classList.add("correct");
    fb(PM.t("game.praise"), "good");
    if (PM && PM.emit) PM.emit("answer:correct");
    score++;
    caught++;
    updateStats();
    PM.sessionUI.onCorrect();
    rewardCorrect();
  } else {
    missedThisQuestion = true;
    PM.sessionUI.onWrong();
    btn.classList.add("wrong");
    fb(PM.t("game.retry"), "bad");
    if (PM && PM.emit) PM.emit("answer:wrong");
  }
}

/* ============ FEEDBACK ============ */
function fb(msg, cls){
  var el = document.getElementById("feedback");
  el.textContent = msg;
  el.className = "feedback " + cls;
}

/* ============ CATCH + EVOLUTION ============ */
// A correct answer catches a Pokémon only on a random 3-5 cadence and only when the
// first try was right. Otherwise the praise shows and the session simply moves on.
function rewardCorrect(){
  if (PM.sessionUI.catchDue(!missedThisQuestion)) catchPokemon();
  else PM.sessionUI.afterNoCatch();
}

function starsFor(stageIndex){
  // 1 star for stage 0, +1 per evolution, max 5
  return Math.min(5, 1 + stageIndex);
}
function starsStr(n){
  var s = "";
  for (var i=0;i<5;i++) s += (i < n ? "★" : "☆");
  return s;
}

function stageOf(p, index){ return p.stages[index]; }
function imgUrl(dex){ return PM.data.artUrl(dex); }

function catchPokemon(){
  // Only pokemon that can still evolve may be caught.
  // A pokemon that already reached its strongest form is excluded,
  // so it can never be caught again.
  var available = [];
  for (var i=0;i<POKEMON.length;i++){
    var p = POKEMON[i];
    var cur = (collection[p.id] === undefined) ? -1 : collection[p.id];
    if (cur < p.stages.length - 1) available.push(p.id);
  }

  // Nothing left to evolve — the whole collection is complete.
  if (available.length === 0){
    showCollectionComplete();
    return;
  }

  var pickId = available[rnd(0, available.length - 1)];

  var p = null;
  for (var j=0;j<POKEMON.length;j++){ if (POKEMON[j].id === pickId){ p = POKEMON[j]; break; } }

  var cur = (collection[p.id] === undefined) ? -1 : collection[p.id];
  var newStage;
  var evolved = false;
  if (cur === -1){
    newStage = 0;
  } else {
    newStage = cur + 1;          // always < stages.length-1 here, so it always evolves
    evolved = (newStage > cur);
  }
  // Catch order (E11): backfill older saves in id order, then append the new catch.
  if (cur === -1){
    caughtOrder = PM.strip.orderIds(collection, POKEMON, caughtOrder);
    caughtOrder.push(p.id);
  }
  collection[p.id] = newStage;

  var st = stageOf(p, newStage);
  var stars = starsFor(newStage);

  // image with emoji fallback
  var img = document.getElementById("modalImg");
  img.onerror = function(){ img.style.display="none"; document.getElementById("modalEmoji").style.display="block"; };
  img.style.display = "block";
  document.getElementById("modalEmoji").style.display = "none";
  img.src = imgUrl(st.dex);
  document.getElementById("modalName").textContent = PM.data.nameWithEn(st);
  document.getElementById("modalStars").textContent = starsStr(stars) + "  (" + stars + "/5)";
  document.getElementById("modalAbility").textContent = "⚡ " + (st.ability || "");

  var evoEl = document.getElementById("modalEvo");
  if (cur === -1){
    evoEl.textContent = PM.t("modal.newPokemon");
  } else {
    evoEl.textContent = PM.t("modal.evolution", { from: stageOf(p, cur).name, to: st.name });
  }
  document.getElementById("overlay").classList.add("active");
  PM.sessionUI.onCatch(st.name, st.dex);
  if (PM && PM.emit) PM.emit("catch:done", { evolved: evolved });
  saveGame();
  refreshStrip(cur === -1 ? p.id : null);
}

function showCollectionComplete(){
  var img = document.getElementById("modalImg");
  img.style.display = "none";
  var emo = document.getElementById("modalEmoji");
  emo.style.display = "block";
  emo.textContent = "🏆";
  document.getElementById("modalName").textContent = PM.t("modal.completeTitle");
  document.getElementById("modalStars").textContent = PM.t("modal.complete");
  document.getElementById("modalAbility").textContent = "";
  var evoEl = document.getElementById("modalEvo");
  evoEl.textContent = PM.t("modal.completeNote");
  document.getElementById("overlay").classList.add("active");
}

function closeModal(){
  document.getElementById("overlay").classList.remove("active");
  if (PM.sessionUI.active()) { PM.sessionUI.afterCatch(); return; }
  newQuestion();
}
function closeModalOpenCatalog(){
  document.getElementById("overlay").classList.remove("active");
  if (PM.sessionUI) PM.sessionUI.abort();
  openCatalog();
}


/* ============ CHOICE QUESTIONS (R02, R10) ============ */
var NATURE_MAX_TRIES = 10;  // bounded re-roll when no-repeat keeps matching
var CHOICE_BUCKET = { math: "math", nature: "nat", ukr: "ukr" };  // no-repeat history per subject

// Choice question drawn from the skills of the current grade (Nature, Ukrainian).
function newChoiceQuestion(subject, tries){
  var ids = PM.skills.list({ subject: subject, grade: gradeForLevel(LEVEL) })
    .map(function(s){ return s.id; });
  newChoiceFromIds(ids, subject, tries);
}

// Shared flow for every 4-option choice question (math, Nature, Ukrainian).
// Wrong answer: gentle retry, nothing is lost. Correct: normal catch flow.
function newChoiceFromIds(ids, subject, tries){
  var item = PM.skills.next(ids, { tier: 0 });
  var bucket = CHOICE_BUCKET[subject];
  var repeatArg = (subject === "math") ? { text: item.prompt.text } : { key: item.key };
  var seenInSession = PM.sessionUI.isSeen(subject, item.key);
  if (tries < NATURE_MAX_TRIES && (seenInSession || !PM.noRepeat.check(repeatArg, bucket))) {
    return newChoiceFromIds(ids, subject, tries + 1);
  }
  PM.noRepeat.record(repeatArg, bucket);
  PM.sessionUI.markSeen(subject, item.key);
  question = { key: item.key, answer: String(item.answer) };

  renderPromptEmoji(item.prompt.emoji);
  renderHint(item.hint, subject);
  setQuestionText(item.prompt.text);
  var box = document.getElementById("enOptions");
  box.innerHTML = "";
  item.options.forEach(function(o){
    var btn = document.createElement("button");
    btn.className = optionClass(o.label);
    btn.textContent = (o.emoji ? o.emoji + " " : "") + o.label;
    btn.onclick = function(){ checkChoice(o.label, btn); };
    box.appendChild(btn);
  });
  setSpeakPrompt(item);
  renderSpeakButton();
}

// Big picture above the question (pre-readers can answer from the picture).
function renderPromptEmoji(emoji){
  var el = document.getElementById("questionEmoji");
  if (!el) return;
  if (emoji){ el.textContent = emoji; el.style.display = "block"; }
  else { el.textContent = ""; el.style.display = "none"; }
}

// Hint under the question: every question has one. Shown only when the "hints" setting is on.
// item.hint is {key} where key is a strings.js key; the text is looked up at click time.
// Items without their own hint get a general hint for their subject.
var HINT_FALLBACK = { math: "hint.math", en: "hint.en" };
function renderHint(hint, subject){
  var btn = document.getElementById("hintBtn");
  var text = document.getElementById("hintText");
  if (!btn || !text) return;
  text.textContent = "";
  text.style.display = "none";
  var on = !PM.settings || PM.settings.get("hints") !== false;
  var key = (hint && hint.key) ? hint.key : (HINT_FALLBACK[subject] || "");
  btn.setAttribute("data-hint-key", key);
  btn.style.display = (on && key) ? "inline-block" : "none";
}
function showHint(){
  var btn = document.getElementById("hintBtn");
  var text = document.getElementById("hintText");
  var key = btn ? btn.getAttribute("data-hint-key") : "";
  if (!key || !text) return;
  text.textContent = PM.t(key);
  text.style.display = "block";
}

function checkChoice(label, btn){
  if (String(label) === question.answer){
    var buttons = document.getElementById("enOptions").querySelectorAll(".en-option");
    for (var i = 0; i < buttons.length; i++) buttons[i].onclick = null;
    btn.classList.add("correct");
    fb(PM.t("game.praise"), "good");
    if (PM && PM.emit) PM.emit("answer:correct");
    score++;
    caught++;
    updateStats();
    PM.sessionUI.onCorrect();
    rewardCorrect();
  } else {
    missedThisQuestion = true;
    PM.sessionUI.onWrong();
    btn.classList.add("wrong");
    fb(PM.t("game.retry"), "bad");
    if (PM && PM.emit) PM.emit("answer:wrong");
  }
}
