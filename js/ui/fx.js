// Game-show effects: confetti bursts, first-try combo badge, card pop on each new question.
// UI only: it listens to PM events and never touches game state. No text here (emoji and digits only).
(function (P) {
  "use strict";
  if (!P || !P.on) return;
  var COLORS = ["#FFD23F", "#FF8FB8", "#6EC6FF", "#9BE564", "#FF9F43", "#B79CFF", "#FF4F6D"];
  var combo = 0, missed = false;

  function animOn() { return !document.body.classList.contains("no-anim"); }

  function layer() {
    var l = document.getElementById("fxLayer");
    if (!l) { l = document.createElement("div"); l.id = "fxLayer"; l.className = "fx-layer"; l.setAttribute("aria-hidden", "true"); document.body.appendChild(l); }
    return l;
  }

  function burst(count, spread, fromEl) {
    if (!animOn()) return;
    var l = layer(), r = fromEl ? fromEl.getBoundingClientRect() : null;
    var ox = r ? r.left + r.width / 2 : window.innerWidth / 2;
    var oy = r ? r.top + r.height / 2 : window.innerHeight / 2;
    for (var i = 0; i < count; i++) {
      var b = document.createElement("span");
      var a = Math.random() * Math.PI * 2, d = spread * (0.35 + Math.random() * 0.65);
      b.className = "fx-bit" + (Math.random() < 0.4 ? " round" : "");
      b.style.left = ox + "px"; b.style.top = oy + "px";
      b.style.background = COLORS[i % COLORS.length];
      b.style.setProperty("--dx", Math.round(Math.cos(a) * d) + "px");
      b.style.setProperty("--dy", Math.round(Math.sin(a) * d + 60) + "px");
      b.style.setProperty("--rot", Math.round(Math.random() * 720 - 360) + "deg");
      l.appendChild(b);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1300); })(b);
    }
  }

  function showCombo() {
    var bar = document.getElementById("gameTopbar");
    if (!bar) return;
    var el = document.getElementById("comboBadge");
    if (combo < 2) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    if (el && el.parentNode) el.parentNode.removeChild(el); // re-create so the pop animation replays
    el = document.createElement("div");
    el.id = "comboBadge"; el.className = "combo"; el.setAttribute("aria-hidden", "true");
    el.textContent = "🔥×" + combo;
    bar.appendChild(el);
  }

  P.on("answer:wrong", function () { missed = true; });
  P.on("answer:correct", function () {
    combo = missed ? 1 : combo + 1;
    missed = false;
    showCombo();
    burst(combo >= 3 ? 34 : 18, combo >= 3 ? 240 : 150, document.getElementById("question"));
  });
  P.on("catch:done", function () { burst(70, 340, null); });

  // Pop the question card whenever a new task text is rendered.
  var q = document.getElementById("question");
  var box = q && q.parentNode;
  if (q && box && window.MutationObserver) {
    new MutationObserver(function () {
      if (!animOn()) return;
      box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
    }).observe(q, { childList: true, characterData: true, subtree: true });
  }
})(window.PM);
