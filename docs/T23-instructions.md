# Andika font (self-hosted)

The game ships its own copy of the Andika font, so no font is fetched from a third party.

- Files: `fonts/andika-latin-400.woff2`, `fonts/andika-latin-700.woff2` (English words),
  `fonts/andika-cyrillic-400.woff2`, `fonts/andika-cyrillic-700.woff2` (Ukrainian).
- Source: Fontsource `@fontsource/andika` 5.3.0 (WOFF2 subsets of Andika, SIL OFL 1.1).
- License: `fonts/ANDIKA-OFL-1.1.txt`.
- Declared in `css/main.css` (`@font-face`). Checked by `tests/unit/fonts.test.js`.

To update: take the newer `files/*.woff2` for the same four subsets from the package and keep the file names.
