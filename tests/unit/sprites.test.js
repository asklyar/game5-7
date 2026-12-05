// S01: sprites are self-hosted. Every dex number used by the collection has a local file,
// the total stays small, and no source file points at another origin.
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
  vm.runInContext(fs.readFileSync(path.join(root, 'js/data/names-en.js'), 'utf8'), w);
  return w.PM.data;
}

test('sprites: every used dex number has a local file', () => {
  const dexes = new Set();
  load().pokemon.forEach((p) => p.stages.forEach((s) => dexes.add(s.dex)));
  const missing = [...dexes].filter((d) => !fs.existsSync(path.join(root, 'assets/sprites', d + '.webp')));
  assert.deepEqual(missing, []);
});

test('sprites: total size under 3 MB and README present', () => {
  const dir = path.join(root, 'assets/sprites');
  const bytes = fs.readdirSync(dir).filter((f) => f.endsWith('.webp'))
    .reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0);
  assert.ok(bytes < 3 * 1024 * 1024, 'sprites are ' + bytes + ' bytes');
  assert.ok(fs.existsSync(path.join(dir, 'README.md')));
});

test('sprites: artwork URL is relative and no code references another origin', () => {
  assert.equal(load().artUrl(25), 'assets/sprites/25.webp');
  for (const f of ['js/data/pokemon.js', 'js/ui/game.js', 'js/ui/catalog.js', 'js/ui/strip.js']) {
    assert.doesNotMatch(fs.readFileSync(path.join(root, f), 'utf8'), /https?:\/\//, f);
  }
});

test('names: every stage has an English name shown next to the Ukrainian one', () => {
  const D = load();
  D.pokemon.forEach((p) => p.stages.forEach((s) => {
    assert.ok(D.nameEn(s.dex), 'no English name for dex ' + s.dex);
    assert.equal(D.nameWithEn(s), s.name + ' \u00b7 ' + D.nameEn(s.dex));
  }));
  assert.equal(D.nameEn(1), 'Bulbasaur');
});
