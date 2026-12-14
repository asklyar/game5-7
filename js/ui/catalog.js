/* ============ CATALOG ============ */
// 3D art area (AND-52): a caught card shows the same self-hosted model viewer as
// the home strip (same factory, same attributes, same 104x104 size), over an
// emoji layer that stays visible while the model loads and on failure, so the
// card is never empty. Locked cards keep the plain ❔ placeholder. The viewer
// element is built only through createElement/setAttribute, never innerHTML.

function model3dUrl(dex){
  return (PM.data && PM.data.modelUrl) ? PM.data.modelUrl(dex) : "";
}

// Runs fn after the next paint tick, so the first frame (the emoji layer) is on
// screen before the vendor script and the models start loading. A second
// requestAnimationFrame guarantees one painted frame has passed; the timer
// fallback keeps the module loadable where requestAnimationFrame is missing.
// (Same helper as the home strip.)
function whenPainted(fn){
  if (typeof requestAnimationFrame === "function"){
    requestAnimationFrame(function(){ requestAnimationFrame(fn); });
  } else {
    setTimeout(fn, 0);
  }
}

// Builds the 3D art area of one caught card: the configured viewer over the
// stage emoji, with the src deferred until after the catalog has painted (the
// same lazy start the home strip uses, so the first frame never waits on the
// 934 KB vendor script).
function buildArt3d(p, stage){
  var slot = document.createElement("div");
  slot.className = "card-art3d";

  var emoji = document.createElement("div");
  emoji.className = "poke-emoji";
  emoji.textContent = stage.emoji || p.emoji || "⭐";

  var url = model3dUrl(stage.dex);
  var viewer = (url && PM.model3d && PM.model3d.viewer)
    ? PM.model3d.viewer(stage.dex, stage.name, { deferSrc: true, compact: true })
    : null;
  if (!viewer){
    // No viewer (no model URL, or the 3D factory is unavailable): the emoji is
    // the whole art area, the same fallback the home strip uses.
    slot.appendChild(emoji);
    return slot;
  }
  slot.appendChild(viewer);
  slot.appendChild(emoji);
  // The emoji layer sits on top and hides on the viewer's first "load"; on a
  // vendor or model failure no "load" ever fires, so the emoji stays and the
  // card is never empty.
  viewer.addEventListener("load", function(){
    emoji.style.display = "none";
  });
  // Lazy start: the vendor script and the models load only after the catalog has
  // painted, so the emoji layer is what the kid sees first and the first frame
  // never waits on the 934 KB script.
  whenPainted(function(){
    PM.model3d.load().then(function(){
      viewer.setAttribute("src", url);
    }, function(){ /* vendor script failed: the emoji layer stays */ });
  });
  return slot;
}

function buildCatalog(){
  var grid = document.getElementById("catalogGrid");
  grid.innerHTML = "";
  var totalStars = 0, caughtStars = 0;
  var maxStages = 0;
  for (var i=0;i<POKEMON.length;i++){
    var p = POKEMON[i];
    maxStages += p.stages.length;
  }
  var caughtCount = 0;
  for (var k=0;k<POKEMON.length;k++){
    var pp = POKEMON[k];
    var cur = (collection[pp.id] === undefined) ? -1 : collection[pp.id];
    var card = document.createElement("div");
    card.className = "poke-card" + (cur === -1 ? " locked" : "");

    var stars = cur === -1 ? 0 : starsFor(cur);
    var caughtStarsVal = cur === -1 ? 0 : stars;
    caughtStars += caughtStarsVal;

    var nameLine, evoLine;
    if (cur === -1){
      nameLine = PM.t("catalog.unknown");
      evoLine  = PM.t("catalog.notCaught");
      caughtCount += 0;
    } else {
      nameLine = PM.data.nameWithEn(pp.stages[cur]);
      caughtCount++;
      if (cur < pp.stages.length - 1){
        evoLine = PM.t("catalog.next", { name: pp.stages[cur + 1].name });
      } else {
        evoLine = PM.t("catalog.strongest");
      }
    }

    // Tapping a caught Pokémon opens the same detail card as on the main screen.
    if (cur !== -1){
      card.setAttribute("data-action", "open-poke");
      card.setAttribute("data-arg", pp.id);
    }

    // The card shows an evolution label above the next-stage line (text comes from
    // strings, e.g. "catalog.evo"); the ability itself lives in the detail card.
    var abilityText = (cur === -1) ? "" : PM.t("catalog.evo");

    // The text lines keep their innerHTML building; only the art area is built
    // with createElement (a model-viewer tag is never written as innerHTML).
    var textHtml =
      '<div class="pname">' + nameLine + '</div>' +
      '<div class="pstars">' + starsStr(caughtStarsVal) + '</div>' +
      '<div class="ability">' + abilityText + '</div>' +
      '<div class="pevo">' + evoLine + '</div>';

    if (cur === -1){
      // Locked cards keep the ❔ placeholder, no model, no img.
      card.innerHTML = '<div class="poke-emoji">❔</div>' + textHtml;
    } else {
      card.innerHTML = textHtml;
      card.insertBefore(buildArt3d(pp, pp.stages[cur]), card.firstChild);
    }
    grid.appendChild(card);
  }
  document.getElementById("catalogStats").textContent =
    PM.t("catalog.summary", {
      caught: caughtCount, total: POKEMON.length,
      stars: caughtStars, max: maxStars(POKEMON)
    });
}
function maxStars(list){
  var m = 0;
  for (var i=0;i<list.length;i++){
    var p = list[i];
    var full = p.stages.length - 1;
    m += Math.min(5, 1 + full);
  }
  return m;
}

