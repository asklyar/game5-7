// Caught-Pokémon strip: ordering model and catch-order persistence.
// The strip shows only the five most recent catches (SHOW_MAX), no arrows.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
// vm contexts have their own Array/Object prototypes; compare plain JSON copies.
const plain = (v) => JSON.parse(JSON.stringify(v));

const CATALOG = [
  { id: '1', emoji: '🌿', stages: [{ name: 'A1', dex: 1, emoji: '🌿' }, { name: 'A2', dex: 2, emoji: '🌿' }] },
  { id: '4', emoji: '🔥', stages: [{ name: 'B1', dex: 4, emoji: '🔥' }] },
  { id: '10', emoji: '🐛', stages: [{ name: 'C1', dex: 10, emoji: '🐛' }, { name: 'C2', dex: 11, emoji: '🐛' }] },
];

function loadStrip() {
  const sandbox = { console };
  sandbox.window = sandbox;
  sandbox.document = null; // model/orderIds never touch the DOM
  vm.runInNewContext(read('js', 'ui', 'strip.js'), sandbox);
  return sandbox.PM.strip;
}

test('strip: orderIds keeps saved catch order and drops unknown, duplicate and out-of-range ids', () => {
  const strip = loadStrip();
  const coll = { '1': 1, '4': 0, '10': 0 };
  const order = ['10', 'nope', '4', '10', '99', '1', 7];
  assert.deepStrictEqual(plain(strip.orderIds(coll, CATALOG, order)), ['10', '4', '1']);
});

test('strip: caught ids missing from saved order follow in numeric id order (old saves)', () => {
  const strip = loadStrip();
  const coll = { '10': 0, '4': 0, '1': 0 };
  assert.deepStrictEqual(plain(strip.orderIds(coll, CATALOG, [])), ['1', '4', '10']);
  assert.deepStrictEqual(plain(strip.orderIds(coll, CATALOG, ['10'])), ['10', '1', '4']);
});

test('strip: invalid stage values are not shown', () => {
  const strip = loadStrip();
  const coll = { '1': -1, '4': 0.5, '10': 9, };
  assert.deepStrictEqual(plain(strip.orderIds(coll, CATALOG, ['1', '4', '10'])), []);
  assert.deepStrictEqual(plain(strip.orderIds(null, CATALOG, ['1'])), []);
});

test('strip: model returns the current stage of each caught Pokémon in order', () => {
  const strip = loadStrip();
  const coll = { '1': 1, '4': 0 };
  assert.deepStrictEqual(plain(strip.model(coll, CATALOG, ['4', '1'])), [
    { id: '4', name: 'B1', dex: 4, emoji: '🔥' },
    { id: '1', name: 'A2', dex: 2, emoji: '🌿' },
  ]);
});

test('strip: model keeps only the five most recent catches (newest last)', () => {
  const strip = loadStrip();
  const big = {};
  const order = [];
  for (let i = 1; i <= 8; i++){ big[String(i)] = 0; order.push(String(i)); }
  assert.deepStrictEqual(plain(strip.model(big, CATALOG.concat(extraCatalog()), order).map((m) => m.id)), ['4', '5', '6', '7', '8']);
});

test('strip: empty collection gives an empty list', () => {
  const strip = loadStrip();
  assert.deepStrictEqual(plain(strip.model({}, CATALOG, [])), []);
});

function extraCatalog(){
  return ['5', '6', '7', '8'].map((id) => ({ id, emoji: '⭐', stages: [{ name: 'X' + id, dex: Number(id), emoji: '⭐' }] }));
}

test('strip: no arrow controls anywhere in the module or the page', () => {
  const src = read('js', 'ui', 'strip.js');
  assert.doesNotMatch(src, /scrollBy|scrollLeft|wireArrows|strip-arrow|strip-row/, 'arrow/scroll logic must be gone');
  const html = read('index.html');
  assert.doesNotMatch(html, /strip-arrow|strip-row|strip-wrap/, 'arrow markup must be gone');
  const css = read('css', 'main.css');
  assert.doesNotMatch(css, /strip-arrow|strip-row|strip-wrap|overflow-x:\s*auto/, 'arrow/scroll styles must be gone');
});

