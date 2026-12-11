# 3D Pokémon progress

## Done

### Phase 1 — infrastructure (branch `feat/3d-pokemon-models`)

- `assets/vendor/model-viewer.min.js` — vendored UMD build (934 KB), no third-party requests at runtime.
- `assets/models/` — all 389 `.glb` models self-hosted (73 MB total, 0 failed downloads).
- `scripts/fetch-models.js` — zero-dependency fetch script: loads catalog via `vm`, downloads missing `.glb` via `curl`, atomic `.part` → rename, magic-byte validation, one retry.
- `js/data/pokemon.js` — added `var MODEL = "assets/models/"` and `PM.data.modelUrl(dex)` sibling of `artUrl`.
- `tests/unit/models.test.js` — 4 tests: URL format for all 389 ids, file existence, <80 MB budget, no http(s) origins in source.
- `3d-test.html` — standalone prototype page with dropdown, dex input, "Завантажити з GitHub" button, `<model-viewer>` with drag-to-rotate and auto-rotate.

### Verification

- `npm run test:unit`: 183/183 pass.
- `npm run test:e2e`: 53/53 pass (one badge flake on first run, passed on re-run and in isolation).
- Magic-byte check on sample of 5 models: all `glTF`.
- Working tree clean, both commits on `feat/3d-pokemon-models`.

### Phase 2 — integration into the real UI: DONE (commit `aeac372`)

- `js/ui/model3d.js` (new): lazily injects the vendor script on first card
  open (promise cached, cleared on script error); builds `<model-viewer>` via
  `createElement`/`setAttribute` only (never innerHTML) with the 3d-test.html
  attribute set and a Ukrainian `alt` from `strings.js`.
- `js/ui/pokedetail.js`: sprite renders first and stays on top (z-index 2) until
  the viewer fires `'load'`, then `.ready` fades to 3D. Vendor-script failure
  falls back to sprite-only, no broken layout.
- `css/main.css`: `.pd-art3d` styles on existing tokens; `.ready` opacity
  transition, disabled under reduced motion.
- `index.html`: one script tag for `model3d.js`; the 934 KB vendor file is
  never on the critical path.
- `tests/e2e/models3d.spec.js` (new): same-origin `.glb` request guard +
  sprite-visible-before-load assertions. Suite: 183/183 unit, 55/55 e2e.

### Phase 3 — model optimization: SKIPPED (decision 2026-12-11)

Explored but not applied. Findings worth keeping:

- The 5 heavy models (110: 1.5 MB, 149: 5.4 MB, 150: 7.2 MB, 160: 12.1 MB,
  249: 14.4 MB; 40.6 MB total) are dominated by **animation keyframe data as
  plain float32** (~70% of 249.glb). meshopt/CLI compression does not touch it.
- Best `@gltf-transform/cli optimize --compress meshopt --texture-compress webp`
  result: 31.5% total reduction (40.6 → 27.8 MB), only 110 dropped meaningfully.
- A JS-API animation-reduction pass would need a working `draco3d` decoder under
  Node 26 (`decoderModule.DT_FLOAT32` undefined there) — unresolved.
- If revisiting: the lever is animation data (fewer keyframes / strip unused
  clips), not geometry or textures.

73 MB total is accepted for now; the sprite-first fallback already protects
slow connections for the heaviest models.

### Hotfix — self-hosted Draco decoder (commit `27548ce`)

The vendored model-viewer defaults its Draco decoder to a gstatic.com CDN,
which violates the no-third-party rule. Fix: vendor the decoder under
`assets/vendor/draco/` (draco_decoder.js, draco_wasm_wrapper.js,
draco_decoder.wasm) and point the viewer at it via the class static setter
(`self.ModelViewerElement.ModelViewerElement.dracoDecoderLocation`) before any
model loads. Applied in `js/ui/model3d.js` and `3d-test.html`. Verified on
prod: zero non-same-origin requests, models load, no page errors.

## Key numbers

- 198 families, 389 unique dex ids (range 1–460), 73 MB of 3D models total.
- Median 3D model: 58 KB vs median 2D sprite ~8 KB (7.2×).
- 5 models >1 MB: 249 (14.4 MB), 160 (12.1 MB), 150 (7.2 MB), 149 (5.4 MB), 110 (1.5 MB) — 40.6 MB combined.
- 3D repo coverage: 100% of ids 1–460 (gaps start at 850, all >460).
- License: MIT on the pipeline (models themselves remain Nintendo/Creatures IP — same standing as the existing 2D sprites).