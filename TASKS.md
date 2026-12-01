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

---

### 0. Executive summary (read first)