test('profiles: catch order is saved per kid, cleaned, and kept across reads', () => {
  const ls = (() => {
    const data = {};
    return { data,
      getItem: (k) => (Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null),
      setItem: (k, v) => { data[k] = String(v); },
      removeItem: (k) => { delete data[k]; } };
  })();
  const sandbox = { localStorage: ls, console };
  sandbox.window = sandbox;
  vm.runInNewContext(read('js', 'core', 'store.js'), sandbox);
  vm.runInNewContext(read('js', 'core', 'profiles.js'), sandbox);
  const P = sandbox.PM;

  const created = P.profiles.create({ name: 'Аня', avatar: '🦊', grade: 0 });
  assert.strictEqual(P.profiles.get(created.id).order.length, 0);

  P.profiles.saveActive({ collection: { '4': 0, '1': 0 }, order: ['4', '1', '4', '<x>', 5, '1'] });
  assert.deepStrictEqual(plain(P.profiles.active().order), ['4', '1']);

  // A kid created before the strip existed has no order field: it reads as an empty list.
  const other = P.profiles.create({ name: 'Богдан', avatar: '🐸', grade: 2 });
  P.profiles.setActive(created.id);
  assert.deepStrictEqual(plain(P.profiles.get(other.id).order), []);
});

// ---- AND-42: the strip renders 3D viewers with an emoji fallback layer ----

// A minimal fake DOM element: enough surface for makeIcon/render (className,
// textContent, attributes, children, style, listeners) without a browser.
function makeFakeElement(tag){
  return {
    tagName: tag.toUpperCase(),
    children: [],
    attributes: {},
    style: {},
    listeners: {},
    _className: '',
    _textContent: '',
    set className(v){ this._className = String(v); this.attributes['class'] = String(v); },
    get className(){ return this._className; },
    set textContent(v){ this._textContent = String(v); this.children = []; },
    get textContent(){ return this._textContent; },
    set type(v){ this._type = String(v); },
    get type(){ return this._type || ''; },
    set innerHTML(v){ if (v === '') this.children = []; },
    get innerHTML(){ return ''; },
    setAttribute(name, value){ this.attributes[name] = String(value); },
    getAttribute(name){ return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; },
    appendChild(child){ this.children.push(child); return child; },
    addEventListener(type, fn){ (this.listeners[type] = this.listeners[type] || []).push(fn); },
    dispatch(type){ (this.listeners[type] || []).forEach((fn) => fn({ type })); },
  };
}

// Loads strip.js into a sandbox with a fake DOM and a fake P.model3d, so the tests
// can inspect the built icons and drive the lazy vendor-script load by hand.
// options.loadFails makes the fake vendor load reject, mirroring a failed injection.
function loadStripWithDom(options){
  options = options || {};
  const byId = {};
  const viewers = [];
  const rafQueue = [];
  let loadResolve = null;
  let loadReject = null;
  const loadPromise = new Promise((res, rej) => { loadResolve = res; loadReject = rej; });

  const doc = {
    createElement: makeFakeElement,
    getElementById: (id) => (Object.prototype.hasOwnProperty.call(byId, id) ? byId[id] : null),
    head: makeFakeElement('head'),
  };
  byId.caughtStripMenu = makeFakeElement('div');
  byId.stripCountMenu = makeFakeElement('span');

  const P = {
    t: (key, vars) => String(key).replace(/\{(\w+)\}/g, (_, k) => (vars && vars[k] !== undefined ? String(vars[k]) : '')),
    data: { modelUrl: (dex) => 'assets/models/' + dex + '.glb' },
    settings: { get: (k) => (k === 'animations' ? options.animations !== false : undefined) },
    model3d: {
      viewer: (dex, name, opts) => {
        const v = makeFakeElement('model-viewer');
        v._dex = dex;
        v._name = name;
        v._opts = opts || {};
        viewers.push(v);
        return v;
      },
      load: () => (options.loadFails ? Promise.reject(new Error('vendor script failed')) : loadPromise),
    },
  };

  const sandbox = { console, document: doc };
  sandbox.window = sandbox;
  sandbox.requestAnimationFrame = (fn) => { rafQueue.push(fn); return rafQueue.length; };
  sandbox.PM = P;
  vm.runInNewContext(read('js', 'ui', 'strip.js'), sandbox);

  return {
    strip: sandbox.PM.strip,
    byId,
    viewers,
    // Drain the rAF queue the lazy-src logic defers through (a double rAF).
    flushFrames(){
      let guard = 0;
      while (rafQueue.length > 0 && guard++ < 10){
        rafQueue.splice(0).forEach((fn) => fn());
      }
    },
    resolveLoad(){ if (loadResolve) loadResolve(); },
    rejectLoad(){ if (loadReject) loadReject(); },
  };
}

