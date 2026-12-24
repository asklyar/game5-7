window.PM = window.PM || {};
(function (P) {
  var SIZES = [6, 8, 10];
  var DEFAULT_SIZE = 8;
  var SUBJECTS = ["math", "ukr", "nature", "en"];
  var SHUFFLE_TRIES = 200;
  var DEFAULT_SUBJECT = "math";
  function levelForGrade(grade) {
    var g = Number(grade);
    return (g >= 1 && g <= 3) ? 5 + g : 5;
  }
  function gradeForLevel(level) {
    var l = Number(level);
    return (l >= 5 && l <= 8) ? l - 5 : 0;
  }
  function normalizeSubject(s) { return SUBJECTS.indexOf(s) >= 0 ? s : DEFAULT_SUBJECT; }
  function normalizeSize(n) {
    var v = Number(n);
    return SIZES.indexOf(v) >= 0 ? v : DEFAULT_SIZE;
  }
  function randomFn(rnd) { return typeof rnd === "function" ? rnd : Math.random; }
  function shuffled(list, rnd) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }
  function hasNeighbours(list) {
    for (var i = 1; i < list.length; i++) {
      if (list[i] === list[i - 1]) return true;
    }
    return false;
  }
  function plan(size, subjects, rnd) {
    rnd = randomFn(rnd);
    var n = normalizeSize(size);
    var subs = (Array.isArray(subjects) && subjects.length) ? subjects.slice() : SUBJECTS.slice();
    var base = Math.floor(n / subs.length);
    var bag = [];
    subs.forEach(function (s) {
      for (var k = 0; k < base; k++) bag.push(s);
    });
    shuffled(subs, rnd).slice(0, n - bag.length).forEach(function (s) { bag.push(s); });
    var order = bag;
    if (subs.length === 1) return order;
    for (var a = 0; a < SHUFFLE_TRIES; a++) {
      order = shuffled(bag, rnd);
      if (!hasNeighbours(order)) break;
    }
    return order;
  }
  function create(size, subjects, rnd) {
    var n = normalizeSize(size);
    var r = randomFn(rnd);
    return {
      size: n,
      rnd: r,
      catchLeft: nextCatchGap(r),
      plan: plan(n, subjects, r),
      index: 0,
      missed: false,
      seen: {},
      asked: {},
      correct: {},
      caught: []
    };
  }
  function createFor(subject, size, rnd) {
    return create(size, [normalizeSubject(subject)], rnd);
  }
  var CATCH_GAP_MIN = 3, CATCH_GAP_MAX = 5;
  function nextCatchGap(rnd) {
    var r = randomFn(rnd)();
    return CATCH_GAP_MIN + Math.floor(r * (CATCH_GAP_MAX - CATCH_GAP_MIN + 1));
  }
  function catchDue(state, firstTry) {
    if (!state) return !!firstTry;
    if (!firstTry) return false;
    state.catchLeft = (state.catchLeft || 1) - 1;
    if (state.catchLeft > 0) return false;
    state.catchLeft = nextCatchGap(state.rnd);
    return true;
  }
  function current(state) {
    if (!state || state.index >= state.plan.length) return null;
    return state.plan[state.index];
  }
  function isDone(state) {
    return !!state && state.index >= state.size;
  }
  function seenId(subject, key) { return subject + ":" + String(key); }
  function isSeen(state, subject, key) {
    return !!state && state.seen[seenId(subject, key)] === true;
  }
  function markSeen(state, subject, key) {
    if (state) state.seen[seenId(subject, key)] = true;
  }
  function answerWrong(state) {
    if (state) state.missed = true;
  }
  function inc(map, key) {
    map[key] = (map[key] || 0) + 1;
  }
  function answerRight(state) {
    var subject = current(state);
    if (!subject) return;
    inc(state.asked, subject);
    if (!state.missed) inc(state.correct, subject);
    state.missed = false;
    state.index++;
  }
  function noteCatch(state, name, dex) {
    if (state) state.caught.push({ name: name, dex: dex });
  }
  function summary(state) {
    var correct = 0;
    SUBJECTS.forEach(function (s) { correct += state.correct[s] || 0; });
    return {
      total: state.size,
      answered: state.index,
      correct: correct,
      caught: state.caught.slice()
    };
  }
  function count(v) {
    return (typeof v === "number" && isFinite(v) && v >= 0) ? Math.floor(v) : 0;
  }
  function cleanCounts(map) {
    var out = {};
    var src = (map && typeof map === "object" && !Array.isArray(map)) ? map : {};
    SUBJECTS.forEach(function (s) { out[s] = count(src[s]); });
    return out;
  }
  function badgeView(stats, today) {
    var days = P.streak ? P.streak.cleanDays(stats ? stats.days : null) : [];
    return {
      earned: typeof today === "string" && days.indexOf(today) >= 0,
      count: days.length
    };
  }
  function applyStats(stats, state, date) {
    var s = (stats && typeof stats === "object" && !Array.isArray(stats)) ? stats : {};
    var asked = cleanCounts(s.asked);
    var correct = cleanCounts(s.correct);
    SUBJECTS.forEach(function (sub) {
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
  function dayKey(ms) {
    var d = new Date(ms);
    function p2(n) { return (n < 10 ? "0" : "") + n; }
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
