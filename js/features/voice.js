/* ============ VOICE PROMPTS (E06) ============
   Reads the question aloud in Ukrainian. Pre-recorded files
   (assets/audio/<key>.mp3) take priority; otherwise Web Speech TTS in uk-UA.
   Feature detection never throws: when speechSynthesis is absent, or the device
   has no matching voice, speak() does nothing and the UI hides the play button.
   The "voice" setting is OFF by default (R05), and sound plays only on tap. */
window.PM = window.PM || {};
(function(P){
  var LANG = "uk-UA";
  var RATE = 0.9;  // a little slower: most prompts are read to pre-readers

  function synth(){
    try {
      var s = window.speechSynthesis;
      return (s && typeof s.speak === "function") ? s : null;
    } catch (e) { return null; }
  }

  function voices(){
    try { return (synth() && synth().getVoices()) || []; } catch (e) { return []; }
  }

  function isUk(tag){
    return String(tag || "").toLowerCase().indexOf("uk") === 0;
  }

  function hasUkVoice(){
    var list = voices();
    for (var i = 0; i < list.length; i++){
      if (list[i] && isUk(list[i].lang)) return true;
    }
    return false;
  }

  // True only when this device can actually speak Ukrainian.
  function available(){
    return !!synth() && hasUkVoice();
  }

  function enabled(){
    try { return !!(P.settings && P.settings.get("voice") === true); }
    catch (e) { return false; }
  }

  // Pre-recorded phrases win over TTS. Only keys registered here are ever played,
  // so a missing file never produces a request (and never a console error).
  // Today the registry is empty: recordings are a content task (see the issue notes).
  var recordings = {};

  function setRecording(key, url){
    if (!key || !url) return;
    recordings[key] = String(url);
  }

  function hasRecording(key){
    return Object.prototype.hasOwnProperty.call(recordings, key);
  }

  function playRecording(url){
    try {
      var a = new window.Audio(url);
      a.play().catch(function(){});  // a broken file must not break the game
      return true;
    } catch (e) { return false; }
  }

  function speakText(text){
    var s = synth();
    if (!s || !text) return false;
    try {
      var u = new window.SpeechSynthesisUtterance(String(text));
      u.lang = LANG;
      u.rate = RATE;
      var list = voices();
      for (var i = 0; i < list.length; i++){
        if (list[i] && isUk(list[i].lang)) { u.voice = list[i]; break; }
      }
      u.onerror = function(){};  // a silent key must never break the game
      s.speak(u);
      return true;
    } catch (e) { return false; }
  }

  // The question text, or whatever the skill provided as its spoken form.
  function speak(key, text){
    if (!enabled() || !text) return false;
    if (hasRecording(key)) {
      if (playRecording(recordings[key])) return true;
    }
    return speakText(text);
  }

  function stop(){
    try { if (synth()) synth().cancel(); } catch (e) {}
  }

  P.voice = {
    available: available,
    enabled: enabled,
    speak: speak,
    stop: stop,
    hasRecording: hasRecording,
    setRecording: setRecording
  };
})(window.PM);
