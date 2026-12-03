/* ============ WEEKLY STREAK (E03) ============
   Pure logic, no DOM, so unit tests run in Node. All dates are local calendar
   day keys "YYYY-MM-DD" (see PM.session.dayKey). Calendar arithmetic is done on
   the key itself with Date.UTC, so DST changes never shift a day.
   Week = Monday to Sunday. Weekly goal = 4 days.
   Pause rule (assumption, see Task.md E03 notes): if exactly one day of the
   current week is past and unplayed, that day is covered by the free pause day.
   Two or more missed days: no pause applies. Nothing here ever goes negative.
   Stored per profile as stats.days (sorted, unique, at most MAX_DAYS keys). */
window.PM = window.PM || {};
(function(P){
  var WEEK_DAYS = 7;
  var GOAL = 4;
  var MAX_DAYS = 60;
  var KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

  // "YYYY-MM-DD" -> {y, m, d} if it is a real calendar date, else null.
  function parseKey(key){
    if (typeof key !== "string") return null;
    var mt = KEY_RE.exec(key);
    if (!mt) return null;
    var y = Number(mt[1]), m = Number(mt[2]), d = Number(mt[3]);
    var t = new Date(Date.UTC(y, m - 1, d));
    if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null;
    return { y: y, m: m, d: d };
  }

  function p2(n){ return (n < 10 ? "0" : "") + n; }

  // Key shifted by n calendar days (n may be negative).
  function addDays(key, n){
    var p = parseKey(key);
    if (!p) return "";
    var t = new Date(Date.UTC(p.y, p.m - 1, p.d + n));
    return t.getUTCFullYear() + "-" + p2(t.getUTCMonth() + 1) + "-" + p2(t.getUTCDate());
  }

  // Monday key of the week that contains `key`.
  function weekStart(key){
    var p = parseKey(key);
    if (!p) return "";
    var dow = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay(); // 0 = Sunday
    return addDays(key, -((dow + 6) % 7));
  }

  // Keeps only valid, unique day keys, sorted, the newest MAX_DAYS.
  function cleanDays(list){
    if (!Array.isArray(list)) return [];
    var seen = {};
    var out = [];
    list.forEach(function(k){
      if (parseKey(k) && !seen[k]){
        seen[k] = true;
        out.push(k);
      }
    });
    out.sort();
    return out.length > MAX_DAYS ? out.slice(out.length - MAX_DAYS) : out;
  }

  // Stored list plus one played day (no-op on an invalid key).
  function addDay(list, key){
    var days = cleanDays(list);
    if (!parseKey(key)) return days;
    return cleanDays(days.concat([key]));
  }

  // The 7 cells of the Monday-start week containing `today`, plus the goal.
  // cell.state: "played" | "pause" | "today" | "empty" | "future".
  function weekView(list, today){
    var start = weekStart(today);
    var played = {};
    cleanDays(list).forEach(function(k){ played[k] = true; });
    var cells = [];
    var pastMissed = [];
    for (var i = 0; i < WEEK_DAYS; i++){
      var key = addDays(start, i);
      var state;
      if (played[key]) state = "played";
      else if (key > today) state = "future";
      else if (key === today) state = "today";
      else { state = "empty"; pastMissed.push(i); }
      cells.push({ key: key, state: state });
    }
    var pauseUsed = pastMissed.length === 1;
    if (pauseUsed) cells[pastMissed[0]].state = "pause";

    var playedCount = 0, covered = 0;
    cells.forEach(function(c){
      if (c.state === "played") playedCount++;
      if (c.state === "played" || c.state === "pause") covered++;
    });
    return {
      start: start,
      days: cells,
      played: playedCount,
      pauseUsed: pauseUsed,
      goal: GOAL,
      goalMet: covered >= GOAL
    };
  }

  P.streak = {
    WEEK_DAYS: WEEK_DAYS,
    GOAL: GOAL,
    MAX_DAYS: MAX_DAYS,
    parseKey: parseKey,
    addDays: addDays,
    weekStart: weekStart,
    cleanDays: cleanDays,
    addDay: addDay,
    weekView: weekView
  };
})(window.PM);
