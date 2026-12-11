/* ============ QUESTION FLOW (R10) ============
   Every subject (math, Ukrainian, Nature, English) shows the same thing:
   the question text and exactly 4 answer buttons in 2 columns. */
function rnd(a,b){ return PM.rndInt(a, b); }

var missedThisQuestion = false;  // a wrong try on the current question (no catch then)

function newQuestion(){
  missedThisQuestion = false;
  document.getElementById("feedback").textContent = "";
  document.getElementById("feedback").className = "feedback";
  renderPromptEmoji(null);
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
function enName(dex){ return PM.data.nameEn(dex); }

/* ============ CATCH MODAL: wide two-column layout (AND-38) ============
   Left column: large square 3D viewer. Right column: english-only info — name,
   five-star rarity, properties and the evolution chain with a current-form marker.
   The 2D sprite layer stays on top of the 3D layer until the viewer's first
   "load" event, then fades out. The DOM is touched only through createElement
   and textContent, never innerHTML. */
function unmountCatchViewer(){
  var wrap = document.getElementById("catchArt3d");
  if (!wrap) return;
  wrap.classList.remove("ready");
  var viewer = wrap.getElementsByTagName("model-viewer")[0];
  if (viewer){
    // Drop the src before detaching so the model stops loading; listeners on
    // the element are garbage-collected with it.
    viewer.removeAttribute("src");
    wrap.removeChild(viewer);
  }
}

function mountCatchViewer(dex, name){
  unmountCatchViewer();
  var wrap = document.getElementById("catchArt3d");
  if (!wrap) return;
  var viewer = PM.model3d ? PM.model3d.viewer(dex, name) : null;
  if (!viewer) return;
  wrap.appendChild(viewer);
  PM.model3d.load().catch(function(){ /* vendor failed: the sprite stays */ });
  viewer.addEventListener("load", function(){ wrap.classList.add("ready"); });
}

// One evolution-chain row: small sprite (emoji fallback) + english name.
// The current form gets a .current marker (outline); future forms stay locked.
function chainStageEl(stage, isCurrent, isDone){
  var row = document.createElement("div");
  row.className = "evo-stage" + (isDone ? " done" : " locked") + (isCurrent ? " current" : "");
  var art = document.createElement("span");
  art.className = "es-art";
  var url = imgUrl(stage.dex);
  if (url){
    var img = document.createElement("img");
    img.alt = "";
    img.src = url;
    img.addEventListener("error", function(){
      img.style.display = "none";
      emo.style.display = "block";
    });
    art.appendChild(img);
  }
  var emo = document.createElement("span");
  emo.className = "es-emoji";
  emo.textContent = stage.emoji || "⭐";
  emo.style.display = url ? "none" : "block";
  art.appendChild(emo);
  row.appendChild(art);
  var info = document.createElement("div");
  info.className = "es-info";
  var name = document.createElement("div");
  name.className = "es-name";
  name.textContent = enName(stage.dex) || stage.name;
  info.appendChild(name);
  if (isCurrent){
    var tag = document.createElement("div");
    tag.className = "es-tag";
    tag.textContent = PM.t("modal.currentForm");
    info.appendChild(tag);
  }
  row.appendChild(info);
  return row;
}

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

  // image with emoji fallback, on top of the 3D layer
  var img = document.getElementById("modalImg");
  img.onerror = function(){ img.style.display="none"; document.getElementById("modalEmoji").style.display="block"; };
  img.style.display = "block";
  document.getElementById("modalEmoji").style.display = "none";
  img.src = imgUrl(st.dex);
  mountCatchViewer(st.dex, st.name);

  // English-only info (AND-38): name, rarity, properties, evolution chain.
  document.getElementById("modalName").textContent = enName(st.dex) || st.name;
  document.getElementById("modalStars").textContent = starsStr(stars) + "  (" + stars + "/5)";
  document.getElementById("modalAbility").textContent = "⚡ " + (st.ability || "");

  // Evolution chain: small images, english names, current-form marker.
  var chainEl = document.getElementById("modalChain");
  while (chainEl.firstChild) chainEl.removeChild(chainEl.firstChild);
  p.stages.forEach(function(s, i){
    chainEl.appendChild(chainStageEl(s, i === newStage, i <= newStage));
  });

  var evoEl = document.getElementById("modalEvo");
  if (cur === -1){
    evoEl.textContent = PM.t("modal.newPokemon");
  } else if (newStage < p.stages.length - 1){
    evoEl.textContent = PM.t("modal.nextForm", { name: enName(p.stages[newStage + 1].dex) || p.stages[newStage + 1].name });
  } else {
    evoEl.textContent = PM.t("modal.strongestForm");
  }
  document.getElementById("overlay").classList.add("active");
  PM.sessionUI.onCatch(st.name, st.dex);
  if (PM && PM.emit) PM.emit("catch:done", { evolved: evolved });
  saveGame();
  refreshStrip(cur === -1 ? p.id : null);
}

function showCollectionComplete(){
  // The trophy is a plain emoji: no model, and any viewer left from a previous
  // catch is unmounted so the modal never shows a stale model.
  unmountCatchViewer();
  var img = document.getElementById("modalImg");
  img.style.display = "none";
  var emo = document.getElementById("modalEmoji");
  emo.style.display = "block";
  emo.textContent = "🏆";
  document.getElementById("modalName").textContent = PM.t("modal.completeTitle");
  document.getElementById("modalStars").textContent = PM.t("modal.complete");
  document.getElementById("modalAbility").textContent = "";
  var chainEl = document.getElementById("modalChain");
  while (chainEl.firstChild) chainEl.removeChild(chainEl.firstChild);
  var evoEl = document.getElementById("modalEvo");
  evoEl.textContent = PM.t("modal.completeNote");
  document.getElementById("overlay").classList.add("active");
}

function closeModal(){
  unmountCatchViewer();
  document.getElementById("overlay").classList.remove("active");
  if (PM.sessionUI.active()) { PM.sessionUI.afterCatch(); return; }
  newQuestion();
}
function closeModalOpenCatalog(){
  unmountCatchViewer();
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
}

// Big picture above the question (pre-readers can answer from the picture).
function renderPromptEmoji(emoji){
  var el = document.getElementById("questionEmoji");
  if (!el) return;
  if (emoji){ el.textContent = emoji; el.style.display = "block"; }
  else { el.textContent = ""; el.style.display = "none"; }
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
