/* ============ DAILY SESSION UI (E01) ============
   Menu start button and size picker, progress dots on the game screen, and the
   two end screens: catch reveal (#sessionEnd), then the goodbye screen (#sessionBye).
   Question flow stays in js/ui/game.js, which calls the hooks below. Text is set
   with textContent only; the list of caught names is built with createElement. */
(function(){
  var P = window.PM;
  if (!P || !P.session) return;

  var state = null;  // running session, or null

  function $(id){ return document.getElementById(id); }

  function currentSize(){
    return P.session.normalizeSize(P.settings ? P.settings.get("sessionSize") : undefined);
  }

  // Weekly streak row (E03): 7 dots for this Monday-start week and a gentle line.
  // Built with createElement and textContent only.
  function renderWeek(){
    var box = $("weekStreak");
    if (!box || !P.streak) return;
    var kid = P.profiles ? P.profiles.active() : null;
    box.hidden = !kid;
    if (!kid) return;
    var today = P.session.dayKey(P.now());
    var view = P.streak.weekView(kid.stats ? kid.stats.days : null, today);
    $("weekTitle").textContent = P.t("streak.title", { n: view.played });
    var dots = $("weekDots");
    dots.innerHTML = "";
    dots.setAttribute("aria-label", P.t("streak.aria"));
    view.days.forEach(function(cell, i){
      var dot = document.createElement("span");
      dot.className = "week-dot " + cell.state;
      dot.textContent = P.t("streak.d" + i);
      dots.appendChild(dot);
    });
    $("weekLine").textContent = P.t(view.goalMet ? "streak.goalMet" : "streak.onWay", { goal: view.goal });
  }

  // Menu: marks the chosen session length (6, 8 or 10), then the weekly row.
  function refreshMenu(){
    renderWeek();
    var group = $("sessionSizeGroup");
    if (group) group.setAttribute("aria-label", P.t("session.sizeAria"));
    var size = currentSize();
    var buttons = document.querySelectorAll("[data-action='set-session-size']");
    for (var i = 0; i < buttons.length; i++){
      var on = Number(buttons[i].getAttribute("data-arg")) === size;
      buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
      buttons[i].classList.toggle("selected", on);
    }
  }

  function setSize(arg){
    if (P.settings) P.settings.set("sessionSize", P.session.normalizeSize(arg));
    refreshMenu();
  }

  // Progress dots: one per question, filled when answered. Not a timer.
  function renderDots(){
    var box = $("sessionDots");
    if (!box) return;
    box.innerHTML = "";
    if (!state){ box.hidden = true; return; }
    box.hidden = false;
    box.setAttribute("aria-label", P.t("session.progress", {
      n: Math.min(state.index + 1, state.size),
      total: state.size
    }));
    for (var i = 0; i < state.size; i++){
      var dot = document.createElement("span");
      dot.className = "session-dot" + (i < state.index ? " done" : (i === state.index ? " current" : ""));
      box.appendChild(dot);
    }
  }

  // Ends the session without stats (menu, catalog or a fresh start).
  function reset(){
    state = null;
    if (window.MODE === "session") window.MODE = "math";
    renderDots();
  }

  function start(){
    var kid = P.profiles ? P.profiles.active() : null;
    var grade = kid ? kid.grade : 0;
    state = P.session.create(currentSize(), P.session.SUBJECTS, P.rnd);
    window.LEVEL = (grade === 2) ? 7 : 5;
    window.MODE = "session";
    window.loadGame();
    window.updateLevelLabel();
    window.updateStats();
    window.show("game");
    window.refreshStrip(null);
    renderDots();
    window.newQuestion();
  }

  // Subject of the question on screen (used by newQuestion to pick a skill group).
  function currentSubject(){
    return P.session.current(state) || "math";
  }

  function isSeen(subject, key){ return P.session.isSeen(state, subject, key); }
  function markSeen(subject, key){ P.session.markSeen(state, subject, key); }
  function onWrong(){ P.session.answerWrong(state); }
  function onCorrect(){
    P.session.answerRight(state);
    renderDots();
  }
  function onCatch(name, dex){ P.session.noteCatch(state, name, dex); }

  // Called when the catch popup closes during a session.
  function afterCatch(){
    if (P.session.isDone(state)) finish();
    else window.newQuestion();
  }

  function renderEnd(result){
    var correct = $("sessionEndCorrect");
    var caught = $("sessionEndCaught");
    var list = $("sessionEndList");
    correct.textContent = P.t("session.endCorrect", { correct: result.correct, total: result.total });
    caught.textContent = result.caught.length
      ? P.t("session.endCaught", { caught: result.caught.length })
      : "";
    list.innerHTML = "";
    result.caught.forEach(function(c){
      var li = document.createElement("li");
      li.textContent = c.name;
      list.appendChild(li);
    });
  }

  function finish(){
    var kid = P.profiles ? P.profiles.active() : null;
    var result = P.session.summary(state);
    if (kid){
      var dk = P.session.dayKey(P.now());
      var stats = P.session.applyStats(kid.stats, state, dk);
      stats.days = P.streak ? P.streak.addDay(kid.stats ? kid.stats.days : null, dk) : [];
      P.profiles.saveActive({ stats: stats });
    }
    reset();
    refreshMenu();
    renderEnd(result);
    window.show("sessionEnd");
  }

  P.sessionUI = {
    refreshMenu: refreshMenu,
    setSize: setSize,
    start: start,
    abort: reset,
    active: function(){ return !!state; },
    currentSubject: currentSubject,
    isSeen: isSeen,
    markSeen: markSeen,
    onWrong: onWrong,
    onCorrect: onCorrect,
    onCatch: onCatch,
    afterCatch: afterCatch
  };

  refreshMenu();
})();
