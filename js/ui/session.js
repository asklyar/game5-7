/* ============ DAILY SESSION UI (E01) ============
   Menu start button and size picker, progress dots on the game screen, and the
   two end screens: catch reveal (#sessionEnd), then the goodbye screen (#sessionBye).
   Question flow stays in js/ui/game.js, which calls the hooks below. Text is set
   with textContent only; the list of caught names is built with createElement. */
(function(){
  var P = window.PM;
  if (!P || !P.session) return;

  var state = null;  // running session, or null
  var lastRun = null;  // {subject, level} of the latest session, for "again"

  function $(id){ return document.getElementById(id); }

  function currentSize(){
    return P.session.normalizeSize(P.settings ? P.settings.get("sessionSize") : undefined);
  }

  // Daily badge (E02): the medal plate on the menu. Today's key in the stored days
  // list earns the glow; the count line keeps the history. Built with textContent
  // only, like the weekly row.
  function renderBadge(){
    var box = $("dailyBadge");
    if (!box) return;
    var kid = P.profiles ? P.profiles.active() : null;
    box.hidden = !kid;
    if (!kid) return;
    var today = P.session.dayKey(P.now());
    var view = P.session.badgeView(kid.stats, today);
    box.classList.toggle("earned", view.earned);
    box.setAttribute("aria-label", P.t("badge.aria"));
    $("badgeLine").textContent = P.t(view.earned ? "badge.earned" : "badge.none", { n: view.count });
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

  // Menu (U01): subject tiles and the play button follow the active profile.
  // Grade 0..3 -> LEVEL 5..8; data-arg / data-testid carry the level.
  function refreshMenu(){
    renderBadge();
    renderWeek();
    var kid = P.profiles ? P.profiles.active() : null;
    var level = P.session.levelForGrade(kid ? kid.grade : 0);
    var last = P.session.normalizeSubject(kid ? kid.lastSubject : null);
    var tiles = document.querySelectorAll("#subjectGrid [data-subject]");
    for (var i = 0; i < tiles.length; i++){
      var subject = tiles[i].getAttribute("data-subject");
      tiles[i].setAttribute("data-arg", level + "," + subject);
      tiles[i].setAttribute("data-testid", "start-" + subject + "-" + level);
      tiles[i].classList.toggle("last", subject === last);
    }
    var play = $("playLast");
    if (play){
      play.setAttribute("data-arg", level + "," + last);
    }
  }

  // "Play": continue with the last played subject of the active kid (default Math).
  function playLast(){
    var kid = P.profiles ? P.profiles.active() : null;
    var level = P.session.levelForGrade(kid ? kid.grade : 0);
    start(kid ? kid.lastSubject : null, level);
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

  // Starts a session of one subject. level: 5..8 (grade 0..3); default from the profile.
  function start(subject, level){
    var kid = P.profiles ? P.profiles.active() : null;
    subject = P.session.normalizeSubject(subject);
    level = (Number(level) >= 5 && Number(level) <= 8) ? Number(level) : P.session.levelForGrade(kid ? kid.grade : 0);
    lastRun = { subject: subject, level: level };
    state = P.session.createFor(subject, currentSize(), P.rnd);
    window.LEVEL = level;
    window.MODE = "session";
    window.loadGame();
    if (kid) P.profiles.saveActive({ lastSubject: subject });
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

  // Catch cadence (random 3-5 first-try correct answers), see core/session.js.
  function catchDue(firstTry){ return P.session.catchDue(state, firstTry); }

  // A correct answer without a catch: short pause so the praise shows, then go on.
  function afterNoCatch(){
    var mine = state;
    if (!mine){ window.newQuestion(); return; }
    setTimeout(function(){
      if (state !== mine) return;  // menu or another session in between
      if (P.session.isDone(state)) finish();
      else window.newQuestion();
    }, 900);
  }

  // Called when the catch popup closes during a session.
  function afterCatch(){
    if (P.session.isDone(state)) finish();
    else window.newQuestion();
  }

  // "Again" button: a new session of the same subject.
  function again(){
    if (lastRun) start(lastRun.subject, lastRun.level);
    else playLast();
  }

  function renderEnd(result){
    var caught = $("sessionEndCaught");
    var list = $("sessionEndList");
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
    playLast: playLast,
    again: again,
    abort: reset,
    active: function(){ return !!state; },
    currentSubject: currentSubject,
    isSeen: isSeen,
    markSeen: markSeen,
    onWrong: onWrong,
    onCorrect: onCorrect,
    onCatch: onCatch,
    catchDue: catchDue,
    afterNoCatch: afterNoCatch,
    afterCatch: afterCatch
  };

  refreshMenu();
})();
