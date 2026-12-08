// E06 voice prompts: the feature-detection paths and the speak() contract.
// speechSynthesis is mocked per test; the module must never throw when the API
// is absent or has no Ukrainian voice.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');

function fakeStorage() {
  const data = {};
  return {
    getItem: (key) => (Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value); },
    removeItem: (key) => { delete data[key]; },
  };
}

// Mock SpeechSynthesisUtterance: plain object that records what it was built with.
function fakeUtterance(text) {
  this.text = text;
  this.lang = '';
  this.rate = 1;
  this.voice = null;
}

// opts.voes: list of {lang} objects returned by getVoices(); opts.noSynth: hide the API.
function load({ voices = [], noSynth = false } = {}) {
  const sandbox = {
    localStorage: fakeStorage(),
    console,
    SpeechSynthesisUtterance: fakeUtterance,
  };
  const spoken = [];
  const played = [];
  if (!noSynth) {
    sandbox.speechSynthesis = {
      getVoices: () => voices,
      speak: (u) => spoken.push(u),
      cancel: () => {},
    };
  }
  sandbox.Audio = function (url) {
    played.push(url);
    this.src = url;
    this.play = () => Promise.resolve();
  };
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/core/store.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/core/settings.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/features/voice.js'), 'utf8'), sandbox);
  return { PM: sandbox.PM, spoken, played, sandbox };
}

const UK = { lang: 'uk-UA', name: 'Ukrainian' };
const US = { lang: 'en-US', name: 'English' };

test('voice: no speechSynthesis at all — never throws, nothing is available', () => {
  const { PM, spoken } = load({ noSynth: true });
  assert.strictEqual(PM.voice.available(), false);
  PM.settings.set('voice', true);
  assert.strictEqual(PM.voice.speak('k', 'Привіт'), false);
  assert.strictEqual(spoken.length, 0);
  assert.strictEqual(PM.voice.enabled(), true);
});

test('voice: no uk voice — unavailable, but speak never throws and still tries TTS', () => {
  const { PM, spoken } = load({ voices: [US] });
  assert.strictEqual(PM.voice.available(), false);
  PM.settings.set('voice', true);
  // available() is false (the UI hides the button), but the module itself
  // degrades silently: speak() still attempts TTS and never throws.
  assert.strictEqual(PM.voice.speak('k', 'Привіт'), true);
  assert.strictEqual(spoken.length, 1);
  assert.strictEqual(spoken[0].text, 'Привіт');
  assert.strictEqual(spoken[0].lang, 'uk-UA');
  assert.strictEqual(spoken[0].voice, null, 'no uk voice to attach');
});

test('voice: speak sends the text and lang to the mock synthesis', () => {
  const { PM, spoken } = load({ voices: [UK, US] });
  PM.settings.set('voice', true);
  assert.strictEqual(PM.voice.available(), true);
  assert.strictEqual(PM.voice.speak('g0-cat', 'cat'), true);
  assert.strictEqual(spoken.length, 1);
  assert.strictEqual(spoken[0].text, 'cat');
  assert.strictEqual(spoken[0].lang, 'uk-UA');
  assert.strictEqual(spoken[0].voice, UK);
  assert.strictEqual(spoken[0].rate, 0.9);
});

test('voice: OFF by default and while the setting is false', () => {
  const { PM, spoken } = load({ voices: [UK] });
  assert.strictEqual(PM.voice.enabled(), false);
  assert.strictEqual(PM.voice.speak('k', 'Привіт'), false);
  assert.strictEqual(spoken.length, 0);
  PM.settings.set('voice', false);
  assert.strictEqual(PM.voice.speak('k', 'Привіт'), false);
  assert.strictEqual(spoken.length, 0);
});

test('voice: empty text is a no-op', () => {
  const { PM, spoken } = load({ voices: [UK] });
  PM.settings.set('voice', true);
  assert.strictEqual(PM.voice.speak('k', ''), false);
  assert.strictEqual(PM.voice.speak('k', null), false);
  assert.strictEqual(spoken.length, 0);
});

test('voice: a registered recording wins over TTS; unknown keys fall back', () => {
  const { PM, spoken, played } = load({ voices: [UK] });
  PM.settings.set('voice', true);
  PM.voice.setRecording('g0-cat', 'assets/audio/g0-cat.mp3');
  assert.strictEqual(PM.voice.hasRecording('g0-cat'), true);
  assert.strictEqual(PM.voice.hasRecording('g0-dog'), false);
  assert.strictEqual(PM.voice.speak('g0-cat', 'cat'), true);
  assert.deepStrictEqual(played, ['assets/audio/g0-cat.mp3']);
  assert.strictEqual(spoken.length, 0, 'a recorded key never touches TTS');
  // An unregistered key goes straight to TTS — no request is ever made for it.
  assert.strictEqual(PM.voice.speak('g0-dog', 'dog'), true);
  assert.strictEqual(spoken.length, 1);
  assert.strictEqual(spoken[0].text, 'dog');
  assert.deepStrictEqual(played, ['assets/audio/g0-cat.mp3']);
});

test('voice: setRecording ignores empty keys and urls', () => {
  const { PM } = load({ voices: [UK] });
  PM.voice.setRecording('', 'assets/audio/x.mp3');
  PM.voice.setRecording('k', '');
  PM.voice.setRecording(null, 'assets/audio/x.mp3');
  assert.strictEqual(PM.voice.hasRecording(''), false);
  assert.strictEqual(PM.voice.hasRecording('k'), false);
});

test('voice: a broken Audio constructor never throws', () => {
  const sandbox = { localStorage: fakeStorage(), console };
  const spoken = [];
  sandbox.speechSynthesis = { getVoices: () => [UK], speak: (u) => spoken.push(u) };
  sandbox.Audio = function () { throw new Error('no audio here'); };
  sandbox.SpeechSynthesisUtterance = fakeUtterance;
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/core/store.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/core/settings.js'), 'utf8'), sandbox);
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/features/voice.js'), 'utf8'), sandbox);
  const PM = sandbox.PM;
  PM.settings.set('voice', true);
  PM.voice.setRecording('k', 'assets/audio/k.mp3');
  // The recording fails to load, so the module must fall back to TTS.
  assert.strictEqual(PM.voice.speak('k', 'Привіт'), true);
  assert.strictEqual(spoken.length, 1);
  assert.strictEqual(spoken[0].text, 'Привіт');
});
