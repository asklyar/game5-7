# PLAN — English subject subsections (Слова / Речення / …) with topic picker modal

Status: DRAFT for Andrew's approval. No code changed yet.
Branch: `andriysklyar/english-subsections-plan`.
Requirement (Andrew): split English into subsections, each with its own tasks; the
subsection+topic picker must be a **modal window**; every grade (0–3) must have
**≥100 words and ≥100 sentences**; the picker offers choice **by topic for both
words AND sentences**; all UI text Ukrainian only, via `js/core/strings.js`
(enforced by `tests/unit/no-hardcoded-text.test.js`).

---

## 1. Current architecture (as-is)

### Data banks

| Bank | File | Key | Count | Notes |
|---|---|---|---|---|
| Words g0 | `js/data/words-en.js` | `PM.data.words.grade0` | 63 | `topic` field exists but is `""` everywhere |
| Words g2 | `js/data/words-en.js` | `PM.data.words.grade2` | 28 | same |
| Words g1 | `js/data/words-en-grades13.js` | `PM.data.words.grade1` | 16 | `reviewed: false` |
| Words g3 | `js/data/words-en-grades13.js` | `PM.data.words.grade3` | 16 | `reviewed: false` |
| Sentences g2 | `js/data/sentences-en.js` | `PM.data.sentences["eng.sent.g2"]` | 110 | 11 topics × 10, ids `s2-<topic>-NN` |

Word entry shape (already what we want, keep it):
`{ id, en, uk, emoji, topic, reviewed }` — see `js/data/words-en.js:7`.
Sentence entry shape (add `reviewed` for parity):
`{ id, en, uk, topic }` — see `js/data/sentences-en.js:16`.

Sentence topics today (11): `food, seasons, time, actions, animals, things,
family, school, home, feelings, can` (`js/data/sentences-en.js`).

### Skills

- `js/skills/registry.js` — contract: `INPUTS = { keypad, choice, tiles }`
  (registry.js:20), `SUBJECTS = { math, ukr, nature, eng }` (registry.js:21),
  `validate()` requires unique option labels containing the answer.
- `js/skills/eng-vocab.js` — registers `eng.vocab.g0/g2/g1/g3`
  (lines 128–131). Question: **prompt = Ukrainian word**, options = **4 English
  words** (uppercase single words), distractors same-topic-first
  (`pickDistractors`, lines 46–81), falls back to whole bank.
- `js/skills/eng-sent.js` — registers only `eng.sent.g2` (`SKILL_ID`, line 17).
  Question: **prompt = English sentence**, options = **4 Ukrainian translations**
  (lines 84–97).

### Question flow / UI

- `js/ui/game.js`
  - `englishSkillIds()` (lines 36–41): `['eng.vocab.g' + grade]`, plus
    `eng.sent.g2` **only when grade === 2**.
  - `newEnglishQuestion()` (lines 43–67): choice only, buttons `.en-option`
    in `#enOptions`, `optionClass()` shrinks labels > 11 chars.
- `js/ui/session.js` — `refreshMenu()` (lines 55–73) stamps every
  `#subjectGrid [data-subject]` tile with `data-arg="<level>,<subject>"` and
  `data-testid="start-<subject>-<level>"` (level 5..8 ⇄ grade 0..3,
  `levelForGrade`/`gradeForLevel` in `js/core/session.js:22–29`).
  `session.start(subject, level)` creates the plan (`P.session.createFor`).
- `index.html` — screens `profiles | menu | game | sessionEnd | catalog`;
  overlays `#overlay` (catch modal) and `#pokeDetail` already use the
  `.overlay > .modal` pattern (css `main.css:422–435`).
- `js/game.js` — action delegation: `data-action="start"` parses
  `data-arg="level,subject"` (lines 116–121).

### Tests

- `tests/unit/words-en.test.js` — hard-coded counts `[['grade0', 63],
  ['grade2', 28]]`, shape/uniqueness checks.
- `tests/unit/choices-four-options.test.js` — loads an explicit file list
  (lines 18–38: words + math + eng-vocab + nature + ukr, **not**
  `sentences-en.js`/`eng-sent.js`), asserts 4 unique options per choice skill,
  with an `EXEMPT` map for ukr2 skills.
- `tests/e2e/profiles-helper.js` — `createKid` only handles grade 0 or 2
  (`grade === 2 ? '#profileGrade2' : '#profileGrade0'`, line 6).
