# 3D Pokémon progress

## Done

### Phase 1 — infrastructure (branch `feat/3d-pokemon-models`, 2 commits)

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

## Remaining per the plan

### Phase 2 — integration into the real UI

- `js/ui/pokedetail.js`: render `<model-viewer>` in the detail card only (lazy: `.glb` fetched on open, never on list view).
- Keep `<img>` sprites in the strip/menu/catalog where 8 KB beats 58 KB and 3D adds nothing.
- Poster-frame fallback: for the 5 heavy models (>1 MB: ids 110, 149, 150, 160, 249), show the 2D sprite immediately and stream the 3D in behind it, swapping when `model-viewer` fires `load`.
- Respect the design system: `camera-controls`, `auto-rotate` at 24deg/s, `interaction-prompt="none"`, touch-action locked — matching `3d-test.html` config.

### Phase 3 — optimization & tests (optional but recommended)

- Re-encode the 5 heavy models with `gltf-transform` (the upstream repo's own tool): textures 1024→512, geometry Draco, target ≤2 MB each → total drops from 73 MB → ~35 MB, Lugia from 24 s → ~4 s @ 5 Mbps.
- Extend `tests/e2e/no-third-party.spec.js`: assert `.glb` requests are same-origin, and add a size-budget test (`assets/models/` < 80 MB) so the bundle can't silently bloat.

## Key numbers

- 198 families, 389 unique dex ids (range 1–460), 73 MB of 3D models total.
- Median 3D model: 58 KB vs median 2D sprite ~8 KB (7.2×).
- 5 models >1 MB: 249 (14.4 MB), 160 (12.1 MB), 150 (7.2 MB), 149 (5.4 MB), 110 (1.5 MB) — 40.6 MB combined.
- 3D repo coverage: 100% of ids 1–460 (gaps start at 850, all >460).
- License: MIT on the pipeline (models themselves remain Nintendo/Creatures IP — same standing as the existing 2D sprites).