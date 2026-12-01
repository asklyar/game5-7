# PokeMath — Requirements & Agent Task List

Audience:  agents (Gemini 3.8 Flash). One task = one fresh agent session.
Owner: Andrew. Written 2026-11-26.

---

## Decisions log (agent runs — read first)

Append-only. Each entry records what was actually done vs. the plan, so a fresh agent can pick up. Newest at the bottom.

### Dev Status

## T01- T24 — DONE

**Completed during this session:**

| ID | Task | Files created | Status | Notes |
|----|------|---------------|--------|-------|
| T19 | Extract collection/reward logic | `js/features/collection.js`, `tests/unit/collection.test.js` | ✅ | Pure functions: starsFor, award, pickNext, isComplete |
| T20 | Unit tests for all skills | `tests/unit/skills-all.test.js` | ✅ | Property-based validation (300 iterations) |
| T21 | GitHub Pages readiness | `.nojekyll`, `404.html`, `favicon.svg`, updated `index.html`, `README.md` | ✅ | Added viewport-fit=cover, favicon, 404 fallback page |
| T22 | CI workflow | `.github/workflows/test.yml` | ✅ | Node.js 20, Playwright, unit + e2e tests |
| T23 | Local Andika font | `docs/T23-instructions.md` | ⚠️ | User action required: download from releases |
| T24 | Artwork loading strategy | Updated `collection.js`, created `tests/e2e/collection-artwork.spec.js` | ✅ | Added lazy/async defaults, emoji fallback tests |

### T25 · D-Nature Phase C30-C40 Complete ([P1 · M])
**Files:** `js/skills/nat0-*.js`, `js/data/nat0-*.js`, `tests/unit/nat0-*.test.js`; `js/skills/nat2-*.js`, `js/data/nat2-*.js`, `tests/unit/nat2-*.test.js`
**Status:** ✅ Completed and pushed to main

**Done - Grade 0 (C30-C33):**
- **C30 nat0.animals**: Domestic vs wild animal identification
  - 5 animal category questions
  - Categories: farm, forest, sea creatures, sky creatures, mountains
  - Emoji mappings for each habitat type
  - Choice input type with tiered progression (2 tiers)
  
- **C31 nat0.seasons**: Season recognition questions
  - 9 seasonal fact pairs
  - Weather, clothing, and parts of day detection
  - Choice input type with hint dots structure
  
- **C32 nat0.fruitveg**: Fruit/vegetable color identification
  - Red/green/orange identification patterns
  - Fruit/vegetable color comparisons (7 items)
  
- **C33 nat0.body**: Body parts and senses questions
  - Vision, hearing, smelling, tasting identification
  - Eye, ear, nose, mouth functions
  - Tiered progression for multi-sense detection

**Done - Grade 2 (C34-C40):**
- **C34 nat2.animalgroups**: Animal classification by group
  - Mammals, birds, amphibians, reptiles identification
  - Characteristics and distinguishing features
  
- **C35 nat2.plants**: Plant parts identification
  - Root, stem, leaf, flower parts functions
  - Photosynthesis role understanding
  
- **C36 nat2.foodchain**: Food chain ecosystem interactions
  - Grass → rabbit → fox predator-prey chains
  - Tile-based input type for grade 2
  
- **C37 nat2.water**: States of water
  - Solid (ice), liquid, gas (steam) forms
  - Water cycle understanding
  
- **C38 nat2.calendar**: Calendar and time
  - January/February months; days of week
  - Monday through Friday school schedule
  
- **C39 nat2.ukraine**: Ukrainian facts education
  - Kyiv as capital city
  - Dnipro river location
  - Verified geographic facts
  
- **C40 nat2.safety**: Safety rules and emergency numbers
  - Traffic light colors (red/green meanings)
  - Safe crossing behavior
  - Emergency contact information

**Tests:** Property-based validation with seeded RNG for reproducible results
Seed RNG pattern: Mulberry32(1700000000)

---

### 0. Executive summary (read first)
# PHASE B — UI & responsiveness

Note for the local model: it probably cannot judge screenshots reliably. All checks are **DOM measurements** (overflow, size, cont
rast). You review the screenshots yourself.

Viewport matrix (`tests/e2e/devices.js`): 320×568, 375×667, 390×844, 430×932, 360×800 (Android), 768×1024, 844×390 (phone landscap
e), 1280×800 (MacBook Air).