- `tests/e2e/catch-helper.js` — `currentAnswer()` reads
  `window.question.answer || window.question.en`; `clickCorrect` matches
  `.en-option` label text.

---

## 2. Topic list (canonical registry, 13 ids)

One topic registry shared by words and sentences. Ids are English slugs
(they live in data files, so Cyrillic rules don't apply); the **labels** shown
to the child are Ukrainian, via new `js/core/strings.js` keys.

| id | Ukrainian label (new string key) | Emoji |
|---|---|---|
| `animals` | `eng.topic.animals` → "Тварини" | 🐾 |
| `food` | `eng.topic.food` → "Їжа та напої" | 🍎 |
| `colors` | `eng.topic.colors` → "Кольори" | 🎨 |
| `numbers` | `eng.topic.numbers` → "Числа" | 🔢 |
| `family` | `eng.topic.family` → "Родина" | 👪 |
| `home` | `eng.topic.home` → "Дім" | 🏠 |
| `school` | `eng.topic.school` → "Школа" | 🎒 |
| `nature` | `eng.topic.nature` → "Природа і погода" | 🌦 |
| `time` | `eng.topic.time` → "Час" | 🕐 |
| `actions` | `eng.topic.actions` → "Дії" | 🏃 |
| `things` | `eng.topic.things` → "Речі" | ⚽ |
| `feelings` | `eng.topic.feelings` → "Почуття" | 💛 |
| `can` | `eng.topic.can` → "Можу / хочу" (ability & needs) | 💪 |

Plus one pseudo-topic chip `all` → `eng.topic.all` → "Усе разом" (mixed pool,
needed so the current whole-bank behaviour stays reachable from the modal).

Note: the existing sentence topic id `seasons` is renamed to `nature`… **no** —
safer: keep the 11 existing ids untouched and add `colors` + `numbers` only.
Final registry = 11 existing + `colors` + `numbers` = 13. (Renaming `seasons`
would churn existing data and tests for zero user benefit — rejected.)

### Topic → grade mapping (CEFR-style progression)

| Grade | CEFR band | Topics available in the picker |
|---|---|---|
| 0 | Pre-A1 (конкретні імена, образи) | animals, colors, numbers, family, home, food, feelings, things, **all** (9 + all) |
| 1 | A1.1 | the grade-0 set + school, actions, nature |
| 2 | A1.2 | all 13 (current bank already spans 11; new words add colors/numbers) |
| 3 | A2 | all 13, abstract/abstractable vocab (opinions, jobs, places, more verbs) |

Rationale: grade 0 words must be maximally picturable (cat, red, one, mom,
house — which is exactly what the current g0 bank contains). Verbs
(`actions`), time-telling (`time`) and modal grammar (`can`) are introduced
later, matching the school syllabus progression the repo already follows
(`js/core/strings.js` menu descriptions "Тварини, кольори та числа" for g0,
"Їжа, часи, дії та тварини" for g2 — the modal should not contradict these).

---

## 3. Subsections (what the English tile splits into)

Three subsections, one per existing input modality — no new UI widget kinds
beyond the picker, and all three fit `INPUTS = { choice, tiles }` (keypad is
deliberately unused for English: typing Latin words on a kid's tablet keyboard
is the worst possible interaction, and voice was removed):

1. **Слова** (`eng.words`) — word ↔ word.
   Formats: (a) Ukrainian word → pick the English one (today's
   `eng.vocab` behaviour), (b) English word → pick the Ukrainian one (new
   reverse direction), (c) Ukrainian word → tap word tiles to spell the
   English word (`tiles` input).
2. **Речення** (`eng.sent`) — sentence translation.
   Formats: (a) English → pick the Ukrainian translation (today's
   `eng.sent.g2`), (b) Ukrainian → pick the English sentence, (c) "встав
   слово": an English sentence with one blank + 4 word options (new
   fill-in-the-blanks, direct lift of the reference framework's Section 2).
3. **Конструктор** (`eng.build`) — "Збери речення" (`tiles` input).
   The child sees a Ukrainian sentence and taps English word tiles to
   rebuild it (the reference framework's "Sentence Making" section, adapted
   to tap-to-place because there is no drag-free keyboard).

Skill id scheme (all 12 skills, no renames of existing ids):

- Words: `eng.vocab.g0`, `eng.vocab.g1`, `eng.vocab.g2`, `eng.vocab.g3`
  (already registered, lines 128–131 of `js/skills/eng-vocab.js`).
- Sentences: register `eng.sent.g0` … `eng.sent.g3` in
  `js/skills/eng-sent.js` (today only `eng.sent.g2` exists).

Data keys become grade-keyed, not skill-id-keyed, so the same bank feeds both
directions and the builder:

- `PM.data.words.gradeN` (exists) — each entry gains a real `topic`.
- `PM.data.sentences.gradeN` (new) — entries `{ id, en, uk, topic, reviewed }`.
  `PM.data.sentences["eng.sent.g2"]` is migrated (key renamed, `reviewed`
  added) rather than kept as an alias — one source of truth, and the
  no-repeat/seen logic keys off `item.key` which stays the entry id.

### `englishSkillIds()` (js/ui/game.js:36–41) becomes selection-aware

```js
// Before: hardcoded grade-2-only sentence injection.
// After: the modal picker's choice selects the bank + format; the session
// remembers it until the child returns to the menu.
function englishSkillIds() {
  var grade = gradeForLevel(LEVEL);
  var sel = PM.sessionUI.engSelection() || { subsection: 'words', topic: 'all' };
  return PM.engPlan.skillIds(grade, sel.subsection, sel.topic, sel.format);
}
```

Concretely: a small pure module `js/features/eng-plan.js` exposes
`skillIds(grade, subsection, topic, format)` and `bankFor(grade, subsection,
topic)` (returns the filtered ≥4-entry bank, falling back to `all` when a
topic has fewer than 4 entries — the existing `pickDistractors` fallback
already handles this, so the module only needs to filter). The no-repeat
window and `PM.sessionUI.isSeen` continue to work unchanged because `item.key`
remains the entry id.

---

## 4. Bank expansion (≥100 words + ≥100 sentences per grade)

### File layout (mirrors the words split, keeps `index.html` load order sane)

| File (new/edited) | Contents |
|---|---|
| `js/data/words-en.js` (edit) | `grade0` (expand 63 → 104), `grade2` (expand 28 → 104), **every entry gets a real `topic`** |
| `js/data/words-en-grades13.js` (edit) | `grade1` (expand 16 → 104), `grade3` (expand 16 → 104) |
| `js/data/sentences-en.js` (edit) | `PM.data.sentences.grade0` (new, 110), `grade2` (existing 110 re-keyed + `reviewed` field) |
| `js/data/sentences-en-grades13.js` (new) | `PM.data.sentences.grade1` (new, 110), `grade3` (new, 110) |
| `index.html` | one new `<script>` line for the sentences file, next to the words ones (line ~197 block) |

Target counts per grade: **words 104, sentences 110** (≥100 with margin;
multiples keep topic blocks even: e.g. 13 topics — not all appear in every
grade, see §2).

### Words: where the new entries come from

- grade0: +41 → 104. New topics for g0 are `colors` (10) and `numbers`
  (10) already partially covered by the untagged bank; remaining +21 spread
  across animals/food/home/family/things/feelings (concrete, picturable,
  mostly 1–2 syllables, all with an obvious emoji).
- grade1: +88 → 104. Full A1.1 set: school objects (10), actions/verbs (12),
  nature/weather (10), animals (12), food (12), family (10), colors (8),
  numbers (8), things (6).
- grade2: +76 → 104. Top-ups per existing topic (13 topics × 8 = 104; the
  7 "thin" topics — time, actions, animals, things, family, school, home,
  feelings, can — get +2 each and the rest fill to 8/topic).
- grade3: +88 → 104. A2 set: add jobs (вчитель/лікар already present),
  places, more verbs incl. irregular past (go→went is a g3 word-card),
  adjectives of opinion (interesting, boring, …).

`reviewed` policy: everything new ships `reviewed: false` (same policy as
`words-en-grades13.js`'s "READY FOR REVIEW" header) and the unit test asserts
`typeof word.reviewed === 'boolean'` (already does, `words-en.test.js:33`).
Grade-2 word bank stays `reviewed: true` as today; the migrated g2 sentence
bank gets `reviewed: false` because the header of `sentences-en.js` says the
Ukrainian column is still DRAFT — actually it is Andrew-pending; flag in
open questions.

### Sentences: grammar progression

- grade0 (Pre-A1): 3–4-word patterns only —
  `I like …`, `It is …`, `I have a …`, `I see a …`, yes/no `Do you like …?`
  (mirrors the reference framework's "simple definitions/examples" rule:
  one clause, daily-life vocabulary, no grammar jargon).
- grade1 (A1.1): present simple 1st/3rd person, `can`, `have got`,
  imperatives (`Give me …`, `Stand up.`).
- grade2 (A1.2): the existing 110 (unchanged content) — the baseline.
- grade3 (A2): past simple (`I went`, `She was`), future with `will`,
  comparatives (`bigger than`), opinion sentences (`I think …`).

Distractor machinery is unchanged: `eng-sent.js` already draws 3 same-topic
distractors with whole-bank fallback (`pickDistractors`,
`js/skills/eng-sent.js:41–68`), and a 110-entry bank per grade guarantees
every topic block (≥8 entries) can supply 3.

---

## 5. Modal picker UI

### Interaction flow

Menu → tap the English tile (`data-testid="start-en-<level>"`, currently a
`data-action="start"` button) → **modal opens instead of starting the game**
(the other three subjects keep their one-tap start; see open questions for
the alternative "modal on second tap only") → child picks:

1. **Сects subsection**: Слова / Речення / Конструктор (big buttons).
2. **Topic**: grid of topic chips (emoji + Ukrainian label), including
   "Усе разом".
3. **Грати!** starts the session with that bank + format.

The selection is persisted per kid (in the profile record under
`eng: { subsection, topic, format }` via `PM.profiles.saveActive`, so
`playLast`/tile long-press… no: so `session.playLast` can reopen the same
bank and `refreshMenu()` can label the tile with the current topic emoji).

### ASCII mockup

```
            ┌────────────────────────────────────┐
            │  🔤  Англійська мова        [✕]  │   ← header row, .picker-head
            │  Обери, що вчимо                 │
            │                                │
            │  ┌─────────┐ ┌─────────┐ ┌────┐ │
            │  │ 🔤 Слова │ │ 💬     │ │ 🧩│ │   ← subsection row (3 chips,
            │  └─────────┘ │Речення│ └Констр│ │      selected = --candy-yellow fill)
            │              └─────────┘        │
            │  Обери тему                    │
            │  ┌───────┐┌───────┐┌───────┐  │
            │  │🐾      ││🍎     ││🎨    │  │   ← topic grid, 3 per row,
            │  │Тварини ││Їжа   ││Кольор.|  │      scrollable if > 9 topics
            │  └───────┘└───────┘└───────┘  │
            │  ┌───────┐┌───────┐┌───────┐  │
            │  │🔢     ││👪    ││🏠    │  │
            │  │Числа  ││Родина││Дім   │  │
            │  └───────┘└───────┘└───────┘  │
            │  …                             │
            │  ┌──────────────────────────┐   │
            │  │        🎮  Грати!       │   │   ← primary action, --primary
            │  └──────────────────────────┘   │
            └────────────────────────────────┘
```

### HTML structure (new overlay, mirrors the existing `.overlay > .modal` pattern)

```html
<div class="overlay" id="engPicker" role="dialog" aria-modal="true" aria-labelledby="engPickerTitle">
  <div class="modal eng-picker">
    <div class="picker-head">
      <span class="picker-icon" aria-hidden="true">🔤</span>
      <h2 id="engPickerTitle" data-i18n="eng.picker.title"></h2>
      <button class="icon-btn" data-action="eng-picker-close"
              data-i18n-aria="eng.picker.close"></button>
    </div>
    <div class="picker-section" id="engSubsections" role="group"
         data-i18n-aria="eng.picker.subsectionLabel"></div>
    <div class="picker-section" id="engTopics" role="group"
         data-i18n-aria="eng.picker.topicLabel"></div>
    <button class="btn primary big picker-play" type="button"
            data-action="eng-picker-play" data-testid="eng-picker-play"
            data-i18n="eng.picker.play"></button>
  </div>
</div>
```

Subsection and topic chips are built with `createElement` + `textContent`
only (same rule as `session.js`'s badge/week rows), each chip carries
`data-testid="eng-sub-<id>"` / `data-testid="eng-topic-<id>"`.

### CSS plan (`css/main.css`, design tokens only)

- New block after the existing `.modal` rules (~line 435). Reuse the tokens —
  no new colors: chip idle = `var(--card)` on `var(--bg)`; chip selected =
  `var(--candy-yellow)` fill with `var(--ink)` outline and the existing
  `--shadow-sm` hard offset shadow; `.eng-picker` header uses
  `--candy-sky` (the `--tile-en` family) so the modal reads as "the English
  subject" before any text is read.
- `.eng-picker { max-width: 520px; background: var(--card); }`, grid for
  topics: `.picker-topics { display:grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }`.
- Chip tap target ≥ `var(--tap)` (64px). Reuse `modal-pop` entrance; respect
  the existing `prefers-reduced-motion` block (add `.eng-picker` to its
  `animation: none` list, `main.css:456`).
- Mobile: `@media` rule already exists for tiles; mirror it for chips
  (`--fs-caption` labels, wrap-safe `overflow-wrap: anywhere`).

Design-principle check (frontend-design skill): the modal is a **choice
surface for pre-readers** — every chip is emoji-led (icon first, label
second), the single primary action ("Грати!") is the only `--primary`
element, and there is exactly one orchestrated motion (the `modal-pop`
already shipped). Nothing new is decorated: no numbered markers (topics are
not a sequence), no gradient washes, no tracked-out caps.

### Integration points

- `js/ui/session.js` `refreshMenu()` (lines 55–73): keep stamping
  `data-testid="start-en-<level>"` on the tile (e2e contract unchanged), but
  the en tile's action becomes `data-action="eng-pick"` → opens `#engPicker`.
  The "Грати" (`playLast`) button keeps its one-tap behaviour.
- `js/game.js` ACTIONS map (lines 116–133): add `eng-pick`,
  `eng-picker-close`, `eng-sub`, `eng-topic`, `eng-picker-play`; each
  `eng-sub`/`eng-topic` call re-renders chip selection state.
- On "Грати!": call `PM.sessionUI.start('en', level)` with the selection
  stashed via a new `PM.sessionUI.setEngSelection(sel)`; `newEnglishQuestion()`
  in `js/ui/game.js` then asks `englishSkillIds()` (above) for the bank and
  renders the chosen format (choice buttons as today; tile-builder renders
  tap-to-place word tiles reusing `.en-option` styling so `catch-helper.js`
  keeps working).

---

## 6. New `js/core/strings.js` keys (Ukrainian only)

Concrete set: 10 picker/subsection/format keys + 14 topic keys (24 total):

| Key | Value |
|---|---|
| `eng.picker.title` | "Англійська мова" |
| `eng.picker.subsectionLabel` | "Що вчимо?" |
| `eng.picker.topicLabel` | "Обери тему" |
| `eng.picker.play` | "Грати!" |
| `eng.picker.close` | "Закрити" |
| `eng.sub.words` | "Слова" |
| `eng.sub.sentences` | "Речення" |
| `eng.sub.build` | "Збери речення" |
| `eng.blank.prompt` | "Встав пропущене слово" |
| `eng.build.prompt` | "Збери речення з слів" |
| `eng.topic.all` | "Усе разом" |
| `eng.topic.animals` | "Тварини" |
| `eng.topic.food` | "Їжа та напої" |
| `eng.topic.colors` | "Кольори" |
| `eng.topic.numbers` | "Числа" |
| `eng.topic.family` | "Родина" |
| `eng.topic.home` | "Дім" |
| `eng.topic.school` | "Школа" |
| `eng.topic.nature` | "Природа і погода" |
| `eng.topic.time` | "Час" |
| `eng.topic.actions` | "Дії" |
| `eng.topic.things` | "Речі" |
| `eng.topic.feelings` | "Почуття" |
| `eng.topic.can` | "Можу / хочу" |

(Emoji live in the data/chip layer, not in the string value, so the chips can
re-style the icon independently.)

---

## 7. Tests

### Unit

- `tests/unit/words-en.test.js` — extend the counts table to
  `[['grade0',104],['grade1',104],['grade2',104],['grade3',104]]`, load
  `words-en-grades13.js` too, and assert every `topic` is in the 13-id
  registry (or `""` → fail once migration lands).
- New `tests/unit/sentences-en.test.js` — mirror of the words test: ≥100 per
  grade, unique ids, non-empty `uk`, valid `topic`, `reviewed` boolean.
- `tests/unit/choices-four-options.test.js` — add `js/data/sentences-en.js`,
  `js/data/sentences-en-grades13.js`, `js/skills/eng-sent.js` to `loadAll()`
  (lines 18–38) so the 4-option assertion covers sentence skills; no new
  exemptions (all new formats are 4-option or tiles).
- `tests/unit/skill-eng-vocab.test.js` / `skill-eng-sent.test.js` — extend to
  all four grades; new cases for the two new formats (blank, builder) assert
  `item.answer` is present in the options/tiles and determinism under a
  seeded `?seed=`.
- New `tests/unit/eng-plan.test.js` — pure checks on
  `js/features/eng-plan.js`: every (grade, subsection, topic) selection
  resolves to a bank of ≥4 entries; `all` returns the whole bank.

### e2e

- `tests/e2e/profiles-helper.js` — `createKid` handles grades 0–3
  (`'#profileGrade' + grade`), so specs can run all four grades.
- `tests/e2e/catch-helper.js` — unchanged API; add `tileAnswer(page, words)`
  for the builder format (tap tiles in order), reusing `currentAnswer`.
- New `tests/e2e/eng-picker.spec.js` — open the modal from the en tile,
  assert every `data-testid` chip, pick a topic, start, assert the first
  question's prompt is non-empty and the options include the correct answer,
  and that console/pageerror stay clean and no third-party hosts appear
  (same guards as `subjects.spec.js`).
- `tests/e2e/subjects.spec.js` — keep the existing en flows green: the tile
  still exposes `start-en-<level>`, the spec now clicks through the modal.

---

## 8. Implementation order (phases, each leaves `npm test` green)

1. **Phase 0 — approval** of this plan (Andrew).
2. **Phase 1 — data**: tag topics on existing word entries; expand
   `words-en.js` (g0, g2) and `words-en-grades13.js` (g1, g3) to 104 each;
   split sentences into `sentences-en.js` (g0, g2) +
   `sentences-en-grades13.js` (g1, g3), 110 each, re-key
   `PM.data.sentences.gradeN`; update the two data unit tests + counts.
   Verify: `npm run test:unit`.
3. **Phase 2 — skills**: generalize `eng-sent.js` to register g0–g3 from
   `PM.data.sentences.gradeN`; add blank + builder formats to both
   `eng-vocab.js` and `eng-sent.js`; add `js/features/eng-plan.js`; update
   `choices-four-options` file list and skill specs.
   Verify: `npm run test:unit`.
4. **Phase 3 — picker UI**: `#engPicker` overlay markup, chips, strings,
   CSS; rewire the en tile through `data-action="eng-pick"`; persist the
   selection in the profile record; `refreshMenu()` labels the tile.
   Verify: `npm run test:unit && npm run test:e2e`.
5. **Phase 4 — e2e hardening**: new `eng-picker.spec.js`, profiles-helper
   grades 0–3, builder tap helper. Verify: `npm test` (unit + e2e) green.
6. **Phase 5 — review pass**: README untouched (per AGENTS.md it stays a
   short public page); UI text audit (`no-hardcoded-text` test is the gate);
   screenshot review of the modal in day/night themes.

Verification commands: `npm run test:unit`, `npm run test:e2e`, `npm test`.

---

## 9. Open questions for Andrew (blocking)

1. **Tile entry on the menu**: should the English tile open the picker modal
   on *every* tap (breaking the one-tap start the current e2e specs assume),
   or only on a long-press / " Gear"-style second interaction, keeping the
   quick start for the last-used bank?
2. **`reviewed` for the existing 110 g2 sentences**: the file header says the
   Ukrainian column is still DRAFT pending your check — should the migration
   flip everything to `reviewed: false` until you review, or keep the current
   implicit "trusted" state?
3. **Topic granularity**: is 13 topics right, or should `things` be merged
   into `home` and `can` into `actions` (→ 11 chips, less scrolling on a
   small tablet)?
4. **Builder format scope**: tap-to-place tiles (words appear as buttons the
   child taps in order) — acceptable for grade 0/1, or should the builder be
   grade 2–3 only, with g0/g1 staying pure choice?
5. **Content authoring**: the ~330 new word entries and ~330 new sentences
   will be drafted by me with `reviewed: false` — OK to ship in one PR, or
   split per grade (4 PRs) so the Ukrainian column can be reviewed as it
   lands?