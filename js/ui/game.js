function rnd(a,b){ return PM.rndInt(a, b); }
var missedThisQuestion = false;
function newQuestion(){
  missedThisQuestion = false;
  document.getElementById("feedback").textContent = "";
  document.getElementById("feedback").className = "feedback";
  renderPromptEmoji(null);
  document.getElementById("englishArea").style.display = "block";
  var subject = (MODE === "session") ? PM.sessionUI.currentSubject() : MODE;
  if (subject === "en"){ newEnglishQuestion(); return; }
  if (subject === "nature"){ newChoiceQuestion("nature", 0); return; }
  if (subject === "ukr"){ newChoiceQuestion("ukr", 0); return; }
  newMathQuestion();
}
function newMathQuestion(){
  var ids;
  if (LEVEL <= 6) ids = ['math.add20'];
  else if (LEVEL === 7) ids = ['math.addsub60', 'math.addsub60', 'math.times10'];
  else ids = ['math.tables3', 'math.tables3', 'math.divide3'];
  newChoiceFromIds(ids, 'math', 0);
}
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
function fb(msg, cls){
  var el = document.getElementById("feedback");
  el.textContent = msg;
  el.className = "feedback " + cls;
}
function rewardCorrect(){
  if (PM.sessionUI.catchDue(!missedThisQuestion)) catchPokemon();
  else PM.sessionUI.afterNoCatch();
}
function starsFor(stageIndex){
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
PM.pokemonModal.setOnClose(function(){
  if (PM.sessionUI.active()) PM.sessionUI.afterCatch();
});
function catchPokemon(){
  var available = [];
  for (var i=0;i<POKEMON.length;i++){
    var p = POKEMON[i];
    var cur = (collection[p.id] === undefined) ? -1 : collection[p.id];
    if (cur < p.stages.length - 1) available.push(p.id);
  }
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
    newStage = cur + 1;
    evolved = (newStage > cur);
  }
  if (cur === -1){
    caughtOrder = PM.strip.orderIds(collection, POKEMON, caughtOrder);
    caughtOrder.push(p.id);
  }
  collection[p.id] = newStage;
  var st = stageOf(p, newStage);
  var opts = {};
  if (cur === -1) opts.evoNote = PM.t("modal.newPokemon");
  PM.pokemonModal.open(p.id, collection, POKEMON, opts);
  PM.sessionUI.onCatch(st.name, st.dex);
  if (PM && PM.emit) PM.emit("catch:done", { evolved: evolved });
  saveGame();
  refreshStrip(cur === -1 ? p.id : null);
}
function showCollectionComplete(){
  PM.pokemonModal.showTrophy();
}
function closeModal(){
  PM.pokemonModal.close();
}
function closeModalOpenCatalog(){
  if (PM.sessionUI) PM.sessionUI.abort();
  PM.pokemonModal.close();
  openCatalog();
}
var NATURE_MAX_TRIES = 10;
var CHOICE_BUCKET = { math: "math", nature: "nat", ukr: "ukr" };
function newChoiceQuestion(subject, tries){
  var ids = PM.skills.list({ subject: subject, grade: gradeForLevel(LEVEL) })
    .map(function(s){ return s.id; });
  newChoiceFromIds(ids, subject, tries);
}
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
