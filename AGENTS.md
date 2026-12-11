# AGENTS.md

## Source of truth

- Task specs and delivery plans live in **Linear** (team "Andriy Sklyar",
  project "Pokemon"). Each issue carries its own branch name in the
  `gitBranchName` field — check it out as-is, never invent a branch name.
- UI text ships in Ukrainian only. README and code comments are in English.

## Conventions

- Always use `curl` for web searching/scraping (the `web_search` and
  `web_fetch` tools are disabled — their API returns 402).
- Run `npm test` (unit + e2e) and make it green before pushing or merging.
- Keep `README.md` a short public page: no "Run it locally", "Project layout",
  "Tests" or "Saves" sections.
- No third-party runtime requests: sprites, fonts and all assets are
  self-hosted under `assets/` and `fonts/`.
- Branch from origin/main; after merging, delete the feature branch and
  prune its worktree.
