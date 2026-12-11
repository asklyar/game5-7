// 3D models are self-hosted like sprites: every dex number used by the collection
// has a local .glb file, the total stays under budget, and no source file points
// at another origin.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..', '..');

function load() {
  const w = {}; w.window = w; vm.createContext(w);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data/pokemon.js'), 'utf8'), w);
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data/pokemon-extra.js'), 'utf8'), w);
  return w.PM.data;
}

test('models: modelUrl is relative and same-origin', () => {
  const D = load();
  for (const dex of [1, 25, 150, 249, 460]) {
    assert.equal(D.modelUrl(dex), 'assets/models/' + dex + '.glb');
  }
  const dexes = new Set();
  D.pokemon.forEach((p) => p.stages.forEach((s) => dexes.add(s.dex)));
  for (const d of dexes) {
    assert.equal(D.modelUrl(d), 'assets/models/' + d + '.glb');
  }
});

test('models: every used dex number has a local file', () => {
  const dexes = new Set();
  load().pokemon.forEach((p) => p.stages.forEach((s) => dexes.add(s.dex)));
  const missing = [...dexes].filter((d) => !fs.existsSync(path.join(root, 'assets/models', d + '.glb')));
  assert.deepEqual(missing, []);
});

test('models: total size under 80 MB', () => {
  const dir = path.join(root, 'assets/models');
  const bytes = fs.readdirSync(dir).filter((f) => f.endsWith('.glb'))
    .reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0);
  assert.ok(bytes < 80 * 1024 * 1024, 'models are ' + bytes + ' bytes');
});

test('models: no source file references another origin', () => {
  for (const f of ['js/data/pokemon.js', 'js/data/pokemon-extra.js',
                   'js/ui/game.js', 'js/ui/pokemonmodal.js', 'js/ui/strip.js',
                   'js/ui/model3d.js']) {
    assert.doesNotMatch(fs.readFileSync(path.join(root, f), 'utf8'), /https?:\/\//, f);
  }
});