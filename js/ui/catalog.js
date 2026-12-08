/* ============ CATALOG ============ */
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

    // Tapping a caught Pokémon opens the same detail card as on the main screen (E12).
    if (cur !== -1){
      card.setAttribute("data-action", "open-poke");
      card.setAttribute("data-arg", pp.id);
    }

    var imgHtml = (cur === -1)
      ? '<div class="poke-emoji">❔</div>'
      : '<img src="' + imgUrl(pp.stages[cur].dex) + '" alt="' + nameLine + '" ' +
        'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\';" ' +
        'style="display:block;width:120px;height:120px;margin:0 auto;object-fit:contain;image-rendering:pixelated;">' +
        '<div class="poke-emoji" style="display:none">' + pp.stages[cur].emoji + '</div>';

    // The card shows an evolution label above the next-stage line (text comes from
    // strings, e.g. "catalog.evo"); the ability itself lives in the detail card.
    var abilityText = (cur === -1) ? "" : PM.t("catalog.evo");

    card.innerHTML =
      imgHtml +
      '<div class="pname">' + nameLine + '</div>' +
      '<div class="pstars">' + starsStr(caughtStarsVal) + '</div>' +
      '<div class="ability">' + abilityText + '</div>' +
      '<div class="pevo">' + evoLine + '</div>';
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

