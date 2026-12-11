/* ============ POKÉMON DETAIL CARD (E12) ============
   Opened by tapping a caught-Pokémon icon in the strip (E11). Shows the current
   form, stars, ability and the whole evolution chain. model is pure
   (Node-testable). open/close touch the DOM only through createElement,
   textContent and attributes, never innerHTML. */
window.PM = window.PM || {};
(function(P){
  var OVERLAY_ID = "pokeDetail";
  var BODY_ID = "pdBody";

  function enName(dex){ return (P.data && P.data.nameEn) ? P.data.nameEn(dex) : ""; }

  // Same rule as the Pokédex and the strip: 1 star for the first form, +1 per evolution, max 5.
  function starsFor(stageIndex){ return Math.min(5, 1 + stageIndex); }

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

  function artUrl(dex){
    return (P.data && P.data.artUrl) ? P.data.artUrl(dex) : "";
  }

  function starsText(n){
    var s = "";
    for (var i = 0; i < 5; i++) s += (i < n ? "★" : "☆");
    return s;
  }

  function el(tag, cls, text){
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Sprite with emoji fallback, same idea as the strip and the Pokédex.
  function sprite(dex, emoji, cls){
    var box = el("span", cls);
    var emo = el("span", "pd-emoji", emoji);
    emo.setAttribute("aria-hidden", "true");
    var url = artUrl(dex);
    if (url){
      var img = el("img");
      img.alt = "";
      img.src = url;
      img.addEventListener("error", function(){
        img.style.display = "none";
        emo.style.display = "block";
      });
      emo.style.display = "none";
      box.appendChild(img);
    }
    box.appendChild(emo);
    return box;
  }

  // Art block: the 2D sprite always shows first. When the 3D viewer element is
  // available it sits underneath the sprite, and the sprite stays on top until
  // the model fires its first "load" event — a kid never stares at an empty box,
  // even for the heavy (>1 MB) models. If the vendor script fails, the sprite
  // simply remains the only view.
  function artBlock(m){
    var wrap = el("div", "pd-art3d");
    wrap.appendChild(sprite(m.dex, m.emoji, "pd-art"));
    var viewer = P.model3d ? P.model3d.viewer(m.dex, m.name) : null;
    if (!viewer) return wrap;
    wrap.appendChild(viewer);
    P.model3d.load().catch(function(){ /* vendor failed: the sprite stays */ });
    viewer.addEventListener("load", function(){ wrap.classList.add("ready"); });
    return wrap;
  }

  function fill(m){
    var body = document.getElementById(BODY_ID);
    while (body.firstChild) body.removeChild(body.firstChild);

    var title = el("h2", null, m.en ? m.name + " \u00b7 " + m.en : m.name);
    title.id = "pdName";
    body.appendChild(title);
    body.appendChild(artBlock(m));
    body.appendChild(el("div", "pd-stars", starsText(m.stars)));
    body.appendChild(el("div", "pd-ability", P.t("detail.ability", { ability: m.ability })));
    body.appendChild(el("div", "muted", P.t("detail.form", { n: m.stage + 1, total: m.total })));
    body.appendChild(el("div", "pd-next",
      m.nextName ? P.t("detail.next", { name: m.nextName }) : P.t("detail.strongest")));

    body.appendChild(el("h3", null, P.t("detail.chainTitle")));
    var chain = el("div", "pd-chain");
    m.chain.forEach(function(s, i){
      var row = el("div", "evo-stage" + (s.done ? " done" : " locked") + (i === m.stage ? " current" : ""));
      row.appendChild(sprite(s.dex, s.emoji, "pd-chain-art"));
      var info = el("div", "es-info");
      info.appendChild(el("div", "es-name", s.en ? s.name + " \u00b7 " + s.en : s.name));
      info.appendChild(el("div", "es-stars", starsText(s.stars)));
      info.appendChild(el("div", "es-ability", P.t("detail.ability", { ability: s.ability })));
      row.appendChild(info);
      chain.appendChild(row);
    });
    body.appendChild(chain);
  }

  var lastFocus = null;

  function isOpen(){
    var ov = document.getElementById(OVERLAY_ID);
    return !!ov && ov.classList.contains("active");
  }

  // Opens the card for a caught Pokémon. Returns false when it is not caught.
  function open(id, collection, catalog){
    var m = model(collection, catalog, id);
    if (!m) return false;
    fill(m);
    lastFocus = document.activeElement;
    var ov = document.getElementById(OVERLAY_ID);
    var body = document.getElementById(BODY_ID);
    body.scrollTop = 0;
    ov.classList.add("active");
    // preventScroll: focusing the button at the bottom must not scroll the card past its header.
    document.getElementById("pdClose").focus({ preventScroll: true });
    return true;
  }

  function close(){
    if (!isOpen()) return;
    document.getElementById(OVERLAY_ID).classList.remove("active");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }

  // Escape and a tap on the dark backdrop close the card.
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

  P.pokeDetail = {
    model: model,
    open: open,
    close: close,
    isOpen: isOpen
  };
})(window.PM);