test('strip: each icon hosts a 3D viewer with the emoji fallback layered on top', () => {
  const { strip, byId, viewers } = loadStripWithDom();
  strip.render([{ id: '4', name: 'B1', dex: 4, emoji: '🔥' }], { total: 10 });

  const icon = byId.caughtStripMenu.children[0];
  assert.strictEqual(icon.tagName, 'BUTTON');
  assert.strictEqual(icon.className, 'strip-icon');
  assert.strictEqual(icon.getAttribute('data-action'), 'open-poke');
  assert.strictEqual(icon.getAttribute('data-arg'), '4');
  // The viewer is the first child, the emoji sits on top of it.
  assert.strictEqual(icon.children[0].tagName, 'MODEL-VIEWER');
  assert.strictEqual(icon.children[1].className, 'strip-emoji');
  assert.strictEqual(icon.children[1].textContent, '🔥');
  // The factory is asked for a deferred src, and the viewer starts without one.
  assert.strictEqual(viewers[0]._opts.deferSrc, true);
  assert.strictEqual(viewers[0].getAttribute('src'), null);
});

test('strip: the emoji layer hides on the viewer\'s first load, revealing the model', () => {
  const { strip, byId, viewers } = loadStripWithDom();
  strip.render([{ id: '4', name: 'B1', dex: 4, emoji: '🔥' }], { total: 10 });

  const icon = byId.caughtStripMenu.children[0];
  const emoji = icon.children[1];
  // While the model loads, the emoji is what the kid sees.
  assert.notStrictEqual(emoji.style.display, 'none');

  // On the viewer's first "load" the emoji hides, revealing the model.
  viewers[0].dispatch('load');
  assert.strictEqual(emoji.style.display, 'none');
});

test('strip: the viewer src is set lazily, only after the vendor script loads', async () => {
  const { strip, viewers, flushFrames, resolveLoad } = loadStripWithDom();
  strip.render([{ id: '4', name: 'B1', dex: 4, emoji: '🔥' }], { total: 10 });

  const viewer = viewers[0];
  // The viewer starts without a src: the emoji is what the kid sees first.
  assert.strictEqual(viewer.getAttribute('src'), null);

  // Flush the paint ticks: the strip kicks off the vendor-script load, but the src
  // waits for it, so the first frame never competes with the 934 KB script.
  flushFrames();
  assert.strictEqual(viewer.getAttribute('src'), null, 'src waits for the vendor script');

  resolveLoad();
  await new Promise((r) => setTimeout(r, 0));
  assert.strictEqual(viewer.getAttribute('src'), 'assets/models/4.glb');
});

test('strip: on a vendor-script failure the emoji stays, so the icon is never empty', async () => {
  const { strip, byId, flushFrames } = loadStripWithDom({ loadFails: true });
  strip.render([{ id: '4', name: 'B1', dex: 4, emoji: '🔥' }], { total: 10 });

  const icon = byId.caughtStripMenu.children[0];
  const emoji = icon.children[1];

  // The vendor script never loads, so the model never loads and the src is never set.
  flushFrames();
  await new Promise((r) => setTimeout(r, 0));

  assert.strictEqual(icon.children[0].getAttribute('src'), null);
  assert.notStrictEqual(emoji.style.display, 'none', 'the emoji fallback stays');
});

test('strip: render rebuilds the icons on every call, one per item in order', () => {
  const { strip, byId } = loadStripWithDom();
  strip.render([
    { id: '4', name: 'B1', dex: 4, emoji: '🔥' },
    { id: '1', name: 'A1', dex: 1, emoji: '🌿' },
  ], { total: 10 });

  const icons = byId.caughtStripMenu.children;
  assert.strictEqual(icons.length, 2);
  assert.strictEqual(icons[0].getAttribute('data-pokemon-id'), '4');
  assert.strictEqual(icons[1].getAttribute('data-pokemon-id'), '1');
  // The count line is rebuilt from the same render.
  assert.notStrictEqual(byId.stripCountMenu.textContent, '');
});