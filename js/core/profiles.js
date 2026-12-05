/* ============ PER-KID PROFILES (E04) ============
   Local only. Nothing leaves the device.
   pokemath_profiles = { version:1, order:[id..], active:id|null, migrated:bool }
   pokemath_p_<id>   = { name, avatar, grade:0|1|2|3, collection, order, score, caught, stats }
   order = caught Pokémon ids in catch order (oldest first); used by the caught strip (E11).
   Legacy keys pokemath_profile_g0 / _g2 are never modified (rollback safety).
   Depends on PM.store (js/core/store.js). No DOM access, so unit tests run in Node. */
window.PM = window.PM || {};
(function(P){
  var VERSION = 1;
  var MAX = 4;
  var NAME_MAX = 12;
  var ID_RE = /^[a-z0-9]{1,24}$/;
  var POKE_RE = /^[a-z0-9-]{1,40}$/;
  var SUBJECTS = ["math", "ukr", "nature", "en"];  // same keys as PM.session.SUBJECTS
  var GRADES = [0, 1, 2, 3];  // school grades in the game (0 = age 5 ... 3 = age 9)
  var AVATARS = ["🦊", "🐸", "🐼", "🦁", "🐯", "🐨", "🐵", "🦄"];

  function isObj(v){ return v !== null && typeof v === "object" && !Array.isArray(v); }

  // Visible name: no control characters or angle brackets, single spaces,
  // at most `max` code points. Returns "" when nothing usable is left.
  // Kid input is capped at NAME_MAX in create(); stored names get a wider
  // cap so the migrated labels (e.g. the 0-grade label) are never cut.
  var STORED_NAME_MAX = 40;
  function sanitizeName(raw, max){
    if (typeof raw !== "string") return "";
    var s = raw.replace(/[\u0000-\u001F\u007F-\u009F<>]/g, " ").replace(/\s+/g, " ").trim();
    return Array.from(s).slice(0, max || NAME_MAX).join("").trim();
  }

  function cleanCollection(c){
    var out = {};
    if (!isObj(c)) return out;
    Object.keys(c).forEach(function(id){
      var v = c[id];
      if (POKE_RE.test(id) && typeof v === "number" && isFinite(v) && v >= 0 && v <= 20 && Math.floor(v) === v){
        out[id] = v;
      }
    });
    return out;
  }

  // Catch order: ids as strings, de-duplicated, capped. Unknown ids are
  // dropped later by the strip, which knows the catalogue.
  var ORDER_MAX = 500;
  function cleanOrder(o){
    var out = [];
    if (!Array.isArray(o)) return out;
    for (var i = 0; i < o.length && out.length < ORDER_MAX; i++){
      var id = o[i];
      if (typeof id === "string" && POKE_RE.test(id) && out.indexOf(id) === -1) out.push(id);
    }
    return out;
  }

  // Last played subject (U01): unknown values fall back to Math.
  function cleanSubject(s){ return SUBJECTS.indexOf(s) >= 0 ? s : "math"; }

  function count(v){
    return (typeof v === "number" && isFinite(v) && v >= 0) ? Math.floor(v) : 0;
  }

  // Returns a safe profile record or null when the stored shape is unusable.
  function normalizeRecord(r){
    if (!isObj(r)) return null;
    var name = sanitizeName(r.name, STORED_NAME_MAX);
    if (!name) return null;
    var avatar = AVATARS.indexOf(r.avatar) >= 0 ? r.avatar : AVATARS[0];
    var grade = (GRADES.indexOf(r.grade) >= 0) ? r.grade : 0;
    return {
      name: name,
      avatar: avatar,
      grade: grade,
      collection: cleanCollection(r.collection),
      order: cleanOrder(r.order),
      score: count(r.score),
      caught: count(r.caught),
      stats: isObj(r.stats) ? r.stats : {},
      lastSubject: cleanSubject(r.lastSubject)
    };
  }

  function emptyIndex(){
    return { version: VERSION, order: [], active: null, migrated: false };
  }

  function readRecord(id){
    if (typeof id !== "string" || !ID_RE.test(id)) return null;
    return normalizeRecord(P.store.get("p_" + id, null));
  }

  // Reads the index and drops anything corrupt: bad ids, duplicates,
  // missing or unusable records, and anything beyond MAX.
  function readIndex(){
    var raw = P.store.get("profiles", null);
    if (!isObj(raw) || !Array.isArray(raw.order)) return emptyIndex();
    var order = [];
    for (var i = 0; i < raw.order.length && order.length < MAX; i++){
      var id = raw.order[i];
      if (order.indexOf(id) !== -1) continue;
      if (readRecord(id)) order.push(id);
    }
    var active = (order.indexOf(raw.active) !== -1) ? raw.active : null;
    return { version: VERSION, order: order, active: active, migrated: raw.migrated === true };
  }

  function writeIndex(idx){
    P.store.set("profiles", {
      version: VERSION, order: idx.order, active: idx.active, migrated: idx.migrated
    });
  }

  function newId(){
    return "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function list(){
    var idx = readIndex();
    return idx.order.map(function(id){
      var r = readRecord(id);
      return { id: id, name: r.name, avatar: r.avatar, grade: r.grade };
    });
  }

  function get(id){
    var r = readRecord(id);
    return r ? { id: id, name: r.name, avatar: r.avatar, grade: r.grade,
                  collection: r.collection, order: r.order, score: r.score, caught: r.caught, stats: r.stats,
                  lastSubject: r.lastSubject } : null;
  }

  function activeId(){
    return readIndex().active;
  }

  function active(){
    var id = activeId();
    return id ? get(id) : null;
  }

  // opts: { name, avatar, grade }. Returns {ok:true,id} or {ok:false,reason}.
  function create(opts){
    opts = opts || {};
    var idx = readIndex();
    if (idx.order.length >= MAX) return { ok: false, reason: "full" };
    var name = sanitizeName(opts.name);
    if (!name) return { ok: false, reason: "name" };
    if (AVATARS.indexOf(opts.avatar) === -1) return { ok: false, reason: "avatar" };
    if (GRADES.indexOf(opts.grade) < 0) return { ok: false, reason: "grade" };

    var id = newId();
    while (idx.order.indexOf(id) !== -1) id = newId();
    P.store.set("p_" + id, {
      name: name, avatar: opts.avatar, grade: opts.grade,
      collection: {}, order: [], score: 0, caught: 0, stats: {}
    });
    idx.order.push(id);
    idx.active = id;
    writeIndex(idx);
    return { ok: true, id: id };
  }

  function setActive(id){
    var idx = readIndex();
    if (idx.order.indexOf(id) === -1) return false;
    idx.active = id;
    writeIndex(idx);
    return true;
  }

  // Merges game progress into the active profile. Returns false if none.
  function saveActive(data){
    var id = activeId();
    if (!id) return false;
    var r = readRecord(id);
    if (!r) return false;
    data = isObj(data) ? data : {};
    P.store.set("p_" + id, {
      name: r.name, avatar: r.avatar, grade: r.grade,
      collection: cleanCollection(data.collection !== undefined ? data.collection : r.collection),
      order: cleanOrder(data.order !== undefined ? data.order : r.order),
      score: count(data.score !== undefined ? data.score : r.score),
      caught: count(data.caught !== undefined ? data.caught : r.caught),
      stats: isObj(data.stats) ? data.stats : r.stats,
      lastSubject: cleanSubject(data.lastSubject !== undefined ? data.lastSubject : r.lastSubject)
    });
    return true;
  }

  // One-time import of the old per-grade saves into profiles.
  // labels: { g0: "...", g2: "..." } (display names, passed in from strings).
  // Old keys are left untouched. Returns the number of profiles created.
  function migrate(labels){
    var idx = readIndex();
    if (idx.migrated) return 0;
    labels = isObj(labels) ? labels : {};
    var created = 0;
    [[0, "profile_g0", labels.g0], [2, "profile_g2", labels.g2]].forEach(function(entry){
      if (idx.order.length >= MAX) return;
      var legacy = P.store.get(entry[1], null);
      var r = normalizeRecord({
        name: entry[2] || ("Grade " + entry[0]),
        avatar: AVATARS[entry[0] === 0 ? 0 : 1],
        grade: entry[0],
        collection: isObj(legacy) ? legacy.collection : {},
        order: [],
        score: isObj(legacy) ? legacy.score : 0,
        caught: isObj(legacy) ? legacy.caught : 0
      });
      if (!isObj(legacy) || !r) return;
      var id = newId();
      while (idx.order.indexOf(id) !== -1) id = newId();
      P.store.set("p_" + id, r);
      idx.order.push(id);
      if (!idx.active) idx.active = id;
      created++;
    });
    idx.migrated = true;
    writeIndex(idx);
    return created;
  }

  P.profiles = {
    MAX: MAX,
    NAME_MAX: NAME_MAX,
    AVATARS: AVATARS.slice(),
    sanitizeName: sanitizeName,
    list: list,
    get: get,
    activeId: activeId,
    active: active,
    create: create,
    setActive: setActive,
    saveActive: saveActive,
    migrate: migrate
  };
})(window.PM);
