(function(){
  var PM = window.PM || {}, ON = true, AC = null, MG = null, INIT = false;
  if (PM.settings && typeof PM.settings.get === "function") ON = PM.settings.get("sound") !== false;
  var S = {
    correct: { type: "triangle", frequency: 783.99, duration: 260, gain: 0.3, arpeggio: [523.25, 659.25, 783.99], arpeggioDuration: 90 },
    wrong: { type: "sine", frequency: 392, duration: 160, gain: 0.12 },
    catch: { type: "triangle", frequency: 1046.5, duration: 420, gain: 0.4, arpeggio: [659.25, 783.99, 987.77, 1318.51], arpeggioDuration: 100 },
    evolve: { type: "triangle", frequency: 1318.51, duration: 700, gain: 0.5, arpeggio: [523.25, 659.25, 783.99, 1046.5, 1318.51], arpeggioDuration: 110 },
    tap: { type: "triangle", frequency: 880, duration: 60, gain: 0.1 }
  };
  function init(){
    if (INIT) return;
    try {
      if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
      if (!MG){ MG = AC.createGain(); MG.gain.value = 0.2; MG.connect(AC.destination); }
      INIT = true;
    } catch (e){ console.warn("AudioContext not available:", e); INIT = false; AC = null; MG = null; }
  }
  function arp(c, t0, o){
    var f = c.arpeggio, d = c.arpeggioDuration, so, sg;
    for (var i = 0; i < f.length; i++){
      so = AC.createOscillator(); sg = AC.createGain();
      var t = t0 + (i * d / 1000);
      so.type = c.type; so.frequency.value = f[i];
      sg.gain.value = c.gain * (0.7 + (i * 0.3 / f.length));
      so.connect(sg); sg.connect(MG);
      so.start(t); so.stop(t + d / 1000);
      so.onended = function(){ try { so.disconnect(); sg.disconnect(); } catch (e){} };
    }
    o.stop(t0 + (f.length * d / 1000));
  }
  function play(name){
    if (!ON) return;
    if (!INIT) init();
    if (!INIT || !AC) return;
    try {
      var c = S[name];
      if (!c) return;
      if (AC.state === "suspended") AC.resume();
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = c.type; o.frequency.value = c.frequency;
      g.gain.value = c.gain;
      o.connect(g); g.connect(MG);
      var t0 = AC.currentTime, t1 = t0 + c.duration / 1000;
      if (c.arpeggio) arp(c, t0, o);
      else { o.start(t0); o.stop(t1); }
      o.onended = function(){ try { o.disconnect(); g.disconnect(); } catch (e){} };
    } catch (e){ console.warn("Failed to play sound:", name, e); }
  }
  function hu(){
    init();
    document.removeEventListener("touchstart", hu);
    document.removeEventListener("mousedown", hu);
    document.removeEventListener("keydown", hu);
  }
  function add(){
    document.addEventListener("touchstart", hu);
    document.addEventListener("mousedown", hu);
    document.addEventListener("keydown", hu);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add);
  else add();
  if (PM.on){
    PM.on("answer:correct", function(){ play("correct"); });
    PM.on("answer:wrong", function(){ play("wrong"); });
    PM.on("catch:done", function(data){ play(data && data.evolved ? "evolve" : "catch"); });
    PM.on("settings:change", function(payload){ if (payload.key === "sound") ON = payload.value !== false; });
  }
  if (!PM.sound) PM.sound = { play: play, enable: function(v){ ON = v; }, isEnabled: function(){ return ON; } };
  window.PM = PM;
  if (typeof pressKey === "function"){
    var orig = pressKey;
    pressKey = function(d){ if (ON) play("tap"); return orig(d); };
  }
})();
