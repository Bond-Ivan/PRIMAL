# PRIMAL / Chapter 03 — cleaned graphics
18 named originals and 18 derived clean assets. Use clean/ for integration; originals/ are untouched.

- Conservative edge decontamination: only strongly chromatic pixels close to the alpha boundary were replaced using nearby interior texture; original rig alpha remains unchanged. Very low alpha on solid environment assets was suppressed. Transparent RGB zeroed. Cloud wisps retained. This is not a guarantee of invisible fringes in every compositing condition.
- Waterfall masks are hand-mapped starter masks in the 2172 × 724 cliff image coordinates. Animate downward inside these masks only; review/adjust against the actual waterfall pixels in browser.
- Preserve source coordinates. Body and GLIDE wings use 2172 × 724; UP/DOWN and shadow use 2172 × 1764; apply +520 Y to original-sized components for rig assembly.
- Foreground rock assets have intentional bottom and outer-side crop. Keep those edges outside viewport throughout camera motion; do not reveal them. Mountains and clouds may also touch their source canvas edges; overscan or mask in scene. Close wing requires overscan and verified opaque viewport coverage.
- No separate shoulder overlays necessary for the previously tested static poses. Shadow PNG is a neutral static mask; dynamic shadow must follow live geometry.
- No live browser verification or full animation rerender after this cleanup. Motion implementation, final water mask tuning and responsive coverage remain pending. No new graphics generated.
- audit/ compares before (left) and after (right), and previews water masks.
