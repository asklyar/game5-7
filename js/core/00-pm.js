/**
 * PM FOUNDATION SHIM (PM-00 subset)
 * PM-04 depends on the PM-00 foundation (event bus, settings, storage).
 */
var PM = window.PM = window.PM || {};
(function(){
  var P = window.PM;

  /* ========== Event bus (PM-00 R3) ========== */
  if (!P.on) {
    var handlers = {};
    P.on = function(event, fn) {
      if (typeof fn !== "function") return fn;
      if (!handlers[event]) handlers[event] = [];
      handlers[event].push(fn);
      return fn;
    };
    P.off = function(event, fn) {
      var list = handlers[event];
      if (!list) return;
      for (var i=0;i<list.length;i++){
        if (list[i] === fn){ list.splice(i, 1); return; }
      }
    };
    P.emit = function(event, payload){
      var list = handlers[event];
      if (!list) return;
      var copy = list.slice();
      for (var i=0;i<copy.length;i++){
        try { copy[i](payload || {}); }
        catch(e){
          if (window.console && console.error) console.error("PM handler error [" + event + "]", e);
        }
      }
    };
  }

  /* ---------- Storage (PM-00 R8 subset) ---------- */
  if (!P.store){
    var memory = {};
    var KEY_PREFIX = "pokemath_";
    function readRaw(key){
      try {
        var v = localStorage.getItem(KEY_PREFIX + key);
        return v === null ? undefined : v;
      } catch(e){
        return memory.hasOwnProperty(key) ? memory[key] : undefined;
      }
    }
    P.store = {
      get: function(key, def){
        var raw = readRaw(key);
        if (raw === undefined) return def;
        try { return JSON.parse(raw); }
        catch(e){ return def; }
      },
      set: function(key, value){
        var raw = JSON.stringify(value);
        memory[key] = raw;
        try { localStorage.setItem(KEY_PREFIX + key, raw); } catch(e){}
      },
      remove: function(key){
        delete memory[key];
        try { localStorage.removeItem(KEY_PREFIX + key); } catch(e){}
      },
      progressKey: function(mode, level){ return "pokemath_l" + level; }
    };
  }

  /* ---------- Minimal Settings UI ========== */
  var overlay = null, listEl = null;

  function ensureUI(){
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "overlay";
    overlay.id = "pmSettingsOverlay";

    var modal = document.createElement("div");
    modal.className = "modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", P.t("settings.aria"));

    var body = document.createElement("div");
    body.className = "modal-body";
    var title = document.createElement("h2");
    title.textContent = P.t("settings.title");
    body.appendChild(title);

    listEl = document.createElement("div");
    listEl.id = "pmSettingsList";
    body.appendChild(listEl);
    modal.appendChild(body);

    var actions = document.createElement("div");
    actions.className = "row modal-actions";
    var done = document.createElement("button");
    done.className = "btn primary";
    done.textContent = P.t("settings.done");
    done.onclick = closeSettings;
    actions.appendChild(done);
    modal.appendChild(actions);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    var style = document.createElement("style");
    style.textContent =
      "#pmSettingsList { text-align: left; margin: 12px 0; }" +
      ".pm-setting-row { display: flex; align-items: center; justify-content: space-between;" +
      " gap: 14px; padding: 10px 0; min-height: 48px; font-size: 22px; }" +
      ".pm-setting-row input { width: 28px; height: 28px; }" +
      ".pm-setting-note { margin: 2px 0 6px; font-size: 18px; color: var(--muted, #4A3A5E); text-align: left; }";
    document.head.appendChild(style);
  }

  function renderSettings(){
    if (!document.body) return;
    ensureUI();
    listEl.innerHTML = "";
    var S = P.settings;
    if (!S || !S.registerToggle) return;
    var list = P.settings.list();
    for (var i=0;i<list.length;i++){
      (function(t){
        var row = document.createElement("label");
        row.className = "pm-setting-row";
        var span = document.createElement("span");
        span.textContent = t.label || t.key;
        var input = document.createElement("input");
        input.type = "checkbox";
        input.setAttribute("data-setting-key", t.key);
        input.checked = S.get(t.key) === true;
        input.onchange = function(){ S.set(t.key, input.checked); };
        row.appendChild(span);
        row.appendChild(input);
        listEl.appendChild(row);
      })(list[i]);
    }
    // E06: when the device has no Ukrainian voice, the toggle alone is a broken promise.
    if (P.voice && typeof P.voice.available === "function" && !P.voice.available()){
      var note = document.createElement("p");
      note.className = "pm-setting-note";
      note.textContent = P.t("settings.voiceUnavailable");
      listEl.appendChild(note);
    }
  }

  function updateCheckboxes(){
    if (!listEl) return;
    var inputs = listEl.querySelectorAll("input[data-setting-key]");
    for (var i=0;i<inputs.length;i++){
      var key = inputs[i].getAttribute("data-setting-key");
      inputs[i].checked = P.settings.get(key) === true;
    }
  }

  function openSettings(){
    ensureUI();
    renderSettings();
    overlay.classList.add("active");
  }
  function closeSettings(){
    if (overlay) overlay.classList.remove("active");
  }

  // U01: the gear buttons are icon-only elements in index.html; this only wires them.
  function addGear(){
    var ids = ["pmSettingsBtnMenu", "pmSettingsBtnGame"];
    for (var i = 0; i < ids.length; i++){
      var btn = document.getElementById(ids[i]);
      if (btn) btn.onclick = openSettings;
    }
  }

  // "no-anim" turns off CSS animations and transitions (see css/main.css).
  function applyAnimations(){
    if (!document.body) return;
    var off = P.settings && P.settings.get("animations") === false;
    document.body.classList.toggle("no-anim", !!off);
  }

  // E06: toggling "voice" in the settings re-renders the panel (the note disappears
  // or stays) and the question screen (the speak button appears or disappears).
  function onSettingsChanged(p){
    if (!p || p.key !== "voice") return;
    if (overlay && overlay.classList.contains("active")) renderSettings();
    if (typeof window.renderSpeakButton === "function") window.renderSpeakButton();
  }

  function initSettingsUI(){
    if (!P.settings || typeof P.settings.registerToggle !== "function") return;
    P.settings.registerToggle({ key: "sound", label: P.t("settings.sound"), "default": false });
    P.settings.registerToggle({ key: "voice", label: P.t("settings.voice"), "default": false });
    P.settings.registerToggle({ key: "hints", label: P.t("settings.hints"), "default": true });
    P.settings.registerToggle({ key: "animations", label: P.t("settings.animations"), "default": true });
    addGear();
    renderSettings();
    applyAnimations();
    if (P.on) P.on("settings:change", function(p){
      if (p.key === "animations") applyAnimations();
      onSettingsChanged(p);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSettingsUI);
  } else {
    initSettingsUI();
  }

})();