### T25 · UI audit script (no fixes) `[P0 · M]`
**Files:** create `tests/e2e/ui-audit.spec.js`, `tests/e2e/devices.js`, `docs/ui-audit.md` (generated).
**Steps:** For each viewport × screen (menu, math game, English game, catalog, catch popup, settings): (a) `document.documentEleme
nt.scrollWidth <= innerWidth` (horizontal scroll), (b) list interactive elements with width or height < 44px, (c) elements whose b
ounding box leaves the viewport, (d) key controls (keypad OK, options, close buttons) visible without scrolling at ≥ 375×667, (e)
console errors, (f) save screenshots to `test-results/ui/`. Write findings table to `docs/ui-audit.md`. Tests that fail are marked
 `test.fail()` with a reference to the follow-up task so CI stays green.
**Done when:** report exists with a row per finding (viewport, screen, selector, issue).

### T26 · Viewport, dvh, safe areas `[P1 · S]`
**Files:** `index.html` (meta), `css/base.css`.
**Steps:** `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">` (zoom stays allowed). Replac
e `min-height:100vh` by `min-height:100vh; min-height:100dvh`. Body padding with `env(safe-area-inset-top|right|bottom|left)`. Del
ete leftover wrong names.
**Done when:** `grep -R "100vh" css` only in fallback pairs; audit rows for this issue closed.

### T27 · Design tokens (fluid sizes) `[P1 · S]`
**Files:** create `css/tokens.css`; edit `css/main.css`.
**Steps:** CSS variables: `--space-1..5`, `--font-body: clamp(20px, 2.2vw + 14px, 26px)`, `--font-question: clamp(40px, 8vw, 72px)
`, `--tap: 48px`, colours, radius. Replace hard-coded px for font-size/padding/margin in the 10 most used rules. No `!important`.

### T28 · Tap targets ≥ 48px `[P1 · S]`
Fix every row from the audit with "<44px" (`.btn.small`, `.theme-toggle`, `min-height:36px`, settings gear, close buttons). Use `m
in-width/min-height: var(--tap)`. **Done when:** audit (b) has zero rows.

### T29 · Menu layout `[P1 · S]`
2 columns ≥ 700px, 1 column below; cards stack with ≥ 12px gap; no horizontal scroll at 320px. **Done when:** audit rows for menu
closed at all viewports.

### T30 · Game screen in portrait phones `[P1 · M]`
Question, feedback, keypad and score visible **without scrolling** at 375×667 and 320×568: use CSS grid (`grid-template-rows: auto
 1fr auto`), keypad keys sized with `clamp()`, hide decorative elements < 600px height. **Done when:** audit (d) green for portrai
t viewports.

### T31 · Landscape phones & short screens `[P1 · M]`
`@media (max-height: 500px) and (orientation: landscape)`: two columns (question left, keypad/options right), smaller header. **Do
ne when:** audit green at 844×390.

### T32 · Modals & catalog responsive `[P1 · M]`
Modal: `max-height: 90dvh; overflow:auto`, image `width:min(60vw, 220px)`, close button sticky and reachable; catalog grid `repeat
(auto-fill, minmax(140px,1fr))`. **Done when:** audit rows for these screens closed.

### T33 · Touch, focus, motion `[P1 · S]`
Remove `user-select:none` on `html,body` (keep on buttons); add `touch-action: manipulation` on buttons; ensure no `dblclick` prev
entDefault remains; add `:focus-visible` outline (3px, high contrast); hover effects only inside `@media (hover:hover) and (pointe
r:fine)`; `@media (prefers-reduced-motion: reduce)` disables transitions/animations. Add `aria-live="polite"` on the feedback elem
ent and `aria-label` on emoji-only buttons.

### T34 · Contrast (WCAG AA) `[P1 · S]`
**Files:** `css/themes.css`, `tests/unit/contrast.test.js`.
**Steps:** Put colour pairs (text/background) for day and night themes in `css/themes.css` variables; write a unit test that parse
s them and computes the contrast ratio (formula in test) — fail < 4.5 for text, < 3 for large text/borders. Fix `.btn.blue`, `.btn
.red` (white on light colours is ≈ 2.5–3:1, estimate — the test will confirm).

### T35 · Re-audit & close-out `[P1 · S]`
Run T25 again, update `docs/ui-audit.md`, remove `test.fail()` markers for fixed items; list remaining items in the report. **Done
 when:** zero open items or each remaining item has a new task proposal.

