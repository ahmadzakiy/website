# 008 — Move the hero bottom blend away from the CTA buttons

- **Status**: IMPLEMENTED 2026-12-16; review PASS — executor diff verified in browser (button bottom 96px from hero bottom, fade starts 64px from bottom = 32px clear gap, button fully opaque, no seam line); executed together with a user-requested `.hero-actions { margin-bottom: 1rem }` addendum
- **Commit**: `2e41ceb` plus uncommitted changes present when this plan was written
- **Severity**: LOW
- **Category**: Cohesion (spacing rhythm of the hero exit transition)
- **Estimated scope**: One file (`src/app/portfolio.css`); two mask declarations changed (4 lines)

## Problem

The hero's bottom blend (mask fade that dissolves the panel into the page) starts only **8px below the CTA buttons**, so the fade band visually crowds the buttons and makes them look like they sit on a dissolving edge.

Current geometry — the buttons' bottom edge is exactly the hero's bottom padding away from the box bottom (`src/app/portfolio.css:254`, `.home-hero-aurora { padding-block: 9.25rem 5rem; }` → buttons end 5rem above the box bottom on desktop; mobile `padding-block: 7.5rem 3.5rem` at line 1098 → 3.5rem). The mask fade starts at:

```css
/* desktop — src/app/portfolio.css:194-195 */
  -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 4.5rem), transparent calc(100% - 3.5rem));
  mask-image: linear-gradient(to bottom, #000 calc(100% - 4.5rem), transparent calc(100% - 3.5rem));

/* mobile (@media max-width: 640px) — src/app/portfolio.css:1074-1075 */
    -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 3rem), transparent calc(100% - 2.25rem));
    mask-image: linear-gradient(to bottom, #000 calc(100% - 3rem), transparent calc(100% - 2.25rem));
```

Desktop gap: 5rem (button bottom) − 4.5rem (fade start) = **0.5rem = 8px**. Mobile gap: 3.5rem − 3rem = **0.5rem = 8px**.

Constraints any fix must simultaneously satisfy (both learned from prior iterations):

1. Fade must **complete above the box bottom edge** (transparent strip at the edge), otherwise a visible 1px seam line appears where the panel ends — do not revert to ending the fade exactly at `100%`.
2. Fade must **not enter the buttons** (a previous attempt starting the fade 7rem from the bottom sliced visibly through the CTA pill) — the fade start must stay strictly below the buttons' bottom edge.

## Target

Shift both fade zones down so there is a clear air gap below the buttons, keeping a transparent strip at the box edge:

```css
/* desktop */
  -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 4rem), transparent calc(100% - 2.75rem));
  mask-image: linear-gradient(to bottom, #000 calc(100% - 4rem), transparent calc(100% - 2.75rem));

/* mobile (@media max-width: 640px) */
    -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 2.75rem), transparent calc(100% - 1.75rem));
    mask-image: linear-gradient(to bottom, #000 calc(100% - 2.75rem), transparent calc(100% - 1.75rem));
```

Resulting geometry: desktop gap button→fade = 5rem − 4rem = **1rem (16px)**, fade length 1.25rem, transparent strip 2.75rem at the edge. Mobile gap = 3.5rem − 2.75rem = **0.75rem (12px)**, fade length 1rem, transparent strip 1.75rem. Hero height, clip-path morph, and navbar handoff ranges are unchanged (the mask is a static gradient; it moves with neither scroll nor layout).

## Repo conventions to follow

- Hero blend mask lives on `.home-hero` (desktop, ~line 194) with its mobile override inside `@media (max-width: 640px)` (~line 1074); both `-webkit-mask-image` and standard `mask-image` declarations are always paired — change both.
- No easing/duration tokens involved (static mask). Do not introduce new custom properties.

## Steps

1. In `src/app/portfolio.css`, replace the two desktop mask declarations (lines 194–195, under `.home-hero`) with the desktop target above.
2. In the `@media (max-width: 640px)` block, replace the two mobile mask declarations (lines 1074–1075, under `.home-hero`) with the mobile target above.
3. Save. Nothing else changes.

## Boundaries

- Do NOT touch hero paddings (`.home-hero-aurora` `padding-block` at desktop line 254 and mobile line 1098), the clip-path morph keyframes, or the navbar handoff animation ranges in the `@supports` block.
- Do NOT remove the mask, do NOT end the fade at `100%` (reintroduces the edge seam line), and do NOT start the fade above the button bottoms (reintroduces the sliced-button artifact).
- If the excerpts do not match the code you find (drift since the commit stamp), STOP and report instead of improvising.

## Verification

- **Mechanical**: `pnpm build` succeeds (CSS-only change; also run `./node_modules/.bin/tsc --noEmit` expecting exit 0 as a corruption guard).
- **Feel check** (`pnpm dev`, homepage):
  - At scroll 0: the gradient dissolve now starts a clear ~16px below the “Explore my work” button — button sits on solid gradient, fade band reads as the panel melting into the page underneath it, no hard line at the panel's bottom edge.
  - Settled (scroll ≥340px): bottom corners still soft-fade into the page; no seam line at the panel bottom; buttons untouched at every scroll position (scrub up/down through the hero exit and confirm the button never gets sliced by the fade).
  - Narrow viewport (~390px): same — fade band sits below the buttons with visible air between button bottom and the dissolve.
- **Done when**: at both breakpoints there is visible solid gradient between the buttons and the fade start (≥12px), the panel bottom edge shows no seam line, and buttons render fully opaque at all scroll positions.
