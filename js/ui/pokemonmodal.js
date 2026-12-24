window.PM = window.PM || {};
(function(P){
  var OVERLAY_ID = "overlay";
  var lastFocus = null;
  var closeCallback = null;
  var view = {
    m: null,
    caught: 0,
    selected: 0,
    note: null,
    wrap: null,
    viewer: null
  };
  var stageEls = [];
  function enName(dex){ return (P.data && P.data.nameEn) ? P.data.nameEn(dex) : ""; }
  function artUrl(dex){ return (P.data && P.data.artUrl) ? P.data.artUrl(dex) : ""; }
  function modelUrl(dex){ return (P.data && P.data.modelUrl) ? P.data.modelUrl(dex) : ""; }
  function starsFor(stageIndex){ return Math.min(5, 1 + stageIndex); }
  function starsText(n){
    var s = "";
    for (var i = 0; i < 5; i++) s += (i < n ? "★" : "☆");
    return s;
  }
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
  function evoNote(d){
    return d.nextName ? P.t("modal.nextForm", { name: d.nextName }) : P.t("modal.strongestForm");
  }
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
  function updateChainMarks(){
    stageEls.forEach(function(btn, i){
      btn.classList.toggle("current", i === view.caught);
      btn.classList.toggle("selected", i === view.selected);
      btn.setAttribute("aria-pressed", i === view.selected ? "true" : "false");
    });
  }
  function fillSprite(d){
    var img = document.getElementById("modalImg");
    var emo = document.getElementById("modalEmoji");
    img.onerror = function(){ img.style.display = "none"; emo.style.display = "block"; };
    img.style.display = "block";
    emo.style.display = "none";
    emo.textContent = d.emoji || "⭐";
    img.src = artUrl(d.dex);
  }
  function fillInfo(d, note){
    document.getElementById("modalName").textContent = d.name;
    document.getElementById("modalStars").textContent = starsText(d.stars) + "  (" + d.stars + "/5)";
    document.getElementById("modalAbility").textContent = "⚡ " + d.ability;
    document.getElementById("modalEvo").textContent = note;
  }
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
  function setViewerForm(d){
    if (!view.viewer || !view.wrap) return;
    var url = modelUrl(d.dex);
    if (!url || view.viewer.getAttribute("src") === url) return;
    view.wrap.classList.remove("ready");
    view.viewer.setAttribute("src", url);
    view.viewer.setAttribute("alt", P.t("detail.model3d.alt", { name: d.name }));
  }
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
  function open(id, collection, catalog, opts){
    var m = model(collection, catalog, id);
    if (!m) return false;
    fill(m, opts);
    lastFocus = document.activeElement;
    document.getElementById(OVERLAY_ID).classList.add("active");
    var closeBtn = document.querySelector("#overlay .close-btn");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
    return true;
  }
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
