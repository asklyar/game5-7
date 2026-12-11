/* ============ SHARED POKÉMON MODAL (AND-40 / AND-41) ============
   One wide two-column modal used by both entry points, so the catch screen and
   the detail screen can never drift apart again:
   - the catch flow (a correct answer catches a Pokémon and reveals it here),
   - the detail flow (a tap on a caught icon in the strip or the catalog).
   Left column: large square 3D viewer. Right column: name, five-star rarity,
   properties and the evolution chain. Every stage of the chain is a button, so
   ANY form — caught or not — can be selected and viewed in 3D: tapping a stage
   swaps the viewer, the sprite layer and the info column to that form. The
   caught form keeps its "Current form" marker, distinct from the selection, and
   viewing a form never implies owning it.
   The 2D sprite layer stays on top of the 3D layer until the viewer's first
   "load" event, then fades out, so the modal is never empty while a heavy
   model loads. The DOM is touched only through createElement and textContent,
   never innerHTML. */
window.PM = window.PM || {};
(function(P){
  var OVERLAY_ID = "overlay";
  var lastFocus = null;
  var closeCallback = null;  // game-flow hook: advance the session when the modal closes

  // Module state for the open modal: the model data, the caught stage (the
  // .current marker), the selected stage (what the viewer and info column show)
  // and the mounted viewer. One viewer instance per modal: switching forms swaps
  // its src, it never recreates the element.
  var view = {
    m: null,       // model() output for the opened Pokémon
    caught: 0,     // caught stage index — the .current marker
    selected: 0,   // stage shown in the viewer and the info column
    note: null,    // opts.evoNote override from the open call
    wrap: null,    // #catchArt3d
    viewer: null   // the mounted <model-viewer>, or null
  };
  var stageEls = [];  // the built chain buttons, in chain order

  function enName(dex){ return (P.data && P.data.nameEn) ? P.data.nameEn(dex) : ""; }
  function artUrl(dex){ return (P.data && P.data.artUrl) ? P.data.artUrl(dex) : ""; }
  function modelUrl(dex){ return (P.data && P.data.modelUrl) ? P.data.modelUrl(dex) : ""; }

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

  // Pure: display data for one chain stage, so the info column, the sprite layer
  // and the viewer can never disagree about what "the selected form" is.
  function stageView(m, i){
    var chain = m.chain;
    var s = chain[i] || chain[0];
    var next = i + 1 < chain.length ? chain[i + 1] : null;
    return {
      name: s.en || s.name,
      stars: s.stars,
      ability: s.ability || "",
      emoji: s.emoji || "⭐",
      dex: s.dex,
      nextName: next ? (next.en || next.name) : null
    };
  }

  // The evolution note under the chain: "Next form: {name}" for the stage after
  // the selected one, or the "strongest form" note when the selected stage is
  // the last. The {name} is the english name, matching the info column.
  function evoNote(d){
    return d.nextName ? P.t("modal.nextForm", { name: d.nextName }) : P.t("modal.strongestForm");
  }

  // One evolution-chain row: a button with the stage's sprite (emoji fallback),
  // english name and a per-stage star row, plus a "Current form" tag on the
  // caught stage. Tapping any stage selects it; the caught form keeps its
  // .current marker and the tapped one gets .selected, so the two stay distinct.
  function chainStageEl(stage, i){
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "evo-stage";
    btn.setAttribute("aria-label", P.t("modal.viewForm", { name: stage.en || stage.name }));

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
    btn.appendChild(art);

    var info = document.createElement("span");
    info.className = "es-info";
    var name = document.createElement("span");
    name.className = "es-name";
    name.textContent = stage.en || stage.name;
    info.appendChild(name);
    var stars = document.createElement("span");
    stars.className = "es-stars";
    stars.textContent = starsText(stage.stars);
    info.appendChild(stars);
    if (i === view.caught){
      var tag = document.createElement("span");
      tag.className = "es-tag";
      tag.textContent = P.t("modal.currentForm");
      info.appendChild(tag);
    }
    btn.appendChild(info);

    btn.addEventListener("click", function(){ selectStage(i); });
    return btn;
  }

  // Rebuild the chain from the model data, then mark the caught (.current) and
  // selected stages.
  function renderChain(){
    var chainEl = document.getElementById("modalChain");
    while (chainEl.firstChild) chainEl.removeChild(chainEl.firstChild);
    stageEls = [];
    view.m.chain.forEach(function(s, i){
      var btn = chainStageEl(s, i);
      stageEls.push(btn);
      chainEl.appendChild(btn);
    });
    updateChainMarks();
  }

  // .current marks the caught form, .selected the one the viewer shows; the two
  // are always distinct, even when the selected stage is the caught one.
  function updateChainMarks(){
    stageEls.forEach(function(btn, i){
      btn.classList.toggle("current", i === view.caught);
      btn.classList.toggle("selected", i === view.selected);
      btn.setAttribute("aria-pressed", i === view.selected ? "true" : "false");
    });
  }

  // The sprite layer (2D image with emoji fallback) on top of the 3D layer,
  // keyed off the SELECTED stage.
  function fillSprite(d){
    var img = document.getElementById("modalImg");
    var emo = document.getElementById("modalEmoji");
    img.onerror = function(){ img.style.display = "none"; emo.style.display = "block"; };
    img.style.display = "block";
    emo.style.display = "none";
    emo.textContent = d.emoji || "⭐";
    img.src = artUrl(d.dex);
  }

  // The info column (name, stars, ability, evolution note), keyed off the
  // SELECTED stage.
  function fillInfo(d, note){
    document.getElementById("modalName").textContent = d.name;
    document.getElementById("modalStars").textContent = starsText(d.stars) + "  (" + d.stars + "/5)";
    document.getElementById("modalAbility").textContent = "⚡ " + d.ability;
    document.getElementById("modalEvo").textContent = note;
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
    view.viewer = null;
    view.wrap = null;
  }

  // Mount the 3D viewer under the sprite layer. The sprite stays on top and
  // visible while the model loads, then fades out on the viewer's first "load".
  function mountViewer(d){
    unmountViewer();
    var wrap = document.getElementById("catchArt3d");
    if (!wrap) return;
    var viewer = P.model3d ? P.model3d.viewer(d.dex, d.name) : null;
    if (!viewer) return;
    wrap.appendChild(viewer);
    view.viewer = viewer;
    view.wrap = wrap;
    P.model3d.load().catch(function(){ /* vendor failed: the sprite stays */ });
    viewer.addEventListener("load", function(){ wrap.classList.add("ready"); });
  }

  // Swap the mounted viewer to another form without remounting: one viewer
  // instance per modal, and the "load" listener on the element re-hides the
  // sprite layer when the new model finishes. A tap on the already-selected
  // stage is a no-op, so the sprite never gets stuck visible.
  function setViewerForm(d){
    if (!view.viewer || !view.wrap) return;
    var url = modelUrl(d.dex);
    if (!url || view.viewer.getAttribute("src") === url) return;
    view.wrap.classList.remove("ready");
    view.viewer.setAttribute("src", url);
    view.viewer.setAttribute("alt", P.t("detail.model3d.alt", { name: d.name }));
  }

  // Tap on a chain stage: the viewer, the sprite layer and the info column all
  // switch to that form. The chain is not rebuilt — only the marks move — so a
  // tap never loses focus mid-interaction.
  function selectStage(i){
    if (!view.m) return;
    var chain = view.m.chain;
    if (i < 0 || i >= chain.length) return;
    view.selected = i;
    updateChainMarks();
    var d = stageView(view.m, i);
    fillSprite(d);
    fillInfo(d, evoNote(d));
    setViewerForm(d);
  }

  function fill(m, opts){
    view.m = m;
    view.caught = m.stage;
    view.selected = m.stage;
    view.note = (opts && opts.evoNote) || null;
    var d = stageView(m, view.selected);
    fillSprite(d);
    fillInfo(d, view.note || evoNote(d));
    mountViewer(d);
    renderChain();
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
    view.m = null;
    view.caught = 0;
    view.selected = 0;
    view.note = null;
    stageEls = [];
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
    stageView: stageView,
    open: open,
    close: close,
    isOpen: isOpen,
    showTrophy: showTrophy,
    setOnClose: function(fn){ closeCallback = (typeof fn === "function") ? fn : null; }
  };
})(window.PM);