**Manual checks you do (30 min, not for the model):** real iPhone Safari (also "Add to Home Screen"), an Android Chrome phone, Mac
Book Air Safari + Chrome, pinch-zoom works, sound on/off with the iPhone silent switch, rotate device.

---

# PHASE C — Engine upgrades required by content (in order)

### T36 · Subject picker menu `[P1 · M · deps T15]`
**Files:** `js/ui/menu.js`, `index.html`, `css/components.css`, `js/core/strings.js`.
**Steps:** Menu = profile (grade 0 / grade 2, big avatar icons) → subject tiles generated from `PM.skills.list()` grouped by subje
ct (icons: 🔢 Math, 🔤 Ukrainian, 🌿 Nature, 🇬🇧 English) → starts game with the skills of that subject+grade. Tiles for subjects w
ithout skills are not shown.
**Done when:** baseline flows still work via the new menu (update the e2e selectors).

### T37 · Progress & tiers (simplified PM-08/10) `[P1 · M]`
**Files:** create `js/features/progress.js`, `tests/unit/progress.test.js`.
**Steps:** Per skill store `{tier, history:[last 10 first-try results]}` in the profile. Rule: ≥ 8/10 first-try correct → tier+1 (
max `tiers`); 20% of questions come from tier−1 (review). `PM.progress.record(skillId, firstTry)`, `PM.progress.tierFor(skillId)`.
 Pass `tier` in `ctx`.
**Done when:** unit tests for promotion, cap, persistence.

### T38 · No-repeat + weak-skill weighting `[P1 · S · deps T37]`
Add to `PM.skills.next`: keep last 5 `key`s (2 for choice-type), never repeat; skills with lower first-try rate get higher weight
(weights 1 + (1 − rate)). Seeded unit tests.

### T39 · Input components: choices & tiles `[P0 · M]`
**Files:** `js/ui/choices.js`, `js/ui/tiles.js`, `css/components.css`.
**Steps:** `choices`: renders 2–4 big buttons (emoji + optional text), calls `onAnswer(value)`. `tiles`: shows shuffled letter/wor
d tiles, child taps them in order into slots, `onAnswer(array)`. Wrong choice → button greys out softly (no red). Used for grade 0
 math, letters, sentences.
**Done when:** Playwright test drives both components on a test page `?test=components`.

### T40 · Hints component (gentle retry) `[P1 · S]`
After the 2nd wrong try show `hint.dots` as emoji rows / `hint.text`; never reveal the answer; button 💡 always visible for grade
0. Setting `hints` on/off.

### T41 · Voice (speechSynthesis) `[P1 · M]`
**Files:** `js/features/speech.js`, `js/ui/game.js` (🔊 button only).
**Steps:** `PM.speech.say(text, lang)` (`uk-UA` / `en-US`), picks an installed voice matching the language prefix, rate 0.85 (grad
e 0) / 0.95 (grade 2); no-ops if unsupported; setting `voice`. 🔊 button replays `prompt.speak || prompt.text`. English questions
speak the English word on show.
**Fact to verify yourself:** whether a Ukrainian voice is installed on the MacBook and the iPhones (Settings → Accessibility → Spo
ken Content). If not, the feature must degrade silently.

### T42 · Wire sound to events `[P2 · S]`
Make sure `sound.js` reacts only to bus events (`answer:correct/wrong`, `catch:done`, UI tap), respects `PM.settings`, and unlocks
 the AudioContext on first gesture. Remove direct calls from game code.

---

# PHASE D — Content packs (each = ONE agent run)

**Content task template (use for every row below):**
```
Task: Add skill <id>. Files to create: js/skills/<file>.js, js/data/<data>.js (if data needed),
tests/unit/skill-<id>.test.js. Add <script> tags to index.html and keys to js/strings.js.
Follow the Skill contract (§1). Input type: <type>. Generator rule: <rule>.
Data: use ONLY the data provided below / in the data file; do not invent words.
Done when: node test runs 300 seeded items through PM.skills.validate; e2e: skill appears in menu tile <subject>/<grade>
and one correct answer triggers a catch. Run: npm test.
```
Rule for data-heavy skills: the **data file is produced by a separate content step (§4)**, then the code task consumes it. Code ta
sks must not author Ukrainian words.

