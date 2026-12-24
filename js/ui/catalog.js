function model3dUrl(dex){
  return (PM.data && PM.data.modelUrl) ? PM.data.modelUrl(dex) : "";
}
function whenPainted(fn){
  if (typeof requestAnimationFrame === "function"){
    requestAnimationFrame(function(){ requestAnimationFrame(fn); });
  } else {
    setTimeout(fn, 0);
  }
}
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
    slot.appendChild(emoji);
    return slot;
  }
  slot.appendChild(viewer);
  slot.appendChild(emoji);
  viewer.addEventListener("load", function(){
    emoji.style.display = "none";
  });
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
    if (cur !== -1){
      card.setAttribute("data-action", "open-poke");
      card.setAttribute("data-arg", pp.id);
    }
    var abilityText = (cur === -1) ? "" : PM.t("catalog.evo");
    var textHtml =
      '<div class="pname">' + nameLine + '</div>' +
      '<div class="pstars">' + starsStr(caughtStarsVal) + '</div>' +
      '<div class="ability">' + abilityText + '</div>' +
      '<div class="pevo">' + evoLine + '</div>';
    if (cur === -1){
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
