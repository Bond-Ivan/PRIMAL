# PRIMAL — Before Humanity

PRIMAL is a cinematic educational expedition with six chapters. Chapters 01–05 are complete and visually accepted. Chapter 06 is a structural preview for Stage 7. The project is local and has not been deployed.

## Run locally

Requires Node 22.12+ and npm. Dependencies are resolved from the public npm Registry by the project `.npmrc`.

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite. The project is not deployed.

## Checks

```sh
npm run typecheck
npm run lint
npm run format
npm run test
npm run test:e2e
npm run build
```

Playwright requires local Chromium and WebKit installations (`npx playwright install chromium webkit`) if absent.

## Expedition

1. Chapter 01 — Dawn of Titans — accepted.
2. Chapter 02 — The Ancient Forest — accepted.
3. Chapter 03 — Masters of the Sky — accepted.
4. Chapter 04 — River of Armor — accepted.
5. Chapter 05 — Into the Depths — accepted; two ocean compositions, animated mosasaur, seven Field Notes, Compare Scale and shared museum progress.
6. Chapter 06 — The King of the Cretaceous — structural preview; volcanic Tyrannosaurus finale planned for Stage 7.

`/` renders these six chapters in order and derives navigation, chapter counters and archive entries from `src/config/scenes.ts`. Expedition progress follows actual document scroll length. Direct hashes for accepted chapters and `#into-the-depths` remain available. Retired chapter hashes return safely to the expedition start. `/archive`, `/archive/:slug`, `/about` and unknown paths remain routed; inner pages still contain structural editorial placeholders.

Settings and educational discoveries persist locally. Their storage keys and accepted Field Note IDs are unchanged. Chapter 05 has seven sourced discoveries; Chapter 06 has none yet. The original v4 eight-scene manifest and graphic resources remain available in `public/source-library/`; current optimized derivatives for Chapters 01–05 live under `public/assets-optimized/`.

Flying Leaves System remains disabled until Stage 9 review. Music and sound remain deferred until Stage 10. See `ROADMAP.md` for the revised Stage 1–12 plan and historical scope, and `EXPEDITION-STRUCTURE-MIGRATION-REPORT.md` for this migration. Technical references: `ARCHITECTURE.md`, `ASSET-AUDIT.md`, `DESIGN-SYSTEM.md`, `ANIMATION-ARCHITECTURE.md`, `AUDIO-ARCHITECTURE.md`, and `PROGRESS.md`.
