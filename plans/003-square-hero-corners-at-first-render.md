# 003 — Start the hero with square corners, round only on scroll

- **Status**: IMPLEMENTED 2026-12-15; executor diff reviewed against review-animations STANDARDS.md — PASS; browser-verified square corners at scroll 0 (aurora radius 0px), rounded settle unchanged
- **Commit**: `2e41ceb` plus the uncommitted aurora/Unicorn-hero changes present when this plan was written
- **Severity**: LOW
- **Category**: Purpose & frequency (spatial consistency of the morph's from-state)
- **Estimated scope**: One file (`src/app/portfolio.css`); two declarations removed

## Problem

The homepage hero is meant to start full-bleed with **square** corners and round only as the user scrolls (scroll-driven `clip-path` morph on `.home-hero`). But the inner panel also carries its own `border-radius`, so the corners are already rounded on first render — the morph's `from` state (`round 0`) is defeated at the bottom corners (and at the top corners behind the navbar).

Current code — `src/app/portfolio.css:207-215`:

```css
.home-hero-aurora {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-block: 9.25rem 5rem;
  border-radius: 1.5rem;
  overflow: clip;
  background: #0876ed;
}
```

And the mobile override — `src/app/portfolio.css:1078-1081`:

```css
  .home-hero-aurora {
    padding-block: 7.5rem 3.5rem;
    border-radius: 1.25rem;
  }
```

Meanwhile the rounding that *should* own the shape already exists on the parent — `src/app/portfolio.css:176-199`:

```css
.home-hero {
  position: relative;
  isolation: isolate;
  text-align: center;
  clip-path: inset(5.75rem max(2.5rem, calc(50% - 35rem)) 0 max(2.5rem, calc(50% - 35rem)) round 1.5rem);
}

@supports (animation-timeline: scroll()) {
  .home-hero {
    clip-path: inset(0 0 0 0 round 0);
    animation: home-hero-scroll-round linear both;
    animation-timeline: scroll(root block);
    animation-range: 0px 320px;
  }

  @keyframes home-hero-scroll-round {
    from {
      clip-path: inset(0 0 0 0 round 0);
    }
    to {
      clip-path: inset(calc(320px + 5.75rem) max(2.5rem, calc(50% - 35rem)) 0 max(2.5rem, calc(50% - 35rem)) round 1.5rem);
    }
  }
}
```

## Target

Exactly one owner of corner rounding: the parent `.home-hero` clip-path morph. `.home-hero-aurora` keeps `overflow: clip` (it clips the Unicorn canvas to the panel box) but declares **no** `border-radius` at any breakpoint. End state:

```css
/* src/app/portfolio.css — target, desktop */
.home-hero-aurora {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-block: 9.25rem 5rem;
  overflow: clip;
  background: #0876ed;
}

/* src/app/portfolio.css — target, inside @media (max-width: 640px) */
  .home-hero-aurora {
    padding-block: 7.5rem 3.5rem;
  }
```

Resulting behavior:

- Scroll 0: all four gradient corners square (`clip-path: inset(0 0 0 0 round 0)` from the keyframes wins over the parent base rule).
- Scroll ≥320px: identical to today — `round 1.5rem` desktop / `1.25rem` mobile from the clip-path `to` frame.
- Browsers without scroll-driven animations: unchanged — the parent base `clip-path` already ends in `round 1.5rem` (mobile: `round 1.25rem` at `src/app/portfolio.css` mobile `.home-hero` rule).

## Repo conventions to follow

- Shape morphs in this hero live on `.home-hero` via clip-path (exemplar above, `src/app/portfolio.css:176-199`); the child panel only clips overflow.
- No easing/duration tokens are involved — the morph is scroll-driven and `linear` by design (position follows scroll 1:1).

## Steps

1. In `src/app/portfolio.css`, in the `.home-hero-aurora` rule at line 207, delete the declaration `border-radius: 1.5rem;`. Change nothing else in that rule.
2. In the `@media (max-width: 640px)` block, in the `.home-hero-aurora` rule (currently ~line 1078), delete the declaration `border-radius: 1.25rem;`. Change nothing else in that rule.
3. Save. No markup, no other selectors change.

## Boundaries

- Do NOT touch the `.home-hero` clip-path rules, the `@keyframes home-hero-scroll-round` definitions (desktop or mobile), or `.home-hero-aurora`'s `overflow: clip` / padding / background.
- Do NOT touch other `border-radius` declarations elsewhere in the file (e.g. `.contact-email`, `.site-header-inner` container-query rule) — they are unrelated components.
- Do NOT change `src/app/page.tsx` or `src/components/ui/aurora-background.tsx`.
- If the excerpts above do not match the code you find (drift since the commit stamp), STOP and report instead of improvising.

## Verification

- **Mechanical**: run `./node_modules/.bin/tsc --noEmit` (expect exit 0; CSS-only change, guard against accidental file corruption) and `pnpm build` (expect success, `/` static).
- **Feel check**: run `pnpm dev`, open `http://localhost:9000/`:
  - At load (scroll 0): the blue gradient reaches all four viewport corners **square** — especially the bottom-left/bottom-right corners where the next section begins; no rounding visible anywhere.
  - Scroll slowly through the first ~320px: corners gradually round (24px desktop) exactly as the side/top insets open; nothing pops at the moment rounding starts.
  - Scroll back to top: corners return to fully square (scroll-driven animations are reversible — confirm no stuck radius).
  - Resize to ~390px wide (mobile): same behavior with the 20px (1.25rem) end radius.
  - DevTools Animations panel at 10% playback is not applicable (scroll-driven); instead scrub scroll position manually and confirm `clip-path` in Computed styles interpolates `round 0px → round 24px`.
- **Done when**: first render shows square gradient corners at both breakpoints, settled state is visually identical to before the change, and the pause toggle/tooltip at bottom-right remain fully inside the panel at every scroll position.
