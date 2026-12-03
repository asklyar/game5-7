# Математичні Покемони (PokeMath)

A free, no-account, Pokémon-themed learning game for two Ukrainian children
(grade 0 = age 5, grade 2 = age 7). Kids answer questions in **Math**,
**Ukrainian language**, **Nature** ("Я досліджую світ") and **English**. Every
correct answer helps "catch" a Pokémon, so progress feels like a game.

Product rules: all UI text in Ukrainian, big tap targets, no punishment for wrong
answers, no failing timers, sound / voice / hints / animations can be switched
off (sound and voice are off by default), and nothing leaves the device.

The full product spec, task list and agent workflow are in [`Task.md`](Task.md).

## Run it locally

There is no build step. From the repo root:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000>. The page does not work reliably from `file://`.

## Deploy (GitHub Pages)

Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`. The site
is expected at `https://<username>.github.io/game5-7/` (URL not yet confirmed,
see Task.md S06). Pokémon sprites are still loaded from `raw.githubusercontent.com`
until task S01 self-hosts them.

## Folder layout

```
index.html            single page: markup, inline data-i18n keys, script tags
404.html              static "page not found" page (relative links)
css/main.css          all styles, self-hosted @font-face, dark mode, reduced motion
fonts/                self-hosted Andika (SIL OFL 1.1) + licence
favicon.svg
js/
  core/               00-pm (event bus, settings UI), store, rng, settings, strings (all UI text)
  data/               pokemon, words-en, nature-grade0/2, ukr-grade0/2 (content only)
  skills/             registry (skill contract), math-*, eng-vocab, nature, ukr
  features/           no-repeat, sound, collection
  game.js             state, routing per subject, save/load
  ui/                 game (question flow), catalog (Pokédex)
tests/unit/           node:test suites (one per module or skill)
tests/e2e/            Playwright suites (subjects, settings, baseline, smoke)
docs/                 R08 Ukrainian review checklist, font notes
.github/workflows/    CI: unit + e2e on push and pull request to main
```

## Running tests

One-time setup (for the browser tests):

```sh
npm install
npx playwright install chromium
```

Commands:

```sh
npm test              # unit, then e2e
npm run test:unit     # node --test tests/unit/*.test.js (Node 20 and 22)
npm run test:e2e      # Playwright on chromium; starts python3 -m http.server 4173
```

## Saves (localStorage)

All keys use the `pokemath_` prefix and stay on the device.

| Key | Meaning |
| --- | --- |
| `pokemath_schema` | storage schema version (currently `1`) |
| `pokemath_profile_g0` | grade 0 profile: `{collection, score, caught}` |
| `pokemath_profile_g2` | grade 2 profile: `{collection, score, caught}` |
| `pokemath_settings` | settings object: `sound`, `voice`, `animations`, `theme` |
| `pokemath_l5`, `pokemath_l7` | legacy saves, read once for migration and kept untouched |

## Disclaimer

Fan-made, non-commercial educational project. Pokémon is © Nintendo / Game Freak /
Creatures. Pokémon artwork is hot-linked, not copied.
