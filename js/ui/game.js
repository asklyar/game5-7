/* ============ QUESTION GENERATION ============ */
function rnd(a,b){ return PM.rndInt(a, b); }

function newQuestion(){
  var keypad = document.getElementById("keypad");
  var answerArea = document.getElementById("answerArea");
  var enArea = document.getElementById("englishArea");
  var label = document.querySelector("#game .question-label");
  document.getElementById("feedback").textContent = "";
  document.getElementById("feedback").className = "feedback";
  renderPromptEmoji(null);
  renderHint(null);

  if (MODE === "en"){
    keypad.style.display = "none";
    answerArea.style.display = "none";
    enArea.style.display = "block";
    if (label) label.textContent = PM.t("game.question.en");
    newEnglishQuestion();
    return;
  }

  if (MODE === "nature"){
    keypad.style.display = "none";
    answerArea.style.display = "none";
    enArea.style.display = "block";
    if (label) label.textContent = PM.t("game.question.nature");
    newChoiceQuestion("nature", 0);
    return;
  }

  if (MODE === "ukr"){
    keypad.style.display = "none";
    answerArea.style.display = "none";
    enArea.style.display = "block";
    if (label) label.textContent = PM.t("game.question.ukr");
    newChoiceQuestion("ukr", 0);
    return;
  }

  // math mode
  keypad.style.display = "grid";
  answerArea.style.display = "block";
  enArea.style.display = "none";
  if (label) label.textContent = PM.t("game.question.math");
  inputStr = "";
  renderMathQuestion();
  renderAnswer();
}

function renderMathQuestion(){
  var text, correct;
  if (LEVEL === 5){
    // grade 0: ask the skill registry instead of computing the question
    // inline (T16).
    var item = PM.skills.next('math.add20', { tier: 0 });
    text = item.prompt.text;
    correct = item.answer;
  } else {
    // grade 2 (T17): ask the skill registry for math.addsub60 and math.times10.
    // passing ['math.addsub60', 'math.addsub60', 'math.times10'] preserves
    // the 1/3 add, 1/3 sub, 1/3 multiplication distribution.
    var item = PM.skills.next(['math.addsub60', 'math.addsub60', 'math.times10'], { tier: 0 });
    text = item.prompt.text;
    correct = item.answer;
  }
  question = { text: text, correct: correct };
  if (PM.noRepeat.check(question, 'math')) {
    renderQuestion();
    PM.noRepeat.record(question, 'math');
  } else {
    renderMathQuestion();
  }
}

function renderQuestion(){
  document.getElementById("question").textContent = question.text;
}

/* ============ ENGLISH QUESTION ============ */
function newEnglishQuestion(){
  var skillId = (LEVEL === 5) ? 'eng.vocab.g0' : 'eng.vocab.g2';
  var item = PM.skills.next(skillId, { tier: 0 });
  var options = item.options.map(function(o){ return o.label; });

  question = { uk: item.prompt.text, en: item.answer, options: options };
  if (PM.noRepeat.check(question, 'en')) {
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
    catchPokemon();
  } else {
    for (var k=0;k<buttons.length;k++){
      if (buttons[k].textContent === opt.toUpperCase()) buttons[k].classList.add("wrong");
    }
    fb(PM.t("game.retry"), "bad");
    if (PM && PM.emit) PM.emit("answer:wrong");
  }
}

/* ============ KEYPAD ============ */
function pressKey(d){
  if (inputStr.length >= 3) return;       // results max 3 digits (e.g. 10×10=100)
  inputStr += d;
  renderAnswer();
}
function delKey(){
  if (inputStr.length === 0) return;
  inputStr = inputStr.slice(0, -1);
  renderAnswer();
}
function clearKey(){
  inputStr = "";
  renderAnswer();
}
function renderAnswer(){
  var el = document.getElementById("answerArea");
  if (inputStr === ""){ el.textContent = "?"; el.classList.add("empty"); }
  else { el.textContent = inputStr; el.classList.remove("empty"); }
}

/* ============ CHECK ============ */
function checkAnswer(){
  if (inputStr === ""){
    fb(PM.t("game.pickAnswer"), "bad");
    return;
  }
  var val = parseInt(inputStr, 10);
  var fbEl = document.getElementById("feedback");
  if (val === question.correct){
    fb(PM.t("game.praise"), "good");
    if (PM && PM.emit) PM.emit("answer:correct");
    score++;
    caught++;
    updateStats();
    catchPokemon();
  } else {
    fb(PM.t("game.retry"), "bad");
    if (PM && PM.emit) PM.emit("answer:wrong");
    // do not advance, let child retry
  }
}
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
  newQuestion();
}
function closeModalOpenCatalog(){
  document.getElementById("overlay").classList.remove("active");
  openCatalog();
}


/* ============ NATURE QUESTION (R02) ============
   Choice question drawn from the nature skills of the current grade.
   Wrong answer: gentle retry, nothing is lost. Correct: normal catch flow. */
var NATURE_MAX_TRIES = 10;  // bounded re-roll when no-repeat keeps matching
var CHOICE_BUCKET = { nature: "nat", ukr: "ukr" };  // no-repeat history per subject

// Shared choice-question flow for every subject that uses skills with
// 'choice' items (Nature R02, Ukrainian R08).
function newChoiceQuestion(subject, tries){
  var ids = PM.skills.list({ subject: subject, grade: gradeForLevel(LEVEL) })
    .map(function(s){ return s.id; });
  var item = PM.skills.next(ids, { tier: 0 });
  var bucket = CHOICE_BUCKET[subject];
  if (tries < NATURE_MAX_TRIES && !PM.noRepeat.check({ key: item.key }, bucket)) {
    return newChoiceQuestion(subject, tries + 1);
  }
  PM.noRepeat.record({ key: item.key }, bucket);
  question = { key: item.key, answer: item.answer };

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
  if (label === question.answer){
    var buttons = document.getElementById("enOptions").querySelectorAll(".en-option");
    for (var i = 0; i < buttons.length; i++) buttons[i].onclick = null;
    btn.classList.add("correct");
    fb(PM.t("game.praise"), "good");
    if (PM && PM.emit) PM.emit("answer:correct");
    score++;
    caught++;
    updateStats();
    catchPokemon();
  } else {
    btn.classList.add("wrong");
    fb(PM.t("game.retry"), "bad");
    if (PM && PM.emit) PM.emit("answer:wrong");
  }
}
