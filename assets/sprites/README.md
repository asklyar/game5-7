# Sprites

Official artwork of Pokémon, one file per Pokédex number: `<dex>.webp` (192x192, WebP, 389 files, about 2.6 MB).

**Source:** PokeAPI sprites repository, `sprites/pokemon/other/official-artwork/<dex>.png`
(https://github.com/PokeAPI/sprites), downloaded 2026-12-03 and converted with ImageMagick:
`convert <dex>.png -resize 192x192 -quality 80 <dex>.webp`.

**Rights:** Pokémon and their artwork are (c) Nintendo / Creatures Inc. / Game Freak inc. They are used here only
for a free, non-commercial, private family learning game. This repository does not own them and does not grant any licence.
If a rights holder asks, remove this folder.

**Adding a Pokémon:** put `<dex>.webp` here (same size/format) and use that dex number in `js/data/pokemon.js`.
The unit test `tests/unit/sprites.test.js` fails if a used dex number has no file or the folder grows past 3 MB.
The game never loads sprites from another host; if a file is missing the emoji fallback is shown.

Batch 2 (dex 251-460, 189 files) was added 2026-12-05 from the same source with the same conversion.
English names shown next to the Ukrainian ones live in `js/data/names-en.js` (source: PokeAPI `pokemon_species_names`, language en).
