# Design system / Stage 1 tokens

Based on the current v4 reference's dark natural field, restrained gold labels and large cinematic serif titles. These are implementation tokens for the shell, subject to final scene art direction.

| Token      | Value       | Use                       |
| ---------- | ----------- | ------------------------- |
| `--ink`    | `#091a18`   | Page background           |
| `--deep`   | `#071412`   | Deep overlay              |
| `--forest` | `#102b25`   | Panels and controls       |
| `--gold`   | `#c9a96c`   | Interactive/focus accents |
| `--ivory`  | `#f4eee0`   | Main text                 |
| `--muted`  | `#b6c0b6`   | Supporting text           |
| `--line`   | `#6e806d88` | Dividers                  |

Display type uses Georgia/serif until a licensed final face is selected; body uses the system sans stack. Scene titles scale from roughly 3–8.5rem; body is at least 1rem; utility labels around .73–.78rem and never carry essential narrative information alone. Layout uses fluid page gutters `clamp(1.3rem, 6vw, 6rem)` and a max 84rem content width; full-width imagery extends beyond the content grid. Panels use translucent dark green and thin lines, with no standard card grid on the expedition.

Hover raises a control subtly and brightens its gold border; active returns to baseline; focus-visible has a 2px gold outline with offset; disabled reduces opacity and interaction. Motion starts with 200–280ms UI transitions. Prefer reduced motion removes transitions and uses static scene art. The shell supports 320, 390, 768, 1024, 1440, 1920, 2560 and 3840px through fluid sizing and a 700px navigation breakpoint. Final art direction and typography need validation during Stage 2.
