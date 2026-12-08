# PokeMath — Agent Handbook, PRD & Task Tracker

> **If you are an agent that was told "implement `ID`": read sections 0-4 fully, then ONLY your task block in section 7, implement it, update this file (section 0 step 8), and exit.** Do not start other tasks.

Owner: Andrew (delivery director, not a developer; writes English/Ukrainian). Last updated: 2026-12-03.

---
## 0. Agent workflow (follow exactly)

1. `cd` to the repo root. `git fetch origin && git status`. Start from fresh `origin/main`: `git checkout -b <id-lower>-<slug> origin/main` (e.g. `r01-nature-menu`). Never work directly on `main`.
2. Read sections 1-4 of this file, then your task block (section 7). Check its **Status** and **Depends on**: if a dependency is not DONE on `origin/main`, stop and report BLOCKED (set Status: BLOCKED + reason). Do not implement the dependency yourself.
3. If Status is not TODO (someone else is DOING it), stop and report.
4. Set your task's Status to `DOING (<date>)` in this file and commit that first (`<ID>: start`). Keep edits in this file limited to: your task block's Status/Notes, and one appended line in section 9.
5. **Verify before trusting.** Line numbers and file facts below came from an audit on 2026-12-03 and may be stale; confirm in the code. Reproduce the bug/gap first (run it, or write the failing test).
6. Implement the smallest change that satisfies the acceptance criteria (AC). Follow section 3 rules. Do not refactor unrelated code. Do not touch files outside your task's "Files" list unless necessary; if so, say why in your final report.
7. Test: `node --test tests/unit/*.test.js` (note: `npm run test:unit` is currently broken on Node 22, task R04) and, if you touched UI, Playwright e2e (`npx playwright test`) when browsers are available. If tests that were already failing before you started still fail, list them, do not hide them. Never delete or weaken a test to make it pass (exception: R04 may fix tests, with justification).
8. Update this file: Status -> `DONE (<date>, <commit sha>)` or `PARTIAL`/`BLOCKED` with a one-line reason; tick AC boxes you verified; add "Notes for next agents" under your task if you learned something; append ONE line to section 9. Update section 5 (architecture) only if you changed it.
9. Commit with message `<ID>: <what>` (one logical commit or a few; no unrelated changes; do not commit `node_modules`, `.DS_Store`, `test-results/`, secrets).
10. Push: `git fetch origin && git rebase origin/main && git push -u origin <branch>`. If rebase conflicts in this file, keep both sides (other agents' status lines + yours). **If push fails** (e.g. 403 "Cowork blocked this request: only git clone, git fetch ... not git push"), do NOT try workarounds or other hosts; leave the commits on your local branch, and say so in your final report so Andrew can push from his own computer. Never push to `main`; Andrew merges.
11. Final report (short): what changed, files touched, test results (pass/fail counts), anything unverified, follow-ups. Facts separated from assumptions.

### Parallel-work rules
- One task per agent, one branch per task. Tasks marked `Parallel-safe` touch disjoint files. Hot-spot files (merge conflicts likely): `index.html`, `js/game.js`, `js/ui/game.js`, `js/core/strings.js`, `Task.md`. Keep edits there minimal and localised (add, don't reformat).
- New UI strings go in `js/core/strings.js` only, as new keys appended in a clearly named block (e.g. `// R05 settings`) to limit conflicts.
- Never reformat/rename existing code you don't need to change.

---
## 1. Background

**What:** a free, no-account Pokémon-themed learning game for two Ukrainian kids: grade 0 and grade 2 (ages ~5-7). Subjects: **Math, Ukrainian language, Nature ("Я досліджую світ"), English**. A correct answer helps "catch" a Pokémon (collection/Pokédex).
**Users:** two kids (primary), parent Andrew (settings, progress). **Goal:** both kids want to play ~10 min every day and genuinely learn.
**Hosting:** public static site on GitHub Pages. Repo `https://github.com/asklyar/game5-7` (branch `main`). Assumed URL `https://asklyar.github.io/game5-7/` (unverified, task S06). Anyone on the internet can open it.
**Success metrics (local only):** days played/week per kid (>=5), sessions finished (>=80%), no subject <15% of questions, weak-topic accuracy rising.

### Decisions made by Andrew (2026-12-03) — binding
1. **Profiles are per kid** (name + avatar, local), not per grade.
2. **Sound is OFF by default**; everything annoying is opt-in and switchable.
3. **Keep official Pokémon sprites/names** (self-hosting them is fine; see S03 for the unofficial-fan notice).
4. **Andrew personally reviews all Ukrainian-language content** (grade 0/2) before it counts as DONE: content tasks end at `READY FOR REVIEW`, not DONE.

---
## 2. Hard product rules (never violate)
- All UI text in Ukrainian. No hardcoded Ukrainian in code outside `js/core/strings.js` and `js/data/*` (enforced by `tests/unit/no-hardcoded-text.test.js`).
- Big tap targets (>=2 cm / ~64 px CSS), tap-based; no precise drag-and-drop required.
- **No punishment for wrong answers**: no red failure screens, no lives, no score loss, no failing timers. Wrong answer = gentle "спробуй ще" and the right answer can be retried/shown.
- Sound, voice, hints and animations can each be switched off. Default sound OFF. Respect `prefers-reduced-motion`.
- **Nothing leaves the device**: no analytics, no CDN scripts/fonts, no third-party requests, no accounts, no ads, no purchases. All data in localStorage under the `pokemath_` prefix.
- No dark patterns: no guilt/urgency text, streaks never reset to zero (weekly goal + pause day), always a natural stopping point.
- Pre-readers (grade 0): every question must be answerable from pictures/audio, not only text.
- Public site: assume hostile visitors; never commit secrets; never write user-controlled data to `innerHTML`.

---
## 3. Engineering rules
- Vanilla JS, **no build step, no new runtime dependencies**. ES5-style IIFEs on the global `window.PM` namespace (match existing style; no ES modules unless a task says so). devDependency only: `@playwright/test`.
- Smallest, most maintainable solution. Reuse existing patterns (skill contract, strings module, store).
- Skill contract: each skill registers with `PM.skills` (see `js/skills/registry.js`) and `generate(ctx)` returns `{key, prompt, input, answer, options, hint}`; registry validates (e.g. choice items need non-empty `options` containing the answer). Add a unit test per skill (see `tests/unit/skill-*.test.js` / `nat*.test.js` for the pattern).
- Content correctness matters more than volume: facts must be right for NUS grade 0/2; list assumptions in Notes; Andrew reviews.
- Data-driven skills (R03 pattern): Ukrainian text lives in `js/data/*` banks (`PM.data.<area>[skillId]`); skill registration files stay free of Cyrillic. Choice items: options are `[label, emoji]` in data and `{label, emoji}` in items; the answer must equal one label.
- localStorage: always via `PM` store (try/catch, in-memory fallback); validate shape on load.
- Accessibility: visible focus styles, aria labels on icon buttons, contrast, large text, `lang="uk"`.
- Tests are part of the task. New logic = unit test. New screen/flow = e2e assertion.
- Language: code/comments English; UI Ukrainian; this file English.

---
## 4. How to run
- Local: `python3 -m http.server 8000` in repo root, open `http://localhost:8000` (the page does not work from `file://` reliably).
- Unit: `node --test tests/unit/*.test.js` (Node 20 in CI; Node 22 breaks the directory form). E2E: `npx playwright test` (config `playwright.config.js`, helpers `tests/e2e/devices.js`).
- CI: `.github/workflows/test.yml` (unit + e2e on push/PR to main).
- Baseline 2026-12-03: 116 unit tests, 108 pass, 8 fail (3 font tests: `fonts/` missing; hint-dot tests for nat0.fruitveg, nat2.calendar, nat2.ukraine; nat2.ukraine >=3 facts; no-hardcoded-text). Fixing is task R04.
- After R02/R03 (c849299): 69 unit tests, 65 pass, 4 fail: 3 font tests (`fonts/` missing) and no-hardcoded-text (`index.html:9`, Ukrainian meta description). The 8 nature hint-dot/fact tests were removed with the old nature files (they tested local copies, not the code).
- After R04-R09 (branch r04-r09-batch): 86 unit tests, 86 pass (Node 22). E2E: 16 pass, 4 skipped (placeholder describe in `collection-artwork.spec.js`), run in a cloud sandbox with Chromium 1243.

---
## 5. Architecture (audit 2026-12-03; verify before relying)
- **Entry:** `index.html` (~161 lines). Menu is **static HTML** with `data-i18n` / `data-i18n-html` attributes; `PM.applyStrings` (`js/core/strings.js`) overwrites text at load. Script order: data (`js/data/pokemon.js`, `words-en.js`) -> core (`00-pm.js`, `store.js`, `rng.js`, `settings.js`, `strings.js`) -> `skills/registry.js` -> skill files -> `features/no-repeat.js`, `features/sound.js` -> `js/game.js` -> `js/ui/game.js`, `js/ui/catalog.js`.
- **Data flow:** `PM.skills.next(...)` picks a skill via seeded `PM.rnd` -> `generate(ctx)` -> validated item -> `js/ui/game.js` renders it (currently only math keypad and English choices) -> `no-repeat` filter -> correct answer calls `catchPokemon()` (`js/game.js`) -> `collection` + `PM.progress.save` -> `js/ui/catalog.js` renders the Pokédex.
- **Storage:** `pokemath_*` keys; progress currently **one profile per grade** (`pokemath_profile_g0` / `_g2`). `js/core/00-pm.js` is a "foundation shim" (event bus, duplicate guarded `store`, settings UI) that loads before `store.js`; possible shadowing of `store.js` (unverified).
- **Skills present:** math (`math-add20`, `math-addsub60`, `math-times10`), English (`eng-vocab` + `data/words-en.js`, grades 0 and 2), nature (11 skills registered in `js/skills/nature.js`: grade 0 `nat0.animals|seasons|fruitveg|body`, grade 2 `nat2.animalgroups|plants|foodchain|water|calendar|ukraine|safety`). Nature content: `js/data/nature-grade0.js` and `js/data/nature-grade2.js` as `PM.data.nature[skillId] = [{q, a, o:[[label, emoji]...]}]`. Ukrainian skills (R08): grade 0 `ukr0.letters|firstletter|pictureword|syllables`, grade 2 `ukr2.vowels|alphabet|stress|gender|sentence` (`js/skills/ukr.js`, data in `js/data/ukr-grade0.js` / `ukr-grade2.js`).
- **Mode routing (R02):** `js/game.js` mode is `math|en|nature`; `js/ui/game.js` has a keypad path (math), a choice path (English, nature) and `newNatureQuestion()`.
- **Known structural problems:** (fixed in R02/R03: mode routing and the old nat*.js / nat*-data.js / `-final` leftovers and `window.PlantData` dependency;) Pokémon sprites hot-linked from `raw.githubusercontent.com` (`js/data/pokemon.js` ~l.7); `404.html` broken text/path; `_archive/` tracked; README layout stale.
- **Security posture:** no eval/new Function; innerHTML used for static strings and own data (`strings.js` ~l.87, `catalog.js` ~l.74); inline `onerror=` in catalog; no CSP; CI has no `permissions:` block; no secrets found in git history.

---
## 6. Index (status at a glance)
Statuses: `TODO`, `DOING`, `BLOCKED`, `PARTIAL`, `READY FOR REVIEW` (needs Andrew), `DONE`.

| ID | Title | Pri | Size | Depends on | Parallel-safe with | Status |
|---|---|---|---|---|---|---|
| R01 | Fix Nature cards on menu | P0 | S | - | R04, R06, S04 | DONE (2026-12-03, db6c6eb) |
| R02 | Wire Nature gameplay | P0 | M | R01 | R04, R06 | DONE (2026-12-03, c849299) |
| R03 | Load nature data, fix skill bugs, delete leftovers | P0 | M | R02 | R04, R06 | DONE (2026-12-03, c849299; content reviewed by Andrew) |
| R04 | Green tests & CI | P0 | S | - | R01, R05, R06 | DONE (2026-12-03, branch r04-r09-batch) |
| R05 | Reachable settings, sound off by default | P0 | S | - | R04, R06 | PARTIAL (2026-12-03: voice toggle waits for E06, see notes) |
| R06 | Fix 404.html | P0 | S | - | all | DONE (2026-12-03, branch r04-r09-batch) |
| R07 | E2E regression: all subjects playable | P0 | S | R02, R08* | - | DONE (2026-12-03, branch r04-r09-batch) |
| R08 | Ukrainian-language subject (content + wiring) | P0 | L | R02 | R04, S-tasks | READY FOR REVIEW (2026-12-03, branch r04-r09-batch; Andrew checks docs/R08-ukr-review.md) |
| R09 | Repo hygiene & README | P0 | S | R03, R04 | - | DONE (2026-12-03, branch r04-r09-batch) |
| E04 | Per-kid profiles + migration | P1 | M | R02 | R08 | DONE (2026-12-03, branch e04-profiles) |
| S01 | Self-host sprites, zero third-party requests | P1 | M | R02 | E04 | DONE (2026-12-03, branch s01-selfhost-sprites) |
| S02 | Meta CSP, no inline handlers | P1 | S | S01 | - | TODO |
| S03 | Unofficial-fan notice + privacy note | P1 | S | R01 | most | TODO |
| S04 | CI hardening | P1 | S | R04 | most | TODO |
| S05 | Validate stored data | P1 | S | E04 | - | TODO |
| S06 | Confirm Pages URL | P1 | S | - | all | TODO |
| E01 | Daily session (8-10 questions) + "до завтра" | P1 | M | R02, E04 | S-tasks | DONE (2026-12-03, ee67f7e) |
| E02 | Pokédex silhouettes, evolution, daily badge | P1 | M | E01 | E03 | TODO |
| E03 | Gentle weekly streak | P1 | S | E01, E04 | E02 | DONE (2026-12-03, 3d151e1) |
| E11 | Caught-Pokémon strip on menu and game | P1 | S | E04, R02 | E02, E03 | DONE (2026-12-03, branch e11-pokemon-strip) |
| E12 | Pokémon detail card from the strip | P1 | S | E11 | E02 | DONE (2026-12-03, branch e12-pokemon-detail; commit on that branch) |
| U01 | UI redesign for kids 5-7 (calm palette, 4-tile menu, clean game screen, session end) | P1 | L | E01, E11, E12 | - | DONE (2026-12-03, 0e772c2, branch u01-ui-redesign) |
| U02 | Feature batch: grades 1 and 3, 100 new Pokémon, random catch cadence, first-try catches, hints under the task, 2x strip in 3 rows with counts, cheerful sounds | P1 | L | U01 | - | READY FOR REVIEW (2026-12-05, branch u02-feature-batch; Andrew checks Ukrainian content and Pokémon names) |
| E05 | Spaced review (Leitner-lite) | P2 | M | E04 | E06 | TODO |
| E06 | Audio prompts + TTS fallback | P2 | M | R05 | E05 | TODO |
| E07 | Parent area + JSON backup | P2 | M | E04 | E06 | TODO |
| E08 | PWA / offline | P2 | M | S01 | - | TODO |
| E09 | No-fail mini-game between rounds | P3 | M | E01 | - | TODO |
| E10 | Math content review vs NUS | P2 | M | R02 | R08 | TODO |

Recommended order: R01+R04+R05+R06 in parallel -> R02 -> R03 + R08 -> R07, R09 -> E04 -> S01,S03 -> E01 -> E02,E03 -> rest.
Next unblocked: E04 (per-kid profiles, needs R02: DONE), S01 (self-host sprites), S04 (CI hardening, needs R04: DONE), S06 (confirm Pages URL). R05 voice/hints gap needs a decision (see R05 notes). Andrew review queue: R08 Ukrainian content (docs/R08-ukr-review.md), R03 content already reviewed.

---
## 7. Task blocks

Template fields: **Context / Files / Steps / AC / Tests / Out of scope / Notes**. `[ ]` = AC to tick.

### R01 — Fix Nature cards on menu  [P0·S·no deps]
**Context:** Nature cards render as "English"/Math text because they use wrong i18n keys. User sees only Math and English.
**Files:** `index.html`, `js/core/strings.js`.
**Steps:** On the Nature cards (grade 0 and grade 2) set `data-i18n="menu.nature"` and `data-i18n-html="menu.nature0.desc"` / `"menu.nature2.desc"` (audit: grade 0 card ~l.31 used `menu.eng` + `menu.eng0.desc`; grade 2 card ~l.45-46 used `menu.eng` + `menu.math0.desc`). Remove duplicate `menu.nature0.desc` key in `strings.js` (~l.21 and l.24). Check the card's button `data-arg` value.
**AC:** [x] Grade 0 and grade 2 menus show a Nature card titled "🌿 Природа" (existing `menu.nature` string) with existing descriptions; wording needs Andrew's review. [x] Math and English cards unchanged. [x] strings tests pass.
**Notes for next agents (R01, 2026-12-03, db6c6eb):**
- Title is the existing `menu.nature` string "🌿 Природа", not "Я досліджую світ". Andrew to confirm the wording.
- Descriptions: grade 0 `menu.nature0.desc` = "Тварини, час, плоди<br>українською"; grade 2 `menu.nature2.desc` = "Категорії рослин, природа<br>українською". Andrew to review both.
- Removed the earlier duplicate `menu.nature0.desc` key ("Животні, сезони, врожа…", typo). The later key already won, so visible text is unchanged.
- Grade 2 menu has no English card; `menu.eng2.desc` exists but is unused. Not in R01 scope; Andrew to decide.
- Nature buttons still send `data-arg="5,nature"` / `"7,nature"`. Whether they start Nature or Math is R02 (not checked here).
- Verified: headless Chromium on a staged copy of this branch. Card titles/descriptions as above, no console or page errors on load, screenshot checked. Full `npx playwright test` not run (no browsers on the user's machine).
- Unit: 118 tests, 110 pass. The same 8 pre-existing failures as baseline (fonts x3, hint dots x3, nat2.ukraine facts, no-hardcoded-text).
- Git: Task.md was untracked on origin/main, so the R01 start commit adds it to this branch. TASKS.md deletion is still an uncommitted working-tree change (R09). Stale `.git/stale-HEAD-lock-r01` and git lock files need deleting by Andrew.
**Tests:** unit assertion that every `data-i18n*` key in `index.html` exists in strings (add to strings test); smoke e2e checks card text.
**Out of scope:** making Nature playable (R02).

### R02 — Wire Nature gameplay  [P0·M·dep R01]
**Context:** `js/game.js` ~l.62 `MODE = (mode==="en") ? "en" : "math"`, so `nature` plays Math. `js/ui/game.js newQuestion()` has no nature branch; 11 nature skills never called.
**Files:** `js/game.js`, `js/ui/game.js`, `index.html` (game screen choice container), `css/main.css`.
**Steps:** Generalise mode handling so a subject id (`math|ukr|nature|en`) maps to skill-id prefixes (`math.*`, `ukr.*`, `nat0.*`/`nat2.*`, `eng.*` — confirm real prefixes in registry). Add a generic **choice renderer** (text and/or image options, big tiles) reused by English and Nature (and later Ukrainian); keep math keypad path. Wrong answer: gentle retry, no penalty. Correct: existing catch flow. Make `no-repeat.js` work for non-math items (use `item.key`, no `parseInt` on text) and bound the re-roll loop.
**AC:** [ ] Nature playable end-to-end in grade 0 and grade 2 with questions from the matching skills. [ ] Correct answer catches a Pokémon, collection saves. [ ] No console errors. [ ] English and Math behave as before. [ ] No-repeat does not throw on nature items.
**Tests:** unit for mode->skill mapping and no-repeat with choice items; e2e starts Nature in both grades and answers one question.
**Out of scope:** loading nature data/fixing skill internals (R03) — if skills return empty items before R03 lands, coordinate: R03 may be done right after; note outcome.
**Notes (2026-12-03, c849299):** Done together with R03 in one commit. Keyboard only for math. Nature re-roll is bounded (10 tries). Verified headless: nature grade 0 and 2 start with a Nature label, keypad hidden, wrong answer gives retry text, correct answer catches; no page errors. English and math paths re-checked only for load and layout, not a full run. Not run: `npx playwright test` (no browsers on the user machine).

### R03 — Load nature data, fix nature skills, delete leftovers  [P0·M·dep R02]
**Context:** `js/data/nat*-data.js` and `natural-animals-data-final.js` not loaded; skills fall back to empty stubs (`options: []`). `window.PlantData` shared and overwritten by several data files; `nat2-ukraine.js` reads typo `PlantData.ugrainefacts`; `nat0-animals.js` uses undefined `NATURAL_ANIMALS_DATA`; `nat0-body.js` reads `PlantData.plantParts`. Code looks generated (duplicate IIFEs, stub English text).
**Files:** `index.html` (script tags, data before skills), `js/skills/nat*.js`, `js/data/nat*-data.js`, tests; delete `js/skills/nature-skill-file-final.js`, `js/data/natural-animals-data-final.js`, `tests/unit/nature-tests-final.js` (after confirming not referenced).
**Steps:** One namespace per data file (e.g. `PM.data.nat0Body`), update each skill to its own namespace; fix typo; remove undefined globals; ensure every skill returns a valid item with non-empty options containing the answer, Ukrainian text from data/strings. Add a test that calls `generate` 200x per skill with seeds and validates via registry.
**AC:** [ ] All 11 nature skills generate valid items (200 seeded runs each). [ ] No console errors on load. [ ] Leftover files removed. [ ] Facts in data checked for correctness; doubtful ones listed in Notes for Andrew.
**Out of scope:** adding new nature content.
**Notes (2026-12-03, c849299):** Old nat*.js skills and nat*-data.js files deleted (they produced 0/200 valid items). New content: `js/data/nature-grade0.js` (4 skills, 35 questions) and `js/data/nature-grade2.js` (7 skills, 48 questions); skills in `js/skills/nature.js`; tests in `tests/unit/nature.test.js`.
**For Andrew to check (Ukrainian content and facts), priority order:**
- nat2.safety: emergency numbers 101 (fire), 102 (police), 103 (ambulance), 112 (single number). Confirm 102 for police.
- nat2.ukraine: state symbols (blue and yellow flag, trident on the coat of arms, Kyiv is the capital, Ukrainian is the state language), Hoverla is the highest mountain, Carpathians are in the west, Dnipro flows through Kyiv.
- nat2.water: "salty sea, fresh river", evaporation, melting ice into water.
- nat2.animalgroups: whale (Кит) as mammal, bat not used, spider (Павук) as not an insect.
- nat2.plants: root, stem, leaf, flower, fruit with seeds. Option labels have no pictures on purpose.
- nat0.fruitveg: tomato, cucumber and strawberry are left out as ambiguous.
- nat0.animals: domestic vs wild only. Sea and sky animals from the old skill are dropped (no content kept).
- Ukrainian labels: grade 0 uses pictures plus a single word; please check the wording of each question for a 5-year-old.

### R04 — Green tests & CI  [P0·S·no deps]
**Context:** baseline 8 failing unit tests; `npm run test:unit` = `node --test tests/unit` fails on Node 22.
**Files:** `package.json`, `tests/unit/*`, `docs/T23-instructions.md`, possibly data files.
**Steps:** Use `node --test "tests/unit/*.test.js"` (works on Node 20/22). For font tests: either add self-hosted Andika woff2 + OFL license under `fonts/` per `docs/T23-instructions.md` (preferred: self-hosting is privacy-friendly; check `css/main.css` @font-face) or, if fonts cannot be downloaded, mark the 3 tests as pending with a TODO referencing this task. Fix hint-dot/facts/no-hardcoded-text failures by fixing the data/code, not the assertion (unless the assertion is wrong; justify). Confirm CI workflow passes (cannot run GitHub from here; reason about it).
**AC:** [ ] `npm run test:unit` passes on Node 20 and 22. [x] 0 failing unit tests (pending allowed only for fonts if download impossible, documented). [x] CI file unchanged unless needed.

**Notes (2026-12-03, branch r04-r09-batch):** Fonts: Andika woff2 subsets from `@fontsource/andika` 5.3.0 (latin + cyrillic, 400/700), SIL OFL 1.1 in `fonts/`; `@font-face` added to `css/main.css`. `tests/unit/fonts.test.js` now matches these file names, `require`s `assert` (was missing) and checks WOFF2 magic `wOF2` (the old magic bytes could never match). `npm run test:unit` = `node --test tests/unit/*.test.js` (shell glob, works on Node 20 and 22). Verified on Node 22 only: 86/86 pass. Node 20 not run in this session; CI will check it. Meta description moved into the strings module (`applyStrings`), so no Ukrainian stays in index.html.

### R05 — Reachable settings, sound off by default  [P0·S·no deps]
**Context:** no settings button found in `index.html`; `js/core/00-pm.js` builds a settings UI and `js/core/settings.js` holds settings; sound default currently on.
**Files:** `index.html`, `js/core/settings.js`, `js/core/00-pm.js`, `js/features/sound.js`, `css/main.css`, `js/core/strings.js` (block `// R05`).
**Steps:** Verify in browser how settings open (if at all). Add a clear ⚙ button on menu and game screens (large, aria-label from strings). Toggles: sound, voice, hints, animations (+ respects `prefers-reduced-motion` as default for animations). **Defaults: sound OFF, voice OFF.** Persist via store.
**AC:** [x] Settings reachable from menu and game. [ ] 4 toggles work and persist after reload. [x] Fresh profile has sound off. [x] Settings test updated. [x] Existing users: do not silently turn sound on.

**Notes (2026-12-03, branch r04-r09-batch):** Defaults now sound OFF and voice OFF (`js/core/settings.js`, `00-pm.js`). Stored choices are kept, so nobody is switched on silently. Animations default to OFF when the device asks for reduced motion; the `no-anim` body class switches off CSS animations and transitions. Game-screen gear button added (`#gameTopbar` id). Tests: `settings.test.js`, `tests/e2e/settings.spec.js`. **Hints (added 2026-12-03 on request): new "hints" setting (default ON). Each Nature and Ukrainian question has a 💡 button that shows a short hint from strings.js (`hint.<skillId>`); the button is hidden when the setting is off. Hint texts are generic and need Andrew's check. **Still open:** the voice toggle does nothing yet, left as is by decision; see E06.

### R06 — Fix 404.html  [P0·S·no deps]
**Files:** `404.html`. **AC:** [x] Correct Ukrainian text (audit saw "Моливо"/"Доку" typos), [x] link uses relative path that works at `/game5-7/`, [x] no external requests. Keep it static; hardcoded text allowed here only if the test excludes it, otherwise follow strings rule.

**Notes (2026-12-03, branch r04-r09-batch):** 404 page rewritten: Ukrainian text fixed ("Моливо" / "Доку" removed), relative link `index.html` (works under `/game5-7/`), no `data-i18n` dependency, no external requests. Test: `tests/unit/static-pages.test.js`.

### R07 — E2E regression: every subject playable  [P0·S·deps R02, R08 (Ukrainian optional if not yet done: skip it with a note)]
**Files:** `tests/e2e/*`. **AC:** [x] For grade 0 and 2: menu shows Math, Nature, English (and Ukrainian once R08 DONE); [x] each starts and shows a question; [x] answering correctly catches; [x] no console errors; [x] zero requests to non-same-origin hosts (once S01 done; before that, allow sprite host explicitly).

**Notes (2026-12-03, branch r04-r09-batch):** `tests/e2e/subjects.spec.js`: both grades × four subjects (math, Ukrainian, English, Nature): start, question shown, correct answer catches, no console errors, no third-party hosts (`raw.githubusercontent.com` allowed until S01). `baseline.spec.js` menu count updated 4 → 8 (already stale after R01). `collection-artwork.spec.js` had a syntax error that stopped the whole run: fixed the escape and skipped the placeholder describe (it asserted nothing and used undefined helpers; font checks now live in unit tests). Last run in a cloud sandbox with Chromium 1243: 16 passed, 4 skipped. Not yet run on Andrew's machine or in CI.

### R08 — Ukrainian-language subject  [P0·L·dep R02]
**Context:** missing completely. Old tracker section "D-Ukrainian language" never done.
**Files:** new `js/skills/ukr-*.js`, `js/data/ukr-*.js`, `tests/unit/ukr-*.test.js`, `index.html` (card + scripts), `js/core/strings.js` (block `// R08`).
**Content (verify against NUS programme; list assumptions):**
- Grade 0: recognise letters (upper/lower), first sound of a picture word, vowel vs consonant, syllable count by clapping/tiles, simple word-picture matching.
- Grade 2: vowels/consonants, hard/soft, syllables and stress (choose stressed vowel), word endings/gender, simple spelling choice (е/и, і/и basics only if confident), sentences (capital letter, end mark).
**Steps:** follow the skill contract; choice/tile questions (no typing for grade 0); use picture emoji; each skill >=20 distinct items, hints optional. Keep items strictly correct; omit anything uncertain and list it in Notes.
**AC:** [x] 4+ skills for grade 0 and 4+ for grade 2 registered and playable. [x] 200 seeded generate runs valid. [x] Menu card visible both grades. [ ] **Status ends at READY FOR REVIEW** with a review checklist of all items (table: prompt, answer, rule) in Notes for Andrew.

**Notes (2026-12-03, branch r04-r09-batch):** Grade 0 (age 5): `ukr0.letters` (small → capital letter), `ukr0.firstletter` (picture → first letter), `ukr0.pictureword` (picture → word), `ukr0.syllables` (picture → number of syllables). Grade 2 (age 7): `ukr2.vowels` (vowel or consonant), `ukr2.alphabet` (next letter, 32-letter alphabet without ь), `ukr2.stress` (stressed syllable), `ukr2.gender` (він / вона / воно), `ukr2.sentence` (capital letter and end mark). Content: `js/data/ukr-grade0.js`, `js/data/ukr-grade2.js`; skill registration: `js/skills/ukr.js` (no Cyrillic). Facts checked by code at build: syllable count equals vowel-letter count, alphabet order, stressed syllable is one of the word's syllables. Words in `ukr2.stress` and genders in `ukr2.gender` are standard-form picks, **not yet checked by a Ukrainian teacher**. Review checklist with every item: `docs/R08-ukr-review.md`. UI: mode `ukr` uses the shared choice flow (`newChoiceQuestion` in `js/ui/game.js`, also used by Nature); pictures show in `#questionEmoji`. Tests: `tests/unit/ukr.test.js` (200 seeded runs per skill), e2e in `subjects.spec.js`. Open point: grade 0 `pictureword` asks children to read simple words; confirm that matches the grade 0 programme.

### R09 — Repo hygiene & README  [P0·S·deps R03, R04]
**Files:** `README.md`, `.gitignore`, `_archive/`, `TASKS.md` (deleted in working tree), `test-results/`.
**Steps:** `git rm -r --cached _archive` (move useful skills to a local note outside the repo or delete; ask Andrew only if unsure), commit the `TASKS.md` deletion (superseded by this file; old content in git history), update README layout/links/test commands/Pages URL, point README to `Task.md`.
**AC:** [x] README accurate. [x] `git ls-files` free of `.DS_Store`, `.obsidian`, `test-results`. [x] No secrets.

**Notes (2026-12-03, branch r04-r09-batch):** `_archive/` removed from the repo (two old project-management notes and Obsidian config copied to a folder outside the repo; git history keeps them). `TASKS.md` deleted (superseded by this file). `.gitignore` adds `.claude/` and `playwright-report/`. `git ls-files` has no `.DS_Store`, `.obsidian`, `test-results` or `_archive`. README rewritten for the current layout, test commands and saves. Pages URL still unconfirmed (S06).

### E04 — Per-kid profiles + migration  [P1·M·dep R02]
**Decision:** per kid, local only. **Do this early; other engagement tasks depend on the schema.**
**Context:** progress keyed per grade (`pokemath_profile_g0/_g2`).
**Files:** `js/core/store.js` (or `00-pm.js` — resolve which store is live first), `js/game.js`, new `js/ui/profiles.js`, `index.html`, `css/main.css`, strings block `// E04`.
**Design (minimal):** `pokemath_profiles` = `{version:1, order:[id..], active:id}`; `pokemath_p_<id>` = `{name, avatar(emoji/Pokémon id), grade:0|2, collection, stats, settingsOverride?}`. Start screen: pick kid card (big avatar + name) or "+ новий гравець" (name via simple input, max 12 chars, sanitised, grade choice). Profile switcher reachable but not in the way. Max 4 profiles.
**Migration:** on first load, if `pokemath_profile_g0/g2` exist, create profiles "Гравець 0 клас" / "Гравець 2 клас" with their data; keep old keys untouched (rollback), mark migrated flag.
**AC:** [x] Two kids of the same grade have separate collections. [x] Existing progress preserved. [x] Names are rendered with `textContent` (no innerHTML). [x] Unit tests for create/switch/migrate/corrupt data (tests/unit/profiles.test.js, 16 tests). [x] e2e: create two kids, catch in one, other unchanged (tests/e2e/profiles.spec.js, 5 tests).
**Status:** DONE (2026-12-03, branch e04-profiles, commit see git log).
**Notes for next agents:** Store used is `js/core/store.js` (it overrides the shim in `00-pm.js`). Storage: `pokemath_profiles` index `{version,order,active,migrated}`; `pokemath_p_<id>` record `{name,avatar,grade,collection,score,caught,stats}`. Logic is in `js/core/profiles.js` (pure, Node-testable); UI in `js/ui/profiles.js`. Legacy `pokemath_profile_g0/_g2` keys are never written again (rollback). `PM.progress` is kept for old tests only.
**Assumptions (for Andrew to confirm):** (1) One collection per kid across Grade 0 and Grade 2 games (was one per grade before). (2) Boot routing: no kid -> create form; exactly one kid -> straight to menu; several -> "Хто грає?" picker. (3) The kid's grade is stored but does not yet filter the menu (both grades still shown). (4) Avatars are a fixed emoji list (8); the default is the fox. (5) No delete-kid action yet (not in AC). (6) Names: angle brackets and control characters stripped, max 12 characters on input.

### S01 — Self-host sprites, zero third-party requests  [P1·M·dep R02]
**Context:** sprites hot-linked from `raw.githubusercontent.com/PokeAPI/sprites/...` (`js/data/pokemon.js`); child IP leaks. Andrew decided to keep official sprites.
**Steps:** download only the sprites actually used by the collection (check `pokemon.js` list), store under `assets/sprites/<id>.png` (or webp), update URLs, keep a fallback emoji/placeholder on load error, note source and licence in `assets/sprites/README.md` (sprites are © Nintendo/Game Freak; non-commercial fan use). Keep total size reasonable (<3 MB; resize if needed).
**Status:** DONE (2026-12-03, branch s01-selfhost-sprites). Offline AC only partly met, see notes.
**AC:** [x] No request to any other origin (e2e `tests/e2e/no-third-party.spec.js`: menu, catalog, game). [x] Collection art unchanged visually (same official artwork, resized 475px -> 192px WebP; largest display size is 120px; not compared pixel by pixel). [ ] Works offline after load: sprites are plain same-origin files with no external dependency, but true offline needs the service worker (E08); not tested offline.
**Note:** do the download step with network access; if blocked, report BLOCKED with the exact list of needed files.

**Notes for next agents (S01):** 200 sprites in `assets/sprites/<dex>.webp` (192x192, 1.7 MB), source/licence in `assets/sprites/README.md`. `PM.data.artUrl(dex)` in `js/data/pokemon.js` is the single place building sprite URLs (`js/ui/game.js` now calls it). The emoji fallback via inline `onerror` is unchanged (S02 will replace it). `tests/unit/sprites.test.js` fails when a used dex has no file or the folder exceeds 3 MB. `subjects.spec.js` no longer allows `raw.githubusercontent.com`. Adding a Pokémon means adding its `<dex>.webp`. Assumption: WebP at 192px is acceptable (all targets of Chromium/Safari 14+); PNG originals were not kept.

### S02 — Meta CSP, no inline handlers  [P1·S·dep S01]
**Steps:** remove inline `onerror=` (`catalog.js`) and inline styles/scripts as needed; add `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'">` plus `<meta name="referrer" content="no-referrer">`. (Meta CSP cannot do `frame-ancestors`; accept.) Replace inline `style="display:none"` by CSS classes if the policy requires it.
**AC:** [ ] No CSP violations in console across all screens. [ ] e2e covers menu, game, catalog, settings.

### S03 — Unofficial-fan notice + privacy note  [P1·S·dep R01]
**Steps:** footer/About screen (Ukrainian, via strings): unofficial non-commercial fan project, not affiliated with or endorsed by Nintendo, Game Freak or The Pokémon Company; Pokémon names/images belong to their owners; no data collected, progress stays on this device. Link from menu; also add to README. No ads/donations/monetisation ever (IP risk).
**AC:** [ ] Notice reachable in 1 tap from menu. [ ] README matches.

### S04 — CI hardening  [P1·S·dep R04]
**Steps:** add `permissions: contents: read` to `.github/workflows/test.yml`; pin actions by commit SHA (look up SHAs from the official repos' tags, don't invent); optional `.github/dependabot.yml` for npm and actions. **AC:** [ ] Workflow syntax valid (`python -c "import yaml"` or actionlint if present). [ ] No secrets in workflow. Note: branch protection on `main` must be set by Andrew in GitHub settings; list instructions in Notes.

### S05 — Validate stored data  [P1·S·dep E04]
**Steps:** schema-check every localStorage object on load (types, ranges, known Pokémon ids, string length caps); on corruption, back up raw string under `pokemath_corrupt_<ts>` (cap 1 backup) and reset that profile safely; never throw. **AC:** [ ] Unit tests with garbage/oversized/wrong-type inputs. [ ] Game still starts with poisoned storage (e2e).

### S06 — Confirm Pages URL  [P1·S·no deps]
**Steps:** check `https://asklyar.github.io/game5-7/` responds (fetch only) and that paths (`/game5-7/` base) work, README/404 use correct URL. **AC:** [ ] URL documented in section 1 and README. If it does not load, report instead of guessing.

### E01 — Daily session + "до завтра"  [P1·M·deps R02, E04]
**Status:** DONE (2026-12-03, ee67f7e)
**Design:** "Грати" starts a session of 8 questions (setting: 6/8/10), mixed across subjects of the kid's grade (or the subject picked); progress bar as dots (not a timer); after the last question: catch-reveal screen (the Pokémon earned, count of correct), then "До завтра!" screen with buttons "Ще раз" (optional) and "Вихід". Wrong answers just move on after a retry, session length is fixed regardless; the kid always catches something (no zero-reward sessions).
**AC:** [x] Session always ends (unit + e2e); [x] no failure state (wrong try = retry, no lives or timer); [x] stats saved per profile (sessions, lastDate, asked and correct per subject; e2e); [x] unit tests for session builder (balance, neighbours, no repeats via seen keys, day key); [x] e2e full session (`tests/e2e/session.spec.js`).
**Notes for next agents (E01, 2026-12-03):**
- Code: `js/core/session.js` (pure builder, stats, day key; `PM.session`), `js/ui/session.js` (menu picker, dots, end screens; `PM.sessionUI`). Question flow hooks are in `js/ui/game.js` (`newQuestion` uses MODE `session` and the planned subject; `checkChoice`/`checkEnglish` call `onCorrect`/`onWrong`; `closeModal` calls `afterCatch`). Strings block `// E01`.
- Assumptions for Andrew: (1) the session is a new "Грати сьогодні" button above the per-subject cards; the per-subject Play buttons are unchanged and still endless with no stats. (2) The session always mixes all four subjects for the kid's grade; subject-only sessions are supported by the builder (`plan(size, [subjects])`) but not in the UI. (3) Size 6/8/10 is chosen on the menu and saved as setting `sessionSize`, not in the settings panel. (4) A wrong answer is retried, not skipped, so every question ends in a catch. (5) Stats `correct` counts first-try answers only. (6) Leaving via menu or catalog mid-session ends it without stats.
- Known: grade 2 Ukrainian questions may show 2-3 options (existing R10 exemption), so the e2e waits for any options. The reveal list shows names from `pokemon.js` only.
- Not done here: daily badge and streak (E02, E03).
- Environment: the repo pins @playwright/test 1.65, which wants a Chromium build the cloud sandbox did not have; e2e ran on system Chrome through a local config outside the repo.

### E02 — Pokédex silhouettes, evolution, daily badge  [P1·M·dep E01]
**Status:** READY FOR REVIEW (2026-12-08, branch and-13-daily-badge, PR asklyar/game5-7#26; badge via AND-13, subtasks AND-25..AND-28). The Ukrainian badge copy needs Andrew's review (binding decision 4). Silhouettes/evolution were re-homed: the catalog shows locked ❔ cards (dashed border) and the detail card shows the evolution chain (AND-13 notes).
**Design:** catalog shows uncaught as dark silhouettes with "?"; each finished session today gives one daily badge on the home screen (visible sticker/medal, resets visually each day but history kept); evolution stage tied to number of correct answers (check existing `stage` data in `pokemon.js`). **AC:** [x] silhouettes (shipped as locked ❔ cards, not dark silhouettes), [x] badge persists per profile/day (local date), [x] tests for date logic incl. midnight and timezone (use local date).
**Notes for next agents (E02 badge, 2026-12-08):**
- Code: `badgeView(stats, today)` in `js/core/session.js` (reads `stats.days` via `PM.streak.cleanDays`; pure, no DOM). UI: `renderBadge()` in `js/ui/session.js`, called from `refreshMenu()`. Markup `#dailyBadge` / `#badgeMedal` / `#badgeLine` above the weekly streak row in `index.html`. CSS block `// E02 daily badge` in `css/main.css` (`.daily-badge`, `.badge-medal`, `.badge-line`; the glow stops under `prefers-reduced-motion`). Strings block `// E02 daily badge` (`badge.aria`, `badge.earned`, `badge.none`). Tests: `tests/unit/badge.test.js` (8), `tests/e2e/badge.spec.js` (4).
- Known flake (pre-existing, also hits `streak.spec.js`): the fixed 8-answer loop hangs when the final answer earns no catch (no next question comes). The badge spec waits for the feedback to clear OR `#sessionEnd` to go active; the same fix can be applied to the shared helper if the streak spec still flakes.

### E03 — Gentle weekly streak  [P1·S·deps E01, E04]
**Status:** DONE (2026-12-03, 3d151e1)
**Design:** "Цього тижня: N з 7 днів" as 7 dots; weekly goal 4; one free "pause day" per week auto-applied; no counter reset to zero ever, no "you lost" text; a missed day shows nothing negative. **AC:** [x] pure function with tests (week boundaries Monday-start, year boundary, DST; unit `tests/unit/streak.test.js`), [x] no negative copy (unit test on `streak.*` strings; Andrew to review wording). [x] e2e and 360x640 layout check (`tests/e2e/streak.spec.js`, 3/3 pass; see notes).
**Notes for next agents (E03, 2026-12-03):**
- Code: `js/core/streak.js` (pure, `PM.streak`: `weekStart`, `addDays`, `cleanDays`, `addDay`, `weekView`; local day keys, calendar math on the key via Date.UTC, no ms math). UI: `renderWeek()` in `js/ui/session.js`, called from `refreshMenu()` and at the end of `finish()`. Row markup `#weekStreak` inside `.session-box` on the menu (under the size picker). CSS block `E03` at the end of `css/main.css`. Strings block `// E03`.
- Storage: `stats.days` in the kid's profile, sorted unique local keys, capped at the newest 60, written only when a daily session finishes (`finish()`). Invalid stored values are ignored on read.
- Assumptions for Andrew: (1) "N" in "Цього тижня: N з 7 днів" counts played days only; (2) the pause day is a dot shown dashed; it covers a missed day only when exactly one past day of the week is unplayed (two or more missed = no pause); (3) goal met = played + pause >= 4; (4) today is never a missed day; (5) week = Monday to Sunday; (6) no text for a missed day at all, the empty dot is neutral; (7) the row is hidden when no kid is active.
- Verified 2026-12-03 (Chromium 158, 360x640, DPR 1): e2e streak 3/3, full e2e 38 pass + 4 skipped (placeholder). At scroll top the weekly row sits at y 568-677: title and first dots visible, the rest needs a scroll; no overlap with other menu controls, no horizontal scroll, no console errors. The game screen was already taller than the viewport before E03 (answers below the fold); E01 added 59px to that. Unit tests do not set TZ; DST cases are checked by key arithmetic, not by a real Europe/Kyiv clock.



### E05 — Spaced review (Leitner-lite)  [P2·M·dep E04]
**Design:** per profile per item key: box 1-3; wrong -> box 1 (return within the same/next session), right -> next box (return after 1/3/7 days); session builder mixes ~30% due items. Evidence is from adult studies; keep it simple. **AC:** [ ] deterministic unit tests with injected clock; [ ] storage size bounded (cap items per profile, drop oldest); [ ] parent can see weak topics (feeds E07).

### E06 — Audio prompts + TTS fallback  [P2·M·dep R05]
**Design:** play button on each question; first try pre-recorded Ukrainian audio `assets/audio/<key>.mp3` if present, else Web Speech `uk-UA` if a matching voice exists, else hide the button (visible "no voice" state in settings). Voice OFF by default. Availability of uk-UA voices is unverified across devices; test on Andrew's tablet(s). Recording audio is a content task for Andrew (list needed phrases first). **AC:** [ ] feature detection never throws; [ ] respects voice toggle; [ ] list of top-N phrases to record exported to Notes.

**Implementation note (2026-12-03, from R05):** the `voice` setting already exists in the settings panel (default OFF) and does nothing yet. Wire it to speech: when `PM.settings.get("voice")` is true, read `prompt.speak` or the question text aloud. Keep the default OFF. Also reuse the same setting in the UI, do not add a second toggle.

### E07 — Parent area + JSON backup  [P2·M·dep E04]
**Design:** hold-for-3-seconds gate (not security, just kid-proofing) -> weekly summary per kid (days played, correct %, per subject, weak topics from E05), settings, **Export** (download JSON of all profiles) and **Import** (validate with S05 schema before applying; confirm dialog in-page, no `alert`). **AC:** [ ] round-trip test export->import; [ ] malicious/oversized file rejected; [ ] no data leaves device.

### E08 — PWA / offline  [P2·M·dep S01]
**Design:** `manifest.webmanifest` (name, icons, `display: standalone`, `lang: uk`), `sw.js` cache-first for same-origin assets with versioned cache name and cleanup; must work under `/game5-7/` scope; update flow without breaking kids' progress. **AC:** [ ] installable; [ ] offline after first load (e2e `context.setOffline`); [ ] cache bump documented in section 4.

### E09 — No-fail mini-game  [P3·M·dep E01]
**Design:** optional ~20s tap-to-catch bonus between rounds; no fail state, can be skipped, disabled with animations off. **AC:** [ ] skip always visible; [ ] reduced-motion variant.

### E10 — Math content review vs NUS  [P2·M·dep R02]
**Scope:** compare existing math skills (add20, addsub60, times10) with NUS grade 0/2 expectations (find sources; do not invent). Output: gap list + proposed skills (word problems, compare numbers, shapes, measurements, time/clock, money). **AC:** [ ] gap table with sources; [ ] new tasks appended as `E10a...` blocks (do not implement).

### E11 — Caught-Pokémon strip on menu and game  [P1·S·deps E04, R02]
**Context:** kids want to see the Pokémon they already caught at all times, not only in the Pokédex. A small row of caught Pokémon icons stays visible on the main menu and during play, so every new catch visibly adds to the row.
**Decision (assumed, Andrew may change):** placement = bottom-left corner, one horizontal row of icons in catch order (oldest first, new ones appended at the end), wrapping to a new row when full. Not a vertical column.
**Files:** `index.html` (strip container on menu and game screens), `js/ui/strip.js` (new, render only), `js/ui/game.js` and the menu code (call the renderer on show and after each catch), `css/main.css`, `js/core/strings.js` (block `// E11`), `tests/unit/strip.test.js`, `tests/e2e/strip.spec.js`.
**Steps:**
1. Pure function `PM.strip.model(collection, catalog)` returns the ordered list of caught Pokémon (ids that exist in `js/data/pokemon.js`; unknown or duplicate ids dropped). Unit-test it.
2. Renderer builds icons with `createElement` and `textContent` only (no `innerHTML`). Each icon is the same sprite the Pokédex uses, about 48 px CSS, with `aria-label` = Pokémon name from data. Icons are decorative: not tappable in this task.
3. Strip is fixed to the bottom-left of the menu and game screens. It must never cover the question, the answer tiles, the keypad or the 💡 / ⚙ buttons. Reserve space in the layout (padding on the content area) rather than overlapping.
4. Empty state (no catches yet): a single gentle Ukrainian line from strings, e.g. a prompt to catch the first Pokémon. No negative text.
5. Newly caught icon: short pop-in animation; no animation when the animations setting is off or `prefers-reduced-motion` is set.
6. Strip data is per active kid profile (E04). Switching kids re-renders the strip.
7. Wraps; no horizontal scroll at 360 px width. If more than 30 icons, the row keeps wrapping and the strip scrolls vertically inside its own box (max height ~ 30% of the screen); open question for Andrew on the cap.
**AC:**
- [x] Caught Pokémon appear in the strip on the menu and on the game screen, in catch order.
- [x] A new catch adds exactly one icon at the end, without a page reload.
- [x] Strip never overlaps answer tiles, keypad, 💡 or ⚙ at 360×640 and 768×1024 (checked by screenshot).
- [ ] Two kids on the same device see their own strips (depends on E04).
- [ ] No `innerHTML` used; names rendered with `textContent`.
- [ ] Animation respects the animations setting and reduced motion.
- [ ] No new third-party requests (sprites come from the same source as the Pokédex; if S01 is not DONE, the strip inherits that open item and must not add a new host).
**Tests:**
- Unit: model order, duplicates, unknown ids, empty collection, cap/overflow count.
- E2E: catch one Pokémon, icon appears on menu and in game; reload keeps it; with two profiles each strip is separate; no console errors.
- Visual: screenshot at 360×640 on menu and game, checked by eye (no overlap).
**Out of scope:** tapping an icon to open the Pokémon card; Pokédex silhouettes (E02); daily badge (E02); changing the Pokédex layout.
**Notes for next agents:** this is a requirement added on 2026-12-03 by Andrew; the placement and the cap are assumptions (see Open questions). Do not start until E04 is DONE on `origin/main`.


### E12 — Pokémon detail card from the strip  [P1·S·dep E11]
**Context:** Andrew (2026-12-03): on every screen the small caught-Pokémon cards in the strip (E11) should be tappable. A tap opens a pop-up with the full information about that Pokémon and its evolutions.
**Decision (assumed, Andrew may change):** the pop-up opens over the current screen (menu or game). Closing it returns to the same screen and does not change the question or the score. The chain lists every evolution in order; the current form is highlighted, forms above it are dimmed (same rule as the Pokédex chain in E02 / catalog). Only data that exists in `js/data/pokemon.js` is shown (name, sprite or emoji, stars, ability, evolution order). The data has no flavour text, so no description text is invented.
**Files:** `js/ui/strip.js` (icons become buttons), `js/ui/pokedetail.js` (new: pure `model` + DOM `open`/`close`), `index.html` (overlay markup and script tag), `js/game.js` (actions `open-poke`, `close-poke`), `css/main.css`, `js/core/strings.js` (block `// E12`), `tests/unit/pokedetail.test.js`, `tests/e2e/pokedetail.spec.js`.
**Steps:**
1. `PM.pokeDetail.model(collection, catalog, id)` returns null for a Pokémon that is not caught, otherwise name, sprite, stage, total stages, stars, ability, next name and the chain. Reuse `PM.strip.orderIds` for the caught check.
2. Strip icons become `<button type="button">` with `data-action="open-poke"` and `data-arg=<id>`; size at least 64 px.
3. Overlay `#pokeDetail` reuses the `.overlay` / `.modal` look. Opening focuses the close button; closing restores focus to the element that opened it. Escape and a tap on the dark backdrop also close it.
4. Build with `createElement`, `textContent` and attributes only (no `innerHTML` with data). All labels in `js/core/strings.js`.
5. No animation dependency: the open state is a class toggle; existing reduced-motion and animation-off rules apply to the `pop` animation already in `.modal`.
**AC:**
- [x] Tapping any strip icon on the menu opens the card for that Pokémon.
- [x] Tapping any strip icon on the game screen opens the card; the question and score are unchanged after closing.
- [x] The card shows the current name, sprite (emoji fallback), stars, ability and every evolution in order, with the current form highlighted.
- [x] Close button and Escape close the card (e2e). Backdrop tap is coded but NOT e2e-tested; focus return is coded, not asserted.
- [x] Tap targets (strip icons and close button) are at least 64 px (strip icons verified by computed size; close button uses the btn class, min-height 64 px in CSS).
- [x] No Cyrillic outside `js/core/strings.js` and `js/data/*` (no-hardcoded-text test green); no `innerHTML` with data; no new third-party requests (no-third-party e2e green).
- [x] No console or page errors (asserted in both e2e tests).
**Tests:**
- Unit (`tests/unit/pokedetail.test.js`): null for uncaught / invalid stage / unknown id; first, middle and last form; single-stage Pokémon; chain order and done flags; star values.
- E2E (`tests/e2e/pokedetail.spec.js`): catch one Pokémon, open card from the menu strip, chain length equals the data; open card from the game strip, question text unchanged after close; close by button; icon width >= 64 px; no page errors.
- Visual: screenshot at 360×640 for menu card and game card, checked by eye.
**Out of scope:** Pokémon flavour text or descriptions (needs content and Andrew's review); changes to the Pokédex layout; evolution animations; sound.
**Notes for next agents:** Locked evolution names are shown dimmed, as the Pokédex chain already does. If Andrew prefers hiding unseen names, change `model.chain` only.
**Status:** DONE (2026-12-03, branch e12-pokemon-detail).
**Notes for next agents (E12, 2026-12-03):**
- Strip icons are now `<button>` elements, 64 px, with `data-action="open-poke"`. The card is `#pokeDetail` in `index.html`, rendered by `js/ui/pokedetail.js` (`PM.pokeDetail.model/open/close`). Actions are in the delegation map in `js/game.js`.
- Data has no flavour text, so the card shows name, sprite, stars, ability, "form X of Y", next form and the full chain. A description per Pokémon is a content task for Andrew to decide and review.
- On a 360×640 screen the card scrolls inside itself; the close button sits below the chain. Andrew to say if he wants a more compact layout.
- Locked evolutions are shown dimmed with their names, same as the Pokédex chain. Hiding unseen names is a one-line change in `model.chain` if Andrew prefers.
- Tests: unit 118/118 (5 new in `tests/unit/pokedetail.test.js`). E2E: 30 passed, 4 skipped (existing placeholder describe in `collection-artwork.spec.js`), run in cloud Chromium 1243. The device has no Playwright browsers, so the e2e run was done on a clean clone of origin/main with these files copied in.

---
- Notes for next agents (E11, 2026-12-03, branch e11-pokemon-strip):
  - Placement changed on 2026-12-03 (review fix): the strip is now in the page flow directly under the title on the menu and directly under the top bar on the game screen. The previous bottom placement was below the fold at 360x640 (menu strip at y~2300 of 2800 px; game strip at y~735 of a 640 px viewport), so kids could not see it. A fixed bottom-left strip would cover the keypad at 360x640 (the game is ~1100 px tall). Andrew to confirm: keep top placement (current), or ask for fixed bottom-left after the game screen is made compact.
  - Catch order is stored per kid as `order` (array of ids) in the profile record (`js/core/profiles.js`). JS object keys for numeric ids lose insertion order, so a separate array is needed. Old saves have no order: their caught Pokémon follow in numeric id order and are placed before the first new catch.
  - Files: `js/ui/strip.js` (pure `orderIds`/`model`, DOM `render`), containers `#caughtStripMenu` and `#caughtStripGame` in `index.html`, `refreshStrip()` in `js/game.js`, catch hook in `js/ui/game.js`.
  - Icons use the same PokeAPI sprite URL as the Pokédex, so they load from raw.githubusercontent.com until S01. The e2e third-party check was not added here.
  - Pop-in animation is off with `body.no-anim` and under `prefers-reduced-motion`.
  - Open for Andrew: icon cap. Currently the strip wraps and scrolls inside a box of at most 30% of the screen height, with no hard cap.
  - Verified: unit 109/109 pass (`tests/unit/strip.test.js` adds 6). E2E: full suite 27 passed, 4 skipped (the pre-existing placeholder). Run with system Chrome in a cloud sandbox, not on the user machine. Screenshots checked at 360x640 and 768x1024.

### U01 — UI redesign for kids 5-7  [P1·L·deps E01, E11, E12]
**Status:** DONE (2026-12-03, implementation 0e772c2, branch u01-ui-redesign; not pushed)
**Context:** Owner wants a calm, readable UI (Mac browser primary; iPad and iPhone Safari too). Old UI: diagonal gradient, thick black outlines and hard shadows, two grade columns, busy top bar, contrast failures, red used everywhere.
**Files:** `index.html`, `css/main.css`, `js/core/strings.js` (new keys in a `// U01 redesign` block), `js/core/session.js`, `js/core/profiles.js`, `js/core/00-pm.js` (settings buttons), `js/game.js`, `js/ui/game.js`, `js/ui/session.js`, `js/ui/profiles.js`, tests.
**Steps:**
1. Palette as CSS variables on `:root` (night theme overrides the same variables): flat bg `#F4F8FB`, night `#14213D` / card `#1D2B44`, text navy `#1D2B44`, red `#E63946` only for the primary action per screen (Грати / Далі / Ще раз), secondary = white + 2px navy outline, subject tiles Math `#FFD166`, Ukrainian `#A8E6CF`, English `#BDE0FE`, Nature `#CDEAC0` with dark text. Correct = green tile + check mark; wrong = soft amber + "Спробуй ще" (no red, no shake). All text/background pairs >= 4.5:1 (large >= 3), checked by a Python script. Type scale: question 72px desktop / 48px phone, answer tiles 40px bold, buttons 28px, body >= 24px (>= 20px phone), title 48px.
2. Menu: grade from the active profile (0 -> LEVEL 5, 2 -> LEVEL 7); 4 whole-tile subject buttons (2x2); header: avatar+name (switch profile) left, icon-only settings and theme right; caught strip + "Колекція"; one big red "Грати" = last played subject (stored per profile, default Math).
3. Game: back arrow, 8 progress dots (centered), settings icon; centered question; 2x2 answer tiles (min 140px desktop, 96px phone); hint below tiles; caught strip at the bottom; fits 1440x900 and 390x844 without scrolling.
4. Catch celebration is the only motion (sprite scale-in + soft glow ~600ms), one red "Далі!" button, small "Колекція" secondary. Static with `body.no-anim` / reduced motion.
5. Every play is a session of 8 questions of the chosen subject; after the 8th catch a calm end card "Молодець! До завтра!" lists the Pokémon caught this session; "Ще раз" (primary) and "Меню". No timer, no score loss.
6. Catalog, profiles, settings, detail card use the same tokens.
**AC:** [x] palette/contrast verified (script output in Notes) [x] menu 4 tiles for the active grade, no grade columns [x] Грати continues the last subject [x] game screen layout, 8 dots, fits 1440x900 and 390x844 [x] catch celebration only motion [x] session end after 8 answers [x] no horizontal scroll at 1440x900, 820x1180, 390x844 [x] other screens restyled [x] unit + e2e pass, no console errors, no third-party requests
**Tests:** unit (session counter, last subject, grade to level); e2e (menu 4 tiles, 8 dots, session end after 8, no horizontal scroll at three viewports); existing e2e updated only where the DOM legitimately changed (listed in Notes).
**Out of scope:** new content, audio, PWA, parent area, mixed-subject daily session UI (logic stays in `PM.session`).

**Notes for next agents (U01, 2026-12-03):**
- Verified in headless Chromium only (cloud sandbox, Chromium 1243). NOT verified on real iPad/iPhone Safari or a real Mac Safari: `100dvh`, `env(safe-area-inset-*)` and emoji rendering are untested there.
- Results: unit 152/152 pass (Node 22); e2e 46 pass, 4 skipped (the old T24 placeholder describe); 0 console errors, only `localhost` requests. Screenshots (menu, game, wrong answer, catch card, end card, night mode, collection, profiles at 1440x900, 820x1180, 390x844) were looked at; no horizontal scroll and menu/game fit without vertical scroll at all three sizes (e2e asserts it for every subject).
- Contrast: `python3 docs/contrast-check.py` checks 41 pairs for both themes, 0 failing. Lowest ratios: primary button label white on #E63946 = 4.17 (28px bold = large text, needs 3); primary button vs night card 3.40 (UI shape, needs 3); stars #B7791F on white 3.9 (24px+ = large). Body text 13-15, muted 6.5-9, tiles 9.8-10.9, correct/amber tiles 10.5/11.3. Run the script again after any colour change.
- Deviations from the brief (decisions): (1) answer tiles are 32px on phone (40px does not fit ~170px wide tiles) and 28px/22px for labels over 11 characters; long questions (over 16 chars) drop to 48px desktop / 32px phone. (2) Phone body/caption size is 20px, buttons 24px, title 36px. (3) The back arrow and catalog back button reuse `game.menu` ("🏠 Меню") as aria-label so the existing e2e selectors keep working. (4) Modal button text stays "Далі!" (existing string). (5) Menu has no h1 title (space); the document title is unchanged. (6) The last played subject tile gets a blue (day) / gold (night) ring.
- Behaviour change: every play (tile or Грати) is now a session of 8 questions of ONE subject (`PM.session.createFor`), ending on the calm card; the old endless mode and the mixed daily-session button, size picker and "Гарна робота"/"До завтра" two-step end screens were removed from the UI. `PM.session` logic for mixed sessions and the `sessionSize` setting (6/8/10, default 8) still exist but have no UI; a settings control for it is a follow-up. The old score line ("Правильно з першого разу") is no longer shown; `stats.correct` is still recorded.
- New: `profile.lastSubject` (math|ukr|nature|en, default math) saved by `PM.profiles.saveActive`; `PM.session.levelForGrade/gradeForLevel/normalizeSubject/createFor`; menu tiles get `data-arg`/`data-testid` (`start-<subject>-5|7`) from the active profile's grade at runtime (`PM.sessionUI.refreshMenu`); `data-i18n-aria` attribute for aria-labels (strings.js `applyStrings`). Settings gear buttons are now static icon buttons (`#pmSettingsBtnMenu`, `#pmSettingsBtnGame`) wired in `js/core/00-pm.js`.
- Existing tests changed (DOM legitimately changed, assertions kept in spirit): `baseline.spec.js` (8 level cards -> 4 tiles per active grade; `#caughtCount` text -> strip icon count), `profiles.spec.js` (`#caughtCount` -> strip), `session.spec.js` (rewritten for single-subject sessions of 8, end card, "Ще раз"/"Меню"; the size-picker test became a settings-based 10-dot test), `streak.spec.js` (start from a tile, no `session-next`), `strip.spec.js` (no `#gameThemeBtn`), `subjects.spec.js` (kid grade follows the level), `strings.test.js` (nature tile instead of level-card; `data-i18n-aria` keys checked). No test was deleted.
- Not done / follow-ups: no sound or voice changes; sprite fallback and catalog `innerHTML` (static data) untouched; catalog is a long scrolling grid (as before); iOS Safari check; optional UI for session size.
- Housekeeping: the working tree's local Task.md edit (table reformatting only) was backed up to `.Task.md.user-backup` (untracked) before branching from origin/main; `.opt-count.js`, `E04-e04-profiles.patch`, `TASKS.md` untouched and uncommitted.

### U02 — Feature batch (grades 1 and 3, Pokémon batch 2, catch rules, hints, strip, sounds)  [P1·L·dep U01]
**Status:** READY FOR REVIEW (2026-12-05, branch `u02-feature-batch`).
**Done:** grades 1 (LEVEL 6) and 3 (LEVEL 8) in profiles, menu and sessions; new skills `math.tables3`/`math.divide3` (grade 3), `nat1.*`/`nat3.*`, `ukr1.*`/`ukr3.*`, `eng.vocab.g1`/`g3`; 100 new Pokémon families (ids 101-200, dex 251 and 252-460) in `js/data/pokemon-extra.js`; catch only after a random 3-5 first-try correct answers (`PM.session.catchDue`); a hint under every task (subject fallback for math/English); strip icons 2x, 3 rows, with "opened / remaining" count; cheerful sounds (triangle waves, major arpeggios; soft wrong sound).
**Review needed (Andrew):** all grade 1/3 Ukrainian and nature content, English grade 1/3 words (`reviewed:false`), Ukrainian Pokémon names and abilities for ids 101-200 (approximate transliterations).
**Open:** new Pokémon have no self-hosted sprites yet (emoji fallback shows). Adding official artwork needs a separate decision and download script.
**Tests:** unit 162/162 (Node 22 in the sandbox). E2E not run on the Mac (Playwright browsers missing there); a cloud browser check covered grade-1 math, the wrong-then-right rule, the catch cadence, the hint and the menu width at 390px.
**Notes for next agents:** `test: pokemon data 98 families` still loads only `pokemon.js`; the extra batch is covered by `grades-1-3.test.js`. Session levels are 5..8 (`session.levelForGrade`).
**Notes (2026-12-08, branch bionic/fix-catalog-cards):** the e2e specs still assumed "one correct answer -> catch card", which is false since the cadence landed. New shared helper `tests/e2e/catch-helper.js` (`answerUntilCatch`/`closeCatch`/`answerOnce`/`clickCorrect`); `baseline`, `pokedetail`, `profiles`, `session`, `streak`, `strip`, `subjects` now answer correctly until the catch card appears — assertions unchanged. Unit 163/163; e2e 36 pass, 5 skipped, 0 fail.

## 8. Open questions (Andrew)
- Branch/merge preference: agents push branch `<id>-<slug>`; you merge via GitHub PR (default assumed).
- Number of Pokémon and art scope for Pokédex growth (E02).
- Audio: will you record Ukrainian prompts (E06) or prefer TTS only?
- E11: strip placement assumed bottom-left as one wrapping row in catch order. OK, or prefer a column? Cap on visible icons (currently none, scroll after ~30)?

## 9. Progress log (append-only, newest last; one line per agent)
- 2026-12-03: Audit + research done; Task.md written. Decisions 1-4 recorded. No code changed.
- 2026-12-03: R01 (Nature menu cards) implemented on branch r01-nature-menu, db6c6eb. READY FOR REVIEW (Ukrainian copy). Push: see final report.
- 2026-12-03: R02 DONE and R03 READY FOR REVIEW on branch r02-nature-gameplay (on top of r01), c849299. Nature playable in both grades with Ukrainian choice questions; R01 marked DONE. Grade 2 English card added. Push blocked in this environment: see final report.
- 2026-12-03: R03 DONE after Andrew review of the nature content (c849299).
- 2026-12-03: R04 DONE on branch r04-r09-batch: fonts self-hosted, unit script fixed, 86 unit tests pass on Node 22 (Node 20 left to CI).
- 2026-12-03: R05 PARTIAL on branch r04-r09-batch: sound/voice off by default, reachable gear in menu and game, animations toggle works. Voice has no feature yet; hints toggle not added.
- 2026-12-03: R06 DONE on branch r04-r09-batch: 404 page text fixed, relative link, no external requests.
- 2026-12-03: R07 DONE on branch r04-r09-batch: e2e for 2 grades × 4 subjects; cloud run 16 passed, 4 skipped placeholder.
- 2026-12-03: R08 READY FOR REVIEW on branch r04-r09-batch: 4 grade-0 and 5 grade-2 Ukrainian skills, review table in docs/R08-ukr-review.md.
- 2026-12-03: R09 DONE on branch r04-r09-batch: _archive and TASKS.md removed, README rewritten, junk untracked.
- 2026-12-03: E11 (caught-Pokémon strip, bottom-left row on menu and game) added as a new requirement, TODO, deps E04 + R02. Branch e11-pokemon-strip from origin/main. No code changed.

- 2026-12-03: E11 DONE on branch e11-pokemon-strip (on top of origin/main with E04): in-flow caught strip on menu and game, catch order per kid, 6 unit and 5 e2e tests. Placement deviates from fixed (see notes).
- 2026-12-03: S01 (self-hosted sprites) DONE on branch s01-selfhost-sprites. 200 WebP files, zero third-party requests asserted in e2e; unit 112 pass; e2e 28 pass in cloud Chromium.

## Appendix A — Research sources
Common Sense Media (Khan Academy Kids, Duolingo ABC, Prodigy); Android Central (Pokémon Smile); kmu.gov.ua ("Вивчаю - не чекаю"); arXiv 2512.17819 (dark patterns in kids' apps); deceptive.design "evil bird" article; PMC10950551 (spacing effect); NN/g "Children's UX: physical development"; readium.org Web Speech notes; FRA GDPR child consent; LevelUp (Pokémon Company fan projects). Not verified: COPPA/Ukrainian law, official Pokémon fan policy, uk-UA TTS availability.
- 2026-12-03: E04 (per-kid profiles + migration) DONE on branch e04-profiles. Unit 16 new tests pass; e2e profiles 5/5. Assumptions listed in E04 notes.
- 2026-12-03: E11 review fix on branch e11-pokemon-strip: strip was below the fold (invisible at 360x640); moved it under the title (menu) and the top bar (game), margin tightened. Unit 28/28 for strip/profiles/strings/no-hardcoded-text re-run; catch flow verified in headless Chromium (icon appears on game and menu, 0 page errors). Not committed/pushed yet; Andrew to approve.
- 2026-12-03: E12 (Pokémon detail card opened from a strip icon, with full evolution chain) DONE on branch e12-pokemon-detail on top of origin/main. Unit 118/118; e2e 30 pass, 4 skipped (placeholder). Not pushed; Andrew to push and review.
- 2026-12-03: E01 (daily session of 6/8/10 mixed questions, progress dots, catch reveal, "До завтра!", per-kid stats) DONE (2026-12-03, ee67f7e) on branch e01-daily-session. Unit 131/131; e2e 35 pass, 4 skipped (placeholder). Re-run 2026-12-03 on the full stack (E03 HEAD): unit 145/145, e2e 38 pass, 4 skipped. Not pushed.
- 2026-12-03: E03 (weekly streak: 7 dots on the menu, Monday-start week, one pause day for a single missed day, goal 4 days, stats.days per kid) DONE (2026-12-03, 3d151e1) on branch e03-gentle-streak. Unit 145/145; e2e 38 pass, 4 skipped (placeholder), streak 3/3; 360x640 weekly row reachable by scroll, no overlap. Not pushed.
- 2026-12-05: U02 (grades 1 and 3, 100 new Pokémon, random first-try catch cadence, hints under every task, 2x strip in 3 rows with counts, cheerful sounds) READY FOR REVIEW on branch u02-feature-batch. Unit 162/162. Ukrainian content and new Pokémon names need Andrew's review.
- 2026-12-03: U01 (UI redesign for kids 5-7: flat palette tokens, 4-tile menu per profile grade, Play = last subject, clean game screen, catch card as only motion, 8-question sessions with calm end card) DONE (2026-12-03, 0e772c2) on branch u01-ui-redesign. Unit 152/152; e2e 46 pass, 4 skipped (placeholder); contrast 41 pairs pass; Chromium only, Safari unverified. Not pushed.
- 2026-12-08: Catalog cards (PR #25, branch bionic/fix-catalog-cards): 4-column grid with wrapping text (was 5 narrow columns, names cut off); fixed invisible #catalogStats in night theme (light-on-light); ability line on cards replaced by an "Еволюції" heading (new `catalog.evo` string, ability stays in the detail card). Plus the U02 e2e adaptation: new `tests/e2e/catch-helper.js` and 7 specs updated for the catch cadence (assertions unchanged). Unit 163/163; e2e 36 pass, 5 skipped, 0 fail.
- 2026-12-08: E02/AND-13 (daily badge: `badgeView` on stored day keys, menu badge plate, `// E02 daily badge` strings and CSS, unit + e2e tests) READY FOR REVIEW on branch and-13-daily-badge (subtasks AND-25..AND-28, one commit each; PR asklyar/game5-7#26). Unit 171/171; badge e2e 4/4 (3 consecutive local runs). Full e2e: 40 pass, 5 skipped, 13 fail — all 13 also fail on origin/main (pre-existing red: no-third-party, pokedetail, session, streak, strip, u01-ui; main's own CI run failed 14 before this branch). The branch adds no new failures. Fixed the final-answer flake locally in the badge spec (see E02 notes).