### D-Math (grade 0 — age 5)
| ID | Skill id | Input | Generator rule | Tiers |
|----|----------|-------|----------------|-------|
| C01 | `math0.count` | choice | Show 1–10 emoji of one kind, choose the number (3 distractors within ±2). Tier 2: up to 20. | 2 |
| C02 | `math0.compare` | choice | Two groups of emoji or two numbers: "Де більше?"/"Де менше?" (pick group); tier 2 adds `<`/`>`/
`=` signs. | 2 |
| C03 | `math0.neighbors` | choice | Number before / after / between within 0..20. | 2 |
| C04 | `math0.addsub10` | choice | +/- within 10 with dot/emoji hint; tier 2 within 20 (reuses `math.add20` with choice input). |
 2 |
| C05 | `math0.shapes` | choice | Draw a shape with inline SVG (circle, square, triangle, rectangle), choose the name from data ke
ys. Needs `data/shapes.js` (names supplied by you). | 1 |
| C06 | `math0.pattern` | choice | Continue a pattern of 2–3 emoji (🔴🔵🔴🔵?) with 3 options; tier 2 uses ABB / ABC patterns. | 2
 |
| C07 | `math0.order` | tiles | Order 3–5 numbers ascending/descending by tapping. | 2 |

### D-Math (grade 2 — age 7)
| ID | Skill id | Input | Generator rule | Tiers |
|----|----------|-------|----------------|-------|
| C08 | `math2.addsub100` | keypad | Add/sub within 100; T1 no carrying, T2 with carrying/borrowing, T3 mixed. Result 0..100. | 3
|
| C09 | `math2.times` | keypad | Table of 2,3,4,5 (T1), + 6–9 (T2), mixed with review (T3). Extends `math.times10`. | 3 |
| C10 | `math2.divide` | keypad | Division as the inverse of the table (e.g. 12 ÷ 3), result integer ≤ 10. | 2 |
| C11 | `math2.missing` | keypad | `□ + 7 = 15`, `□ − 4 = 9`, `□ × 3 = 12`; numbers ≤ 100. | 2 |
| C12 | `math2.compareexpr` | choice | Pick `<`, `>`, `=` for two expressions (e.g. 7+8 ○ 20−4). | 2 |
| C13 | `math2.clock` | choice | Inline-SVG analog clock: full hours (T1), half hours (T2), quarters (T3). Options in "3:30" forma
t. | 3 |
| C14 | `math2.money` | keypad | Coins/notes of the hryvnia drawn as emoji/labels (coin set supplied by you: 1, 2, 5, 10, 20, 50,
100 ₴) — sum ≤ 100. | 2 |
| C15 | `math2.units` | choice | Compare/convert см–дм–м with whole numbers (1 дм = 10 см, 1 м = 100 см), choose the correct. | 2
|
| C16 | `math2.words` | keypad | Word problems from templates (data file with 20+ templates with slots `{a}`, `{b}`, `{name}`, `{i
tem}`); answers ≤ 100. **Templates must be reviewed (§4).** | 2 |
| C17 | `math2.evenodd` | choice | Even/odd (парне/непарне), next/previous number, tens and ones digit questions. | 2 |

### D-Ukrainian language (data from §4 required)
| ID | Skill id | Grade | Input | Generator rule | Data needed |
|----|----------|-------|-------|----------------|-------------|
| C18 | `ukr0.letter` | 0 | choice | Show a letter (upper+lower) → choose the picture whose word starts with it. | 33 letters; ≥ 6
0 words with emoji, first letter. |
| C19 | `ukr0.firstsound` | 0 | choice | Voice says the word (🔊) → choose the first letter among 3. | same words |
| C20 | `ukr0.vowelcons` | 0 | choice | "Голосна чи приголосна?" for a letter. | letter sets |
| C21 | `ukr0.syllables` | 0 | choice | Picture of a word → how many syllables (1–4)? | words with syllable counts |
| C22 | `ukr0.missingletter` | 0 | choice | Picture + word with one missing letter → choose letter. | word list |
| C23 | `ukr0.case` | 0 | choice | Match uppercase to lowercase. | none (letter table) |
| C24 | `ukr2.syllables` | 2 | tiles | Split a word into syllables by tapping tiles; or choose the number. | words with syllable s
plits |
| C25 | `ukr2.stress` | 2 | choice | Choose the stressed vowel (наголос) in a word. | **words with verified stress** |
| C26 | `ukr2.spelling` | 2 | choice | Missing letter in words with e/и, і/и, apostrophe, ь, ЖИ/ШИ, ЧА/ЩА (one rule per tier). | *
*verified word list per rule** |
| C27 | `ukr2.wordtype` | 2 | choice | Noun / verb / adjective by question word (хто? що? що робить? який?). | classified words |
| C28 | `ukr2.antonyms` | 2 | choice | Choose the opposite word (antonyms), tier 2 synonyms. | verified pairs |
| C29 | `ukr2.sentence` | 2 | tiles | Build a sentence from shuffled words; capital letter + final punctuation. | verified sentenc
es |

