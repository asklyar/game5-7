/* ============ QUESTION FLOW (R10) ============
   Every subject (math, Ukrainian, Nature, English) shows the same thing:
   the question text, an optional hint, and exactly 4 answer buttons in 2 columns. */
function rnd(a,b){ return PM.rndInt(a, b); }

function newQuestion(){
  document.getElementById("feedback").textContent = "";
  document.getElementById("feedback").className = "feedback";
  renderPromptEmoji(null);
  renderHint(null);
  document.getElementById("englishArea").style.display = "block";

  // In a daily session (E01) the subject comes from the session plan.
  var subject = (MODE === "session") ? PM.sessionUI.currentSubject() : MODE;
  if (subject === "en"){ newEnglishQuestion(); return; }
  if (subject === "nature"){ newChoiceQuestion("nature", 0); return; }
  if (subject === "ukr"){ newChoiceQuestion("ukr", 0); return; }
  newMathQuestion();
}

// Math: grade 0 uses math.add20; grade 2 uses math.addsub60 twice and math.times10 once.
function newMathQuestion(){
  var ids = (LEVEL === 5)
    ? ['math.add20']
    : ['math.addsub60', 'math.addsub60', 'math.times10'];
  newChoiceFromIds(ids, 'math', 0);
}

/* ============ ENGLISH QUESTION ============ */
function newEnglishQuestion(){
  var skillId = (LEVEL === 5) ? 'eng.vocab.g0' : 'eng.vocab.g2';
  var item = PM.skills.next(skillId, { tier: 0 });
  var options = item.options.map(function(o){ return o.label; });

  question = { uk: item.prompt.text, en: item.answer, options: options };
  var seenInSession = PM.sessionUI.isSeen("en", item.key);
  if (!seenInSession && PM.noRepeat.check(question, 'en')) {
    PM.sessionUI.markSeen("en", item.key);
    document.getElementById("question").textContent = item.prompt.text;
    var box = document.getElementById("enOptions");
    box.innerHTML = "";
    for (var o=0;o<options.length;o++){
      var btn = document.createElement("button");
      btn.className = "en-option";
      btn.textContent = options[o];
      (function(opt){
        btn.onclick = function(){ checkEnglish(opt); };
      })(options[o]);
      box.appendChild(btn);
    }
    PM.noRepeat.record(question, 'en');
  } else {
    newEnglishQuestion();
  }
}

function checkEnglish(opt){
  var fbEl = document.getElementById("feedback");
  var buttons = document.getElementById("enOptions").querySelectorAll(".en-option");
  if (opt === question.en){
    for (var i=0;i<buttons.length;i++){
      if (buttons[i].textContent === question.en.toUpperCase()) buttons[i].classList.add("correct");
      buttons[i].onclick = null;
    }
    fb(PM.t("game.praise"), "good");
    if (PM && PM.emit) PM.emit("answer:correct");
    score++;
    caught++;
    updateStats();
    PM.sessionUI.onCorrect();
    catchPokemon();
  } else {
    PM.sessionUI.onWrong();
    for (var k=0;k<buttons.length;k++){
      if (buttons[k].textContent === opt.toUpperCase()) buttons[k].classList.add("wrong");
    }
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
  document.getElementById("modalName").textContent = st.name;
  document.getElementById("modalStars").textContent = starsStr(stars) + "  (" + stars + "/5)";
  document.getElementById("modalAbility").textContent = "⚡ " + (st.ability || "");

  var evoEl = document.getElementById("modalEvo");
  if (cur === -1){
    evoEl.textContent = PM.t("modal.newPokemon");
    evoEl.style.color = "#2e8b2e";
  } else {
    evoEl.textContent = PM.t("modal.evolution", { from: stageOf(p, cur).name, to: st.name });
    evoEl.style.color = "#c0392b";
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
  evoEl.style.color = "#2e8b2e";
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
  renderHint(item.hint);
  document.getElementById("question").textContent = item.prompt.text;
  var box = document.getElementById("enOptions");
  box.innerHTML = "";
  item.options.forEach(function(o){
    var btn = document.createElement("button");
    btn.className = "en-option";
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

// Hint: optional per question. Shown only when the "hints" setting is on.
// item.hint is {key} where key is a strings.js key; the text is looked up at click time.
function renderHint(hint){
  var btn = document.getElementById("hintBtn");
  var text = document.getElementById("hintText");
  if (!btn || !text) return;
  text.textContent = "";
  text.style.display = "none";
  var on = !PM.settings || PM.settings.get("hints") !== false;
  var key = (hint && hint.key) ? hint.key : "";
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
    catchPokemon();
  } else {
    PM.sessionUI.onWrong();
    btn.classList.add("wrong");
    fb(PM.t("game.retry"), "bad");
    if (PM && PM.emit) PM.emit("answer:wrong");
  }
}
