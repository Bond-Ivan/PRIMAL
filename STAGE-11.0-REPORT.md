# Stage 11.0 — Internationalization & Localization

## Implementation

- Added `i18next` and `react-i18next` with typed locale and section keys. English is the default; Russian and Simplified Chinese are stored in seven matching resource sections. No external translation service was used.
- Localized 826 registered English strings across navigation, all six chapters, educational notes and overlays, Archive and species pages, About, sound and preferences, errors, accessibility labels, and page metadata. Scientific names and publication titles remain unchanged.
- Added the EN / RU / 中文 control to the existing navigation. The selection persists in `localStorage`, updates the document language, and changes text in place so the active route, scene scroll, filters, audio runtime and discovery state remain mounted.
- Archive search accepts English, Russian, Chinese and scientific names, including after a language change. Cyrillic and Chinese use system font fallbacks and adjusted heading spacing.

## Verification

- Translation inventory: **826 source strings, 3 locales, 7 sections**, with no missing or stale keys.
- TypeScript, ESLint and Prettier for changed files: pass. The focused Vitest test: 1 pass.
- Focused Playwright localization checks: **8 passes** across Chromium and WebKit. They cover a live Forest scene, persistence, Archive search, Species Details, Field Notes, Compare Scale, Journal, Discovery Lens, About, 404 and mobile width. Six passed in the first run; the two Forest overlay cases passed after the test waited for dialog close before the next interaction.
- Production build and `git diff --check`: pass. Vite responds at `http://localhost:4179/`.

## Remaining scope

- Full device regression and visual refinement belong to Stage 11.1; performance and complete acceptance belong to Stage 11.2.
- The production build reports a large main JavaScript chunk. Code splitting is reserved for Stage 11.2.
- System font rendering varies by device; the targeted desktop and mobile browser checks did not show horizontal overflow.
