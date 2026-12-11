/* ============ SHARED POKÉMON MODAL (AND-40) ============
   One wide two-column modal used by both entry points, so the catch screen and
   the detail screen can never drift apart again:
   - the catch flow (a correct answer catches a Pokémon and reveals it here),
   - the detail flow (a tap on a caught icon in the strip or the catalog).
   Left column: large square 3D viewer. Right column: name, five-star rarity,
   properties and the evolution chain with a current-form marker.
   The 2D sprite layer stays on top of the 3D layer until the viewer's first
   "load" event, then fades out, so the modal is never empty while a heavy
   model loads. The DOM is touched only through createElement and textContent,
   never innerHTML. */
window.PM = window.PM || {};
(function(P){
  var OVERLAY_ID = "overlay";
  var lastFocus = null;
  var closeCallback = null;  // game-flow hook: advance the session when the modal closes

  function enName(dex){ return (P.data && P.data.nameEn) ? P.data.nameEn(dex) : ""; }
  function artUrl(dex){ return (P.data && P.data.artUrl) ? P.data.artUrl(dex) : ""; }

  // Same rule as the Pokédex and the strip: 1 star for the first form, +1 per evolution, max 5.
  function starsFor(stageIndex){ return Math.min(5, 1 + stageIndex); }
  function starsText(n){
    var s = "";
    for (var i = 0; i < 5; i++) s += (i < n ? "★" : "☆");
    return s;
  }

  // Detail data for one caught Pokémon, or null when it is not caught.
  // "Caught" uses the strip's rules (valid stage index in the saved collection).
  function model(collection, catalog, id){
    if (P.strip.orderIds(collection, catalog, [id]).indexOf(id) === -1) return null;
    var p = null;
    (catalog || []).forEach(function(x){ if (x.id === id) p = x; });
    if (!p) return null;
    var cur = collection[id];
    var stage = p.stages[cur];
    return {
      id: id,
      name: stage.name,
      en: enName(stage.dex),
      dex: stage.dex,
      emoji: stage.emoji || p.emoji || "⭐",
      stage: cur,
      total: p.stages.length,
      stars: starsFor(cur),
      ability: stage.ability || "",
      nextName: cur < p.stages.length - 1 ? p.stages[cur + 1].name : null,
      chain: p.stages.map(function(s, i){
        return {
          name: s.name,
          en: enName(s.dex),
          dex: s.dex,
          emoji: s.emoji || p.emoji || "⭐",
          ability: s.ability || "",
          stars: starsFor(i),
          done: i <= cur
        };
      })
    };
  }

  // One evolution-chain row: small sprite (emoji fallback) + english name.
  // The current form gets a .current marker (outline); future forms stay locked.
  function chainStageEl(stage, isCurrent, isDone){
    var row = document.createElement("div");
    row.className = "evo-stage" + (isDone ? " done" : " locked") + (isCurrent ? " current" : "");
    var art = document.createElement("span");
    art.className = "es-art";
    var url = artUrl(stage.dex);
    if (url){
      var img = document.createElement("img");
      img.alt = "";
      img.src = url;
      img.addEventListener("error", function(){
        img.style.display = "none";
        emo.style.display = "block";
      });
      art.appendChild(img);
    }
    var emo = document.createElement("span");
    emo.className = "es-emoji";
    emo.textContent = stage.emoji || "⭐";
    emo.style.display = url ? "none" : "block";
    art.appendChild(emo);
    row.appendChild(art);
    var info = document.createElement("div");
    info.className = "es-info";
    var name = document.createElement("div");
    name.className = "es-name";
    name.textContent = enName(stage.dex) || stage.name;
    info.appendChild(name);
    if (isCurrent){
      var tag = document.createElement("div");
      tag.className = "es-tag";
      tag.textContent = P.t("modal.currentForm");
      info.appendChild(tag);
    }
    row.appendChild(info);
    return row;
  }

  // Tear the 3D layer down: drop the src before detaching so the model stops
  // loading; listeners on the element are garbage-collected with it.
  function unmountViewer(){
    var wrap = document.getElementById("catchArt3d");
    if (!wrap) return;
    wrap.classList.remove("ready");
    var viewer = wrap.getElementsByTagName("model-viewer")[0];
    if (viewer){
      viewer.removeAttribute("src");
      wrap.removeChild(viewer);
    }
  }

  // Mount the 3D viewer under the sprite layer. The sprite stays on top and
  // visible while the model loads, then fades out on the viewer's first "load".
  function mountViewer(dex, name){
    unmountViewer();
    var wrap = document.getElementById("catchArt3d");
    if (!wrap) return;
    var viewer = P.model3d ? P.model3d.viewer(dex, name) : null;
    if (!viewer) return;
    wrap.appendChild(viewer);
    P.model3d.load().catch(function(){ /* vendor failed: the sprite stays */ });
    viewer.addEventListener("load", function(){ wrap.classList.add("ready"); });
  }

  // The sprite layer (2D image with emoji fallback) on top of the 3D layer.
  function fillSprite(m){
    var img = document.getElementById("modalImg");
    var emo = document.getElementById("modalEmoji");
    img.onerror = function(){ img.style.display = "none"; emo.style.display = "block"; };
    img.style.display = "block";
    emo.style.display = "none";
    emo.textContent = m.emoji || "⭐";
    img.src = artUrl(m.dex);
  }

  function fill(m, opts){
    fillSprite(m);
    mountViewer(m.dex, m.en || m.name);
    document.getElementById("modalName").textContent = m.en || m.name;
    document.getElementById("modalStars").textContent = starsText(m.stars) + "  (" + m.stars + "/5)";
    document.getElementById("modalAbility").textContent = "⚡ " + (m.ability || "");
    var chainEl = document.getElementById("modalChain");
    while (chainEl.firstChild) chainEl.removeChild(chainEl.firstChild);
    m.chain.forEach(function(s, i){
      chainEl.appendChild(chainStageEl(s, i === m.stage, i <= m.stage));
    });
    var evoEl = document.getElementById("modalEvo");
    evoEl.textContent = (opts && opts.evoNote) ? opts.evoNote :
      (m.nextName ? P.t("modal.nextForm", { name: m.nextName }) : P.t("modal.strongestForm"));
  }

  // Open the modal for a caught Pokémon. opts.evoNote (optional) overrides the
  // evolution note — the catch flow uses it to say "new Pokémon" on a first catch.
  function open(id, collection, catalog, opts){
    var m = model(collection, catalog, id);
    if (!m) return false;
    fill(m, opts);
    lastFocus = document.activeElement;
    document.getElementById(OVERLAY_ID).classList.add("active");
    // preventScroll: focusing the corner button must not scroll the modal.
    var closeBtn = document.querySelector("#overlay .close-btn");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
    return true;
  }

  // The trophy state: the whole collection is complete. No model, just the emoji.
  function showTrophy(){
    unmountViewer();
    var img = document.getElementById("modalImg");
    img.onerror = null;
    img.style.display = "none";
    var emo = document.getElementById("modalEmoji");
    emo.style.display = "block";
    emo.textContent = "🏆";
    document.getElementById("modalName").textContent = P.t("modal.completeTitle");
    document.getElementById("modalStars").textContent = P.t("modal.complete");
    document.getElementById("modalAbility").textContent = "";
    var chainEl = document.getElementById("modalChain");
    while (chainEl.firstChild) chainEl.removeChild(chainEl.firstChild);
    document.getElementById("modalEvo").textContent = P.t("modal.completeNote");
    lastFocus = document.activeElement;
    document.getElementById(OVERLAY_ID).classList.add("active");
    var closeBtn = document.querySelector("#overlay .close-btn");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function close(){
    if (!isOpen()) return;
    unmountViewer();
    document.getElementById(OVERLAY_ID).classList.remove("active");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
    if (closeCallback) closeCallback();
  }

  function isOpen(){
    var ov = document.getElementById(OVERLAY_ID);
    return !!ov && ov.classList.contains("active");
  }

  // Escape and a tap on the dark backdrop close the modal, exactly as the old
  // detail card did.
  if (typeof document !== "undefined" && document){
    document.addEventListener("keydown", function(e){
      if (e.key === "Escape") close();
    });
    var ov = document.getElementById(OVERLAY_ID);
    if (ov){
      ov.addEventListener("click", function(e){
        if (e.target === ov) close();
      });
    }
  }

  P.pokemonModal = {
    model: model,
    open: open,
    close: close,
    isOpen: isOpen,
    showTrophy: showTrophy,
    setOnClose: function(fn){ closeCallback = (typeof fn === "function") ? fn : null; }
  };
})(window.PM);
