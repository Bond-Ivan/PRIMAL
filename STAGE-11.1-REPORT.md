# Stage 11.1 — Responsive Design & Mobile Experience

## Changes

- Rebuilt the header layout so desktop links remain on one line. At 1000 px and below, navigation moves to the compact menu before the translated labels can crowd the logo or controls. At 600 px and below, the language switcher takes a second header row; sound, settings and menu remain reachable in the first row. Menu position follows the actual header height.
- Removed arbitrary word breaks from Russian and Chinese display headings. Refined the Russian editorial wording in the first chapter, Archive, About and chapter labels, and the Chinese first-chapter title. These retain the intended meaning while using natural lines and spacing.
- Adjusted the minimum-width compositions for Archive and the long scientific names _Ornitholestes_ and _Tyrannosaurus rex_. Widened the tablet stalker exhibit copy without covering the creature.
- Replaced untranslated “Field Notes” references in Russian and Chinese educational paragraphs with their localized names. Stable chapter, species and discovery IDs, the AudioEngine and scene controllers were not changed.

## Visual and technical review

- Reviewed the six chapter compositions in EN, RU and zh-Hans at mobile width. The five interchapter bridges contain decorative layers without text. Reviewed Archive, About, filters, scientific facts, mobile navigation and Field Note dialog in all three languages. Checked all nine Species Details at 320, 390 and 768 px and the main routes at desktop, tablet and mobile widths.
- Targeted Playwright acceptance: four passes across Chromium and WebKit. Header geometry, desktop link line count and narrow editorial/scientific headings pass. The English Archive heading at 320 px was corrected after the first targeted run; only the affected test was repeated.
- Translation inventory: 826 strings, three locales, seven sections. TypeScript, ESLint, Prettier, focused Vitest, production build and `git diff --check` pass. Vite serves at `http://localhost:4179/`.

## Remaining scope

- Complete browser regression and performance acceptance belong to Stage 11.2. The production build still reports a large main JavaScript chunk.
- Final aesthetic acceptance remains with the user. No push, merge or deployment was performed.
