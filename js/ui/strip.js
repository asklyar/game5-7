/* ============ CAUGHT STRIP (E11, AND-42) ============
   A row of the active kid's caught Pokémon under the title (menu only; the
   game screen shows no strip so nothing distracts from the question).
   Shows the five most recent catches (newest last); older catches stay in the
   Pokédex. Each icon is a button with a self-hosted 3D model that auto-rotates
   (AND-42): an emoji layer sits on top and stays visible while the model loads
   and on failure, so the icon is never empty. model/orderIds are pure
   (Node-testable). render touches the DOM only through createElement,
   textContent and attributes, never innerHTML. A tap opens the detail card
   (E12, data-action open-poke). */
window.PM = window.PM || {};
(function(P){
  var CONTAINER_IDS = ["caughtStripMenu"];
  var COUNT_IDS = ["stripCountMenu"];
  // The strip shows only the most recent catches; the rest live in the Pokédex.
  var SHOW_MAX = 5;

  function has(obj, key){ return Object.prototype.hasOwnProperty.call(obj, key); }

  // Shorter ids first, then by value, so "9" sorts before "10".
  function cmpId(a, b){
    if (a.length !== b.length) return a.length - b.length;
    return a < b ? -1 : (a > b ? 1 : 0);
  }

  // Ordered list of caught ids that exist in the catalogue.
  // Saved catch order comes first. Caught ids missing from it (saves made
  // before E11) follow in id order, since their real catch order is unknown.
  // Unknown, duplicate or out-of-range entries are dropped.
  function orderIds(collection, catalog, order){
    var byId = {};
    (catalog || []).forEach(function(p){ byId[p.id] = p; });
    var coll = (collection && typeof collection === "object") ? collection : {};

    function isCaught(id){
      if (!has(byId, id) || !has(coll, id)) return false;
      var cur = coll[id];
      return typeof cur === "number" && isFinite(cur) && cur >= 0 &&
        cur < byId[id].stages.length && Math.floor(cur) === cur;
    }

    var out = [];
    var seen = {};
    function take(id){
      if (seen[id] || !isCaught(id)) return;
      seen[id] = true;
      out.push(id);
    }
    (Array.isArray(order) ? order : []).forEach(function(id){
      if (typeof id === "string") take(id);
    });
    Object.keys(coll).sort(cmpId).forEach(take);
    return out;
  }

  // Icon data: current stage of the five most recent catches, oldest first.
  // Older catches stay in the Pokédex; the strip is a short recency window.
  function model(collection, catalog, order){
    var byId = {};
    (catalog || []).forEach(function(p){ byId[p.id] = p; });
    return orderIds(collection, catalog, order).slice(-SHOW_MAX).map(function(id){
      var p = byId[id];
      var st = p.stages[collection[id]];
      return { id: id, name: st.name, dex: st.dex, emoji: st.emoji || p.emoji || "⭐" };
    });
  }

  function modelUrl(dex){
    return (P.data && P.data.modelUrl) ? P.data.modelUrl(dex) : "";
  }

  // Runs fn after the next paint tick, so the first frame (the emoji layer) is
  // on screen before the vendor script and the models start loading. A second
  // requestAnimationFrame guarantees one painted frame has passed; the timer
  // fallback keeps the module loadable where requestAnimationFrame is missing.
  function whenPainted(fn){
    if (typeof requestAnimationFrame === "function"){
      requestAnimationFrame(function(){ requestAnimationFrame(fn); });
    } else {
      setTimeout(fn, 0);
    }
  }

  function makeIcon(item, isNew){
    var wrap = document.createElement("button");
    wrap.type = "button";
    wrap.className = "strip-icon" + (isNew ? " strip-new" : "");
    wrap.setAttribute("aria-label", item.name);
    wrap.setAttribute("data-pokemon-id", item.id);
    wrap.setAttribute("data-action", "open-poke");
    wrap.setAttribute("data-arg", item.id);

    var emoji = document.createElement("span");
    emoji.className = "strip-emoji";
    emoji.textContent = item.emoji;
    emoji.setAttribute("aria-hidden", "true");

    var url = modelUrl(item.dex);
    var viewer = (url && P.model3d && P.model3d.viewer)
      ? P.model3d.viewer(item.dex, item.name, { deferSrc: true, compact: true })
      : null;
    if (!viewer){
      // No viewer (no model URL, or the 3D factory is unavailable): the emoji is
      // the whole icon, the same fallback the detail card uses when it has no model.
      wrap.appendChild(emoji);
      return wrap;
    }
    wrap.appendChild(viewer);
    wrap.appendChild(emoji);
    // The emoji layer sits on top and hides on the viewer's first "load"; on a
    // vendor or model failure no "load" ever fires, so the emoji stays and the
    // icon is never empty.
    viewer.addEventListener("load", function(){
      emoji.style.display = "none";
    });
    // Lazy start: the vendor script and the models load only after the menu has
    // painted, so the emoji layer is what the kid sees first and the first frame
    // never waits on the 934 KB script. All five viewers share the one cached
    // vendor-script load.
    whenPainted(function(){
      P.model3d.load().then(function(){
        viewer.setAttribute("src", url);
      }, function(){ /* vendor script failed: the emoji layer stays */ });
    });
    return wrap;
  }

  // Renders items into the strip on the menu. One row, no arrows: at most
  // SHOW_MAX icons, so the row always fits without scrolling.
  // opts.newId marks the icon that was just caught (pop-in animation).
  function render(items, opts){
    var newId = opts && opts.newId;
    var total = opts && typeof opts.total === "number" ? opts.total : null;
    if (total !== null){
      var opened = items ? items.length : 0;
      var text = P.t("strip.count", { opened: opened, total: total, left: Math.max(0, total - opened) });
      COUNT_IDS.forEach(function(id){
        var el = document.getElementById(id);
        if (el) el.textContent = text;
      });
    }
    CONTAINER_IDS.forEach(function(cid){
      var el = document.getElementById(cid);
      if (!el) return;
      el.setAttribute("aria-label", P.t("strip.label"));
      el.innerHTML = "";
      if (!items || items.length === 0){
        var empty = document.createElement("p");
        empty.className = "strip-empty";
        empty.textContent = P.t("strip.empty");
        el.appendChild(empty);
      } else {
        items.forEach(function(item){
          el.appendChild(makeIcon(item, item.id === newId));
        });
      }
    });
  }

  P.strip = {
    orderIds: orderIds,
    model: model,
    render: render
  };
})(window.PM);
