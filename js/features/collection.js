window.PM = window.PM || {};
(function(P){
  if (P.collection) return;
  function R(){ return (P.data && P.data.pokemon) ? P.data.pokemon : []; }
  function cur(c, id){ var v = c[id]; return v === undefined ? -1 : v; }
  function open(c, p){ return cur(c, p.id) < p.stages.length - 1; }
  function stars(s){ return Math.min(5, 1 + s); }
  function pick(c, rnd){
    var a = R().filter(function(p){ return open(c, p); }).map(function(p){ return p.id; });
    if (!a.length) return null;
    var r = (typeof rnd === "function") ? rnd() : Math.random();
    var i = Math.floor(r * a.length);
    if (i < 0 || i >= a.length) i = 0;
    return a[i];
  }
  function award(state){
    state = state || {};
    var c = state.collection || {}, id = pick(c, state.rnd);
    if (id === null) return null;
    var l = R(), p = null;
    for (var i = 0; i < l.length; i++) if (l[i].id === id){ p = l[i]; break; }
    var s = cur(c, p.id), n = (s === -1) ? 0 : s + 1;
    c[p.id] = n;
    return { pokemonId: p.id, stageIndex: n, evolved: s !== -1, stars: stars(n) };
  }
  var A = { mode: "lazy", maxImageWidth: 220, maxImageHeight: 220, fallbackError: true };
  P.collection = {
    starsFor: stars,
    isComplete: function(c){
      var l = R();
      for (var i = 0; i < l.length; i++) if (open(c, l[i])) return false;
      return true;
    },
    pickNext: pick,
    award: award,
    getLoadingConfig: function(){ return A; }
  };
})(window.PM);
