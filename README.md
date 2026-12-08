# Математичні Покемони (PokeMath)

[![CI](https://github.com/asklyar/game5-7/actions/workflows/test.yml/badge.svg)](https://github.com/asklyar/game5-7/actions/workflows/test.yml)
[![No build step](https://img.shields.io/badge/build-none-brightgreen)](#run-it-locally)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A free, no-account, browser-based learning game for young Ukrainian kids.
Kids answer questions in **Math** ("Математика"), **Ukrainian language**
("Мова"), **Nature** ("Я досліджую світ") and **English** — and every correct
answer helps "catch" a Pokémon, so learning feels like a game.

**[▶ Try it live](https://asklyar.github.io/game5-7/)**

![PokeMath screenshot](assets/screenshot.png)

## Features

- 🎮 Four subjects: Math, Ukrainian language, Nature ("Я досліджую світ") and English vocabulary
- 🎯 Two age tracks — grade 0 (age 5) and grade 2 (age 7)
- 🚫 No punishment: no failing timers, no penalties for wrong answers
- 🔊 Sound, voice, hints and animations are all optional (sound and voice are off by default)
- 🔒 Privacy first: no accounts, no tracking — everything stays on the device (localStorage)
- 📱 Big tap targets, works on tablets; dark mode and reduced-motion supported

## For parents & teachers

Open the link above in any modern browser — no install, no sign-up, no data
leaves the device. Progress is saved per grade automatically.

## Run it locally

There is no build step. From the repo root:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000> (it won't work reliably from `file://`).

## For contributors & developers

### Project layout

```
index.html            single page: markup, inline i18n keys, script tags
404.html              static "page not found" page (relative links)
css/main.css          all styles, self-hosted @font-face, dark mode, reduced motion
fonts/               self-hosted Andika (SIL OFL 1.1) + licence
favicon.svg
assets/              sprites and screenshots
js/
  core/              event bus, store, settings, strings (all UI text)
  data/              pokemon, words-en, nature & ukr grade0/2 content
  skills/            skill registry: math, eng-vocab, nature, ukr
  features/          no-repeat, sound, collection
  game.js            state, per-subject routing, save/load
  ui/               question flow + Pokédex catalog
tests/unit/          node:test suites (one per module or skill)
tests/e2e/          Playwright suites (subjects, settings, baseline, smoke)
docs/               review checklists, font notes
.github/workflows/  CI: unit + e2e on push and pull request to main
```

### Tests

One-time setup (for the browser tests):

```sh
npm install
npx playwright install chromium
```

Commands:

```sh
npm test           # unit, then e2e
npm run test:unit # node --test tests/unit/*.test.js (Node 20 and 22)
npm run test:e2e  # Playwright on chromium; starts python3 -m http.server 4173
```

### Saves (localStorage)

All keys use the `pokemath_` prefix and stay on the device.

| Key | Meaning |
| --- | --- |
| `pokemath_schema` | storage schema version (currently `1`) |
| `pokemath_profile_g0` / `pokemath_profile_g2` | grade 0 / grade 2 profile: `{collection, score, caught}` |
| `pokemath_settings` | settings object: `sound`, `voice`, `animations`, `theme` |
| `pokemath_l5`, `pokemath_l7` | legacy saves, read once for migration and kept untouched |

## License & disclaimer

The code in this repository is released under the [MIT License](LICENSE).

Fan-made, non-commercial educational project. Pokémon is © Nintendo /
Game Freak / Creatures. Pokémon artwork is hot-linked, not copied.
Andika font is © SIL International, licensed under the SIL OFL 1.1.