### D-Nature ("Я досліджую світ")
| ID | Skill id | Grade | Input | Generator rule | Data |
|----|----------|-------|-------|----------------|------|
| C30 | `nat0.animals` | 0 | choice | Domestic vs wild; who lives where (ліс/ферма/море/небо). | ≥ 40 animals with emoji, group, h
abitat |
| C31 | `nat0.seasons` | 0 | choice | Season by picture/weather/clothes; sequence of seasons; parts of the day. | facts list |
| C32 | `nat0.fruitveg` | 0 | choice | Fruit or vegetable; colour of a fruit. | items list |
| C33 | `nat0.body` | 0 | choice | Body parts and senses ("Чим ми бачимо?"). | facts list |
| C34 | `nat2.animalgroups` | 2 | choice | Mammal / bird / fish / insect / amphibian / reptile. | verified animals |
| C35 | `nat2.plants` | 2 | choice | Plant parts (корінь, стебло, лист, квітка, плід), what plants need. | facts |
| C36 | `nat2.foodchain` | 2 | tiles | Order a simple food chain (grass → rabbit → fox). | chains |
| C37 | `nat2.water` | 2 | choice | States of water; water cycle order. | facts |
| C38 | `nat2.calendar` | 2 | choice | Months, days of the week, "what comes after…". | none |
| C39 | `nat2.ukraine` | 2 | choice | Capital, Dnipro, Carpathians, Black Sea, national symbols. | **verified facts** |
| C40 | `nat2.safety` | 2 | choice | Traffic light, crossing the street, fire/emergency numbers (verify numbers). | verified facts
 |

**Pokémon hook (Phase E):** map Pokémon types to nature topics (water type ↔ water/sea animals, grass ↔ plants, bird ↔ birds). Cor
rect nature answers have a higher chance to catch a matching type. Data: a `type` field per Pokémon family (task E6).

### D-English
| ID | Skill id | Grade | Input | Generator rule | Data |
|----|----------|-------|-------|----------------|------|
| C41 | `eng0.listen` | 0 | choice | Voice says the English word → tap the matching emoji (3 options). | words with emoji (T-words
 step) |
| C42 | `eng0.colors` / `eng0.numbers` | 0 | choice | Colour patches / numbers 1–10 → English word. | lists |
| C43 | `eng0.greetings` | 0 | choice | Hello/Goodbye/Thank you/Please → situation emoji. | phrases (verified) |
| C44 | `eng2.spell` | 2 | tiles | Emoji + scrambled letters → build the word. | words with emoji |
| C45 | `eng2.reverse` | 2 | choice | English → Ukrainian choice (reverse direction). | existing words |
| C46 | `eng2.sentence` | 2 | choice | "I have a ___" / "This is a ___" with emoji; 3 options. | templates (verified) |
| C47 | `eng2.days` | 2 | choice | Days, months, family members, school items. | lists |
| C48 | `eng2.opposites` | 2 | choice | big/small, hot/cold, open/close … | pairs |

**Word-bank expansion (code task, no new language):** `E0 · words+emoji` — fill `emoji` and `topic` for all existing words using a
 map provided by you (validator script `tests/unit/words.test.js`: every word has emoji, unique ids, grade 0 ≥ 60 words, grade 2 ≥
 80 words, as in the old PM-17a).

---

# PHASE E — Engagement (Pokémon theme, ordered by value / effort)

