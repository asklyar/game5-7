/* ============ DAILY SESSION (E01) ============
   Pure logic, no DOM, so unit tests run in Node.
   A session is a fixed number of questions (6, 8 or 10; default 8) spread evenly
   over the four subjects. A question key is asked at most once per session.
   Stats live in the active kid's profile record (`stats`):
     { sessions, lastDate (local YYYY-MM-DD), asked:{subject:n}, correct:{subject:n}, days:[keys] }
   `correct` counts answers right on the first try. `days` is the list of local day
   keys the badge (E02) and the weekly streak (E03) read. Nothing resets to zero and
   a missed day shows nothing. */
window.PM = window.PM || {};
(function(P){
  var SIZES = [6, 8, 10];
  var DEFAULT_SIZE = 8;
  var SUBJECTS = ["math", "ukr", "nature", "en"];
  var SHUFFLE_TRIES = 200;
  var DEFAULT_SUBJECT = "math";

  // Grade comes from the active profile: grade 0..3 -> LEVEL 5..8 (5 + grade).
  function levelForGrade(grade){
    var g = Number(grade);
    return (g >= 1 && g <= 3) ? 5 + g : 5;
  }
  function gradeForLevel(level){
    var l = Number(level);
    return (l >= 5 && l <= 8) ? l - 5 : 0;
  }

  // Unknown or missing subject falls back to Math.
  function normalizeSubject(s){ return SUBJECTS.indexOf(s) >= 0 ? s : DEFAULT_SUBJECT; }

  function normalizeSize(n){
    var v = Number(n);
    return SIZES.indexOf(v) >= 0 ? v : DEFAULT_SIZE;
  }

  function randomFn(rnd){ return typeof rnd === "function" ? rnd : Math.random; }

  function shuffled(list, rnd){
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--){
      var j = Math.floor(rnd() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  function hasNeighbours(list){
    for (var i = 1; i < list.length; i++){
      if (list[i] === list[i - 1]) return true;
    }
    return false;
  }

  // Subject for each question, in order. Counts differ by at most one.
  // Prefers an order with no subject twice in a row (bounded retries).
  function plan(size, subjects, rnd){
    rnd = randomFn(rnd);
    var n = normalizeSize(size);
    var subs = (Array.isArray(subjects) && subjects.length) ? subjects.slice() : SUBJECTS.slice();
    var base = Math.floor(n / subs.length);
    var bag = [];
    subs.forEach(function(s){
      for (var k = 0; k < base; k++) bag.push(s);
    });
    shuffled(subs, rnd).slice(0, n - bag.length).forEach(function(s){ bag.push(s); });

    var order = bag;
    if (subs.length === 1) return order;  // one subject: nothing to shuffle
    for (var a = 0; a < SHUFFLE_TRIES; a++){
      order = shuffled(bag, rnd);
      if (!hasNeighbours(order)) break;
    }
    return order;
  }

  // Fresh session state. Pass P.rnd for the seeded game, or any () => [0,1) in tests.
  function create(size, subjects, rnd){
    var n = normalizeSize(size);
    var r = randomFn(rnd);
    return {
      size: n,
      rnd: r,
      catchLeft: nextCatchGap(r),  // correct first-try answers until the next catch
      plan: plan(n, subjects, r),
      index: 0,        // questions answered correctly so far
      missed: false,   // a wrong try on the current question
      seen: {},        // "subject:key" -> true
      asked: {},       // subject -> answered questions
      correct: {},     // subject -> answered on the first try
      caught: []       // {name, dex} per catch, in order
    };
  }

  // U01: a session of one subject (the menu tile / "play" button).
  function createFor(subject, size, rnd){
    return create(size, [normalizeSubject(subject)], rnd);
  }

  // E-catch: a Pokémon is caught only after a random 3, 4 or 5 correct answers
  // given on the first try. Wrong-then-right answers never count and never catch.
  var CATCH_GAP_MIN = 3, CATCH_GAP_MAX = 5;
  function nextCatchGap(rnd){
    var r = randomFn(rnd)();
    return CATCH_GAP_MIN + Math.floor(r * (CATCH_GAP_MAX - CATCH_GAP_MIN + 1));
  }
  // Called once per correct answer. Returns true when this answer earns a catch.
  function catchDue(state, firstTry){
    if (!state) return !!firstTry;
    if (!firstTry) return false;
    state.catchLeft = (state.catchLeft || 1) - 1;
    if (state.catchLeft > 0) return false;
    state.catchLeft = nextCatchGap(state.rnd);
    return true;
  }

  function current(state){
    if (!state || state.index >= state.plan.length) return null;
    return state.plan[state.index];
  }

  function isDone(state){
    return !!state && state.index >= state.size;
  }

  function seenId(subject, key){ return subject + ":" + String(key); }

  function isSeen(state, subject, key){
    return !!state && state.seen[seenId(subject, key)] === true;
  }

  function markSeen(state, subject, key){
    if (state) state.seen[seenId(subject, key)] = true;
  }

  function answerWrong(state){
    if (state) state.missed = true;
  }

  function inc(map, key){
    map[key] = (map[key] || 0) + 1;
  }

  // The current question was answered correctly: move on.
  function answerRight(state){
    var subject = current(state);
    if (!subject) return;
    inc(state.asked, subject);
    if (!state.missed) inc(state.correct, subject);
    state.missed = false;
    state.index++;
  }

  function noteCatch(state, name, dex){
    if (state) state.caught.push({ name: name, dex: dex });
  }

  function summary(state){
    var correct = 0;
    SUBJECTS.forEach(function(s){ correct += state.correct[s] || 0; });
    return {
      total: state.size,
      answered: state.index,
      correct: correct,
      caught: state.caught.slice()
    };
  }

  function count(v){
    return (typeof v === "number" && isFinite(v) && v >= 0) ? Math.floor(v) : 0;
  }

  // Keeps only known subjects and sane numbers from a stored map.
  function cleanCounts(map){
    var out = {};
    var src = (map && typeof map === "object" && !Array.isArray(map)) ? map : {};
    SUBJECTS.forEach(function(s){ out[s] = count(src[s]); });
    return out;
  }

  // E02 daily badge: the days list from the stored stats, validated on read (the
  // same rules as the weekly streak: unique, sorted, capped, junk dropped), plus
  // whether today is already earned and how many days are on record. Pure, no DOM.
  function badgeView(stats, today){
    var days = P.streak ? P.streak.cleanDays(stats ? stats.days : null) : [];
    return {
      earned: typeof today === "string" && days.indexOf(today) >= 0,
      count: days.length
    };
  }

  // New stats object after one finished session. `date` is a local YYYY-MM-DD.
  function applyStats(stats, state, date){
    var s = (stats && typeof stats === "object" && !Array.isArray(stats)) ? stats : {};
    var asked = cleanCounts(s.asked);
    var correct = cleanCounts(s.correct);
    SUBJECTS.forEach(function(sub){
      asked[sub] += state.asked[sub] || 0;
      correct[sub] += state.correct[sub] || 0;
    });
    return {
      sessions: count(s.sessions) + 1,
      lastDate: (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) ? date : "",
      asked: asked,
      correct: correct
    };
  }

  // Local calendar day of a millisecond timestamp, as YYYY-MM-DD.
  function dayKey(ms){
    var d = new Date(ms);
    function p2(n){ return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
  }

  P.session = {
    SIZES: SIZES.slice(),
    DEFAULT_SIZE: DEFAULT_SIZE,
    DEFAULT_SUBJECT: DEFAULT_SUBJECT,
    levelForGrade: levelForGrade,
    gradeForLevel: gradeForLevel,
    normalizeSubject: normalizeSubject,
    createFor: createFor,
    SUBJECTS: SUBJECTS.slice(),
    normalizeSize: normalizeSize,
    plan: plan,
    create: create,
    current: current,
    isDone: isDone,
    isSeen: isSeen,
    markSeen: markSeen,
    answerWrong: answerWrong,
    answerRight: answerRight,
    catchDue: catchDue,
    nextCatchGap: nextCatchGap,
    noteCatch: noteCatch,
    summary: summary,
    applyStats: applyStats,
    badgeView: badgeView,
    dayKey: dayKey
  };
})(window.PM);
