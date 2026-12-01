/* ============ COLLECTION / REWARD LOGIC (T19) ============
   Pure functions for the catch + evolution reward. No DOM and no
   dependency on PM.rnd (the random source is injected), so they run
   under Node for unit tests. The Pokémon roster is read from
   PM.data.pokemon (js/data/pokemon.js) at call time.

   collection = { [pokemonId]: stageIndex }   // -1 / undefined = not caught

   PM.collection.starsFor(stage)          -> 1..5 stars for a stage index
   PM.collection.isComplete(collection)   -> true when nothing can evolve
   PM.collection.pickNext(collection, rnd) -> a catchable pokemon id, or null
   PM.collection.award(state)             -> {pokemonId, stageIndex, evolved, stars}
                                            (mutates state.collection) or null if complete
   state = { collection, rnd }  where rnd() -> [0,1)

   T24: Artwork loading defaults to lazy/async for performance.
*/
window.PM = window.PM || {};
(function(P){
  if (P.collection) return;

  // The roster of Pokémon families. Read at call time so tests can swap it.
  function roster(){
    return (P.data && P.data.pokemon) ? P.data.pokemon : [];
  }

  // Current stage of a Pokémon: -1 when it has never been caught.
  function currentStage(collection, id){
    var v = collection[id];
    return (v === undefined) ? -1 : v;
  }

  // 1 star for stage 0, +1 per evolution, capped at 5.
  function starsFor(stage){
    return Math.min(5, 1 + stage);
  }

  // True when every Pokémon has reached its strongest form.
  function isComplete(collection){
    var list = roster();
    for (var i = 0; i < list.length; i++){
      var p = list[i];
      if (currentStage(collection, p.id) < p.stages.length - 1) return false;
    }
    return true;
  }

  // Pick a Pokémon that can still evolve. Fully-evolved ones are never
  // selected. Returns null when the collection is complete.
  function pickNext(collection, rnd){
    var list = roster();
    var available = [];
    for (var i = 0; i < list.length; i++){
      var p = list[i];
      if (currentStage(collection, p.id) < p.stages.length - 1) available.push(p.id);
    }
    if (available.length === 0) return null;
    var r = (typeof rnd === "function") ? rnd() : Math.random();
    var idx = Math.floor(r * available.length);
    if (idx < 0 || idx >= available.length) idx = 0;
    return available[idx];
  }

  // Apply one catch to state.collection and describe the reward.
  // A first catch lands on stage 0; a repeat evolves to the next stage.
  // Returns null when the collection is already complete.
  function award(state){
    state = state || {};
    var collection = state.collection || {};
    var pickId = pickNext(collection, state.rnd);
    if (pickId === null) return null;   // collection complete
    var list = roster();
    var p = null;
    for (var i = 0; i < list.length; i++){
      if (list[i].id === pickId){ p = list[i]; break; }
    }
    var cur = currentStage(collection, p.id);
    var newStage = (cur === -1) ? 0 : cur + 1;
    collection[p.id] = newStage;
    return {
      pokemonId: p.id,
      stageIndex: newStage,
      evolved: cur !== -1,
      stars: starsFor(newStage)
    };
  }

  // T24: Artwork loading configuration (defaults to lazy/async)
  var ARTWORK_LOADING = {
    mode: 'lazy',  // 'lazy' or 'eager' - defaults to async loading
    maxImageWidth: 220,
    maxImageHeight: 220,
    fallbackError: true  // show emoji on image error
  };

  P.collection = {
    starsFor: starsFor,
    isComplete: isComplete,
    pickNext: pickNext,
    award: award,
    getLoadingConfig: function() { return ARTWORK_LOADING; }
  };
})(window.PM);