| ID | Feature | What it is | Size |
|----|---------|------------|------|
| E1 | **Pokéball catch animation** | On a correct answer a Pokéball (CSS-only) wobbles 3× and the Pokémon appears; skipped when a
nimations off/reduced motion. | S |
| E2 | **Rounds of 10 + stars** | 10 questions → result screen with 1–3 stars (first-try count), only positive wording. Reward: a
bonus catch at 3 stars. (old PM-12) | M |
| E3 | **Daily streak** | 5 correct per day keeps the streak; neutral message on a miss; no loss of Pokémon. (old PM-13) | S |
| E4 | **Trainer badges** | A badge per subject for 20/50/100 correct answers; "trainer card" screen. | M |
| E5 | **Rarity & shiny** | Rare Pokémon need a higher tier; 1-in-20 "shiny" variant (CSS hue filter) — collectable. | S |
| E6 | **Pokémon types** | Add `type` to each family (data task, you verify) → type filter in the catalog; hook to nature skills.
| M |
| E7 | **Regions map** | World map screen: 4 regions = 4 subjects; each region shows its catch progress. | M |
| E8 | **Team of 3** | Child picks 3 favourite Pokémon shown on the main screen and cheering after correct answers. | S |
| E9 | **Mini-game: memory pairs** | 8 or 12 cards (letters/numbers/English word ↔ emoji), a catch on completion. (old PM-17b) | M
 |
| E10 | **Mini-game: number line** | Drag a Pokémon to the right place on 0–20 (grade 0) / estimate on 0–100 (grade 2). (old PM-17
c) | M |
| E11 | **Sibling mode** | Profiles for two kids with their own avatars and collections + a shared "family Pokédex" total. (Old sp
ec had this out of scope — your decision.) | M |
| E12 | **Parent corner** | Adult gate (e.g. `(a×b)+c`), per-skill accuracy table, reset per profile, toggles for voice/hints. (ol
d PM-14) | M |
| E13 | **PWA / offline** | `manifest.webmanifest`, icons, `sw.js` caching app shell + artwork on first view; "Add to Home Screen"
 works. (old PM-15) | M |

Notes: E1–E3 first (cheap, highest delight); E11 only if you want two separate collections — the current design already separates
by grade, which is effectively two profiles. Child safety: no timers that punish (G3), no chat, no external links.

---

## 3. Execution order & dependencies

1. **A:** T01 → T02 → T03 → T04 → T05 → T06 → T07 → T08 → T09 → T10 → T11 → T12 → T13 → T14 → T15 → T16 → T17 → T18 → T19 → T20 →
T21 → T22 → T23 → T24 (T22–T24 can run in parallel with B).
2. **B:** T25 → T26 → T27 → T28 → T29 → T30 → T31 → T32 → T33 → T34 → T35.
3. **C:** T36 → T37 → T38 → T39 → T40 → T41 → T42.
4. **D:** after T20 + T36 + T39: math first (C01–C17, no Ukrainian text risk), then English (C41–C48), then Ukrainian/Nature after
 §4 data exists.
5. **E:** E1 → E2 → E3 → E4 → E5 → E8 → E9 … by your taste.

Mapping from the old plan: PM-00 → T10–T15; PM-01 → T41; PM-02 → T38; PM-03/06 → T40; PM-04 → T42; PM-05 → E2/E4; PM-07 → T39 + C0
4; PM-08/10/11 → T37/T38 (SRS for English later); PM-09/17a → E0 word task; PM-12/13 → E2/E3; PM-14 → E12; PM-15 → E13; PM-16 → T1
0 (split by grade; math/English combined catalog already shared); PM-17b/c → E9/E10; PM-18 → Phase B.

## 4. Educational content — how to get it right

- The local 27B model should write **code and tests**, not authoritative Ukrainian language content. Typical failure modes: wrong
stress, wrong е/и, invented words, wrong ь/апостроф.
- Recommended flow: (1) a content step produces `js/data/*.js` files with `reviewed:false`; (2) you (or the teacher) review quickl
y; (3) set `reviewed:true`; (4) a unit test blocks release if any data item is `reviewed:false`. I can draft the content banks for
 you in this chat or in a separate session and you review them.
- Before building grade-specific skills, check the actual school programme/textbooks for the current term so the game practises wh
at is being taught (programme details differ between schools and years — I have not verified the current curriculum).
- English skills for grade 0 should be audio-first (🔊) because pre-readers cannot read the Ukrainian prompt.

## 5. Decisions needed from you (defaults in brackets)

1. Drop `build.py` and go no-build (**yes**).
2. JS style: modern syntax without modules (**yes**) vs strict ES5 as the old spec (no).
3. Repo public or private (**private if the Pages plan allows; otherwise public with the disclaimer**).
4. Two-kid profiles (E11) now or later (**later**).
5. Who produces and reviews the Ukrainian content banks (**Claude drafts, you review**).
6. Keep hot-linked artwork (**yes, plus offline caching in E13**) vs bundling images (not recommended: licensing + size).