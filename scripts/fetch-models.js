#!/usr/bin/env node
// Fetch 3D model assets (.glb) for every dex id in the game catalog.
// Loads js/data/pokemon.js and js/data/pokemon-extra.js in a vm sandbox
// (same way the unit tests do), then downloads missing/invalid models
// from the Pokemon-3D-api assets repo using curl (project convention:
// curl for all web requests, no third-party runtime deps).

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const MODELS_DIR = path.join(ROOT, 'assets', 'models');
const BASE_URL =
  'https://raw.githubusercontent.com/Pokemon-3D-api/assets/main/models/opt/regular';
const GLTF_MAGIC = Buffer.from('glTF', 'ascii');

// Load the game catalog exactly like the tests do: a vm sandbox where
// `window` points to the sandbox global, then run the data scripts.
function loadCatalogDexIds() {
  const w = {};
  w.window = w;
  vm.createContext(w);
  for (const file of ['js/data/pokemon.js', 'js/data/pokemon-extra.js']) {
    const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
    vm.runInContext(src, w, { filename: file });
  }
  const dexIds = new Set();
  for (const entry of w.PM.data.pokemon) {
    for (const stage of entry.stages) {
      dexIds.add(Number(stage.dex));
    }
  }
  return [...dexIds].sort((a, b) => a - b);
}

// A model file is valid only if it starts with the glTF magic bytes.
function isModelPresentAndValid(file) {
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const head = Buffer.alloc(4);
    fs.readSync(fd, head, 0, 4, 0);
    return head.equals(GLTF_MAGIC);
  } catch (e) {
    return false;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

function download(dexId, dest) {
  const url = `${BASE_URL}/${dexId}.glb`;
  const tmp = `${dest}.part`;
  try {
    // Project convention: use curl for network access, retry once on failure.
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        execFileSync('curl', ['-fsSL', '--retry', '2', '-o', tmp, url], {
          stdio: 'pipe',
          timeout: 60000,
        });
        if (fs.statSync(tmp).size > 0) {
          fs.renameSync(tmp, dest);
          return true;
        }
      } catch (e) {
        if (attempt === 2) throw e;
      }
    }
  } catch (e) {
    return false;
  } finally {
    try { fs.unlinkSync(tmp); } catch (_) { /* ignore */ }
  }
  return false;
}

function main() {
  if (!fs.existsSync(MODELS_DIR)) fs.mkdirSync(MODELS_DIR, { recursive: true });

  const dexIds = loadCatalogDexIds();

  const attempted = [];
  let downloaded = 0;
  let skipped = 0;
  let failed = 0;
  let totalBytes = 0;

  for (const dexId of dexIds) {
    const dest = path.join(MODELS_DIR, `${dexId}.glb`);
    attempted.push(dexId);

    if (isModelPresentAndValid(dest)) {
      skipped++;
      totalBytes += fs.statSync(dest).size;
      continue;
    }

    const before = fs.existsSync(dest) ? fs.statSync(dest).size : 0;
    if (download(dexId, dest)) {
      downloaded++;
      totalBytes += fs.statSync(dest).size - before;
    } else {
      failed++;
    }

    if ((downloaded + failed) % 25 === 0) {
      console.log(`  …${downloaded + failed} attempted (downloaded: ${downloaded}, skipped: ${skipped}, failed: ${failed})`);
    }
  }

  console.log(
    `Summary: ${attempted.length} ids attempted, ${downloaded} downloaded, ` +
    `${skipped} skipped (already present+valid), ${failed} failed, ` +
    `${totalBytes} bytes downloaded`
  );

  if (failed > 0) {
    console.error(`${failed} model file(s) failed to download`);
    process.exit(1);
  }
}

main();