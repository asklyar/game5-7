# Self-hosted fonts

The game ships its own copies of three fonts, so no font is fetched from a
third party. All three are licensed under the SIL Open Font License 1.1
(see `fonts/*-OFL-1.1.txt`).

| Family  | Files (`fonts/`)                                | Used for                                  |
| ------- | ------------------------------------------------- | ------------------------------------------ |
| Andika  | `andika-latin-{400,700}.woff2`, `andika-cyrillic-{400,700}.woff2` | body/fallback face (full Cyrillic + Latin) |
| Fredoka | `fredoka-latin-700.woff2`                      | heavy rounded display face (Latin + digits) |
| Nunito  | `nunito-cyrillic-900.woff2`, `nunito-latin-900.woff2` | heavy rounded display face (Cyrillic)  |

Declared in `css/main.css` (`@font-face`); the `--font-display` /
`--font-body` stacks in the same file pick the families.

## Updating a family

Take the newer `files/*.woff2` subsets for the same subsets from the family's
official package (e.g. Fontsource) and keep the file names above, so
`css/main.css` keeps working unchanged. `tests/unit/fonts.test.js` checks the
files exist and are real WOFF2.