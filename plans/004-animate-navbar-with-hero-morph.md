# 004 — Animate the navbar in sync with the hero scroll morph

- **Status**: IMPLEMENTED 2026-12-15; executor diff reviewed against review-animations STANDARDS.md — PASS; browser-verified settled transform matrix(0.985, 0, 0, 0.985, 0, -4) synced with hero round over 0–320px
- **Commit**: `2e41ceb` plus the uncommitted aurora/Unicorn-hero changes present when this plan was written
- **Severity**: LOW
- **Category**: Missed opportunities (cohesion — the navbar is static while the hero morphs around it)
- **Estimated scope**: One file (`src/app/portfolio.css`); ~20 lines added in two places

## Problem

On the homepage, scrolling drives a scroll-linked morph of the hero gradient (full-bleed → rounded panel settling below the navbar, over `0px → 320px` of scroll). The fixed navbar does not participate: it sits unchanged while the hero transforms beneath it, so the top of the page feels like two unrelated systems. The navbar should settle (compact slightly, solidify its glass, deepen shadow) over the **same** 320px scroll range so both arrive together.

Current navbar styles — `src/app/portfolio.css:72-89`:

```css
.site-header-inner {
  position: relative;
  width: min(70rem, calc(100% - 3rem));
  min-height: 4rem;
  padding: 0.625rem 1.125rem;
  margin-inline: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  border: 1px solid rgb(127 127 140 / 13%);
  border-radius: 1.375rem;
  background: var(--glass);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  backdrop-filter: blur(20px) saturate(160%);
  box-shadow: 0 4px 20px rgb(0 0 0 / 3%), inset 0 1px 0 rgb(255 255 255 / 14%);
  pointer-events: auto;
}
```

The hero morph it must sync with — `src/app/portfolio.css:183-199`:

```css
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

A second scroll-driven animation on `.site-header-inner`, same timeline (`scroll(root block)`), same range (`0px 320px`), `linear both`, animating only to a settled state:

```css
/* target — add inside the existing @supports (animation-timeline: scroll()) block,
   directly after the .home-hero rule and before its @keyframes */
  .site-header-inner {
    transform-origin: center top;
    animation: site-header-settle linear both;
    animation-timeline: scroll(root block);
    animation-range: 0px 320px;
  }

/* target — add directly after the @keyframes home-hero-scroll-round block,
   still inside the same @supports block */
  @keyframes site-header-settle {
    to {
      transform: translateY(-4px) scale(0.985);
      background-color: color-mix(in srgb, var(--page) 90%, transparent);
      box-shadow: 0 10px 36px rgb(0 0 0 / 9%), inset 0 1px 0 rgb(255 255 255 / 14%);
    }
  }
```

And reduced-motion opt-out — inside the existing `@media (prefers-reduced-motion: reduce)` block (the one already containing `.home-hero { animation: none; }`), add:

```css
  .site-header-inner {
    animation: none;
  }
```

Values rationale (do not substitute): scale `0.985` sits inside the 0.95–0.98…0.97 press-feedback band's subtle end (AUDIT §3: keep subtle, 0.95–0.98) — this is a settle, not a press, so stay at the gentle end; `translateY(-4px)` lifts it toward the viewport top as the hero panel drops below it; `linear` + scroll timeline because position must track scroll 1:1 (AUDIT §2: constant/position-following motion is `linear`); no duration applies (scroll-driven). Background uses the existing `--page` theme token so light/dark both solidify correctly; `--glass` alone is already translucent and cannot get more opaque by mixing with transparent.

## Repo conventions to follow

- Scroll-driven animation pattern is established by the hero rule quoted above (`src/app/portfolio.css:183-199`): `@supports (animation-timeline: scroll())` guard, `animation-timeline: scroll(root block)`, `animation-range: 0px 320px`, `linear both`, keyframes with explicit `from`/`to` for clip-path. Reuse the identical pattern — do not invent a JS scroll listener (see `src/components/smooth-scroll.tsx` for the existing reduced-motion native-scroll behavior; no JS changes needed).
- Reduced-motion opt-outs live in the single `@media (prefers-reduced-motion: reduce)` block near the end of `src/app/portfolio.css` (exemplar: the `.home-hero { animation: none; }` rule added there).
- Theme colors come from `.portfolio` custom properties (`--page`, `--glass` at `src/app/portfolio.css:2-30`); do not hardcode light-mode hex.

## Steps

1. In `src/app/portfolio.css`, inside the existing `@supports (animation-timeline: scroll())` block that starts at line 183, after the `.home-hero { ... }` rule (ends line 189) and before `@keyframes home-hero-scroll-round`, insert the `.site-header-inner` rule from Target verbatim (including `transform-origin: center top;`).
2. In that same `@supports` block, after the closing brace of `@keyframes home-hero-scroll-round` (currently line 198) and before the block's closing brace (line 199), insert the `@keyframes site-header-settle` rule from Target verbatim.
3. Find the `@media (prefers-reduced-motion: reduce)` block (search for `.home-hero {` followed by `animation: none;` inside it). Add the `.site-header-inner { animation: none; }` rule from Target inside that block, next to the `.home-hero` rule.
4. Save. No other edits.

## Boundaries

- Do NOT touch the mobile `@supports` block or its `@keyframes home-hero-scroll-round` redefinition (inside `@media (max-width: 640px)`, ~line 1063): the navbar animation is breakpoint-independent and lives only in the desktop block above.
- Do NOT touch `.site-header-inner` base declarations (width, min-height, padding, border, radius, blur) or its `@container site-header` overrides (~line 985).
- Do NOT add `will-change` (permanent promotion is wasteful; the scroll animation handles compositing), do NOT animate width/height/margin/padding, and do NOT add a JS scroll listener or `useState`/`useEffect` anywhere.
- Do NOT change `src/components/navbar.tsx`, `src/components/site-shell.tsx`, or the `/instantly` route — the navbar is not rendered there (SiteShell bypass), so it is unaffected by construction.
- If the excerpts above do not match the code you find (drift since the commit stamp), STOP and report instead of improvising.

## Verification

- **Mechanical**: run `./node_modules/.bin/tsc --noEmit` (expect exit 0) and `pnpm build` (expect success). CSS-only change; these guard against accidental file corruption and brace mismatch breaking the whole stylesheet.
- **Feel check**: run `pnpm dev`, open `http://localhost:9000/`:
  - Scroll slowly from top to ~320px: navbar and hero morph **arrive together** — by ~320px the navbar has lifted 4px, shrunk ~1.5%, its glass is more opaque, and its shadow is deeper; no lag or double-step between the two.
  - Scroll back to top: navbar returns exactly to its initial size/glass (scroll-driven animations reverse with scroll direction; confirm no stuck end-state).
  - Continue past 600px: navbar stays in the settled state (range fill `both` holds) and remains fully legible over page content.
  - Open the mobile menu at scroll 0 (narrow viewport ≤640px): menu opens at natural size (animation progress 0 → no transform); with the page scrolled ≥320px first, then opening the menu, it shows at the settled 0.985 scale — confirm it still looks intentional and nothing is clipped.
  - Emulate `prefers-reduced-motion: reduce` (DevTools Rendering panel): navbar and hero are both static while scrolling; navbar keeps base glass/shadow.
  - Hard-refresh: no flash of double-size navbar (the `from` state is the element's natural style, so there is nothing to interpolate *from* — confirm first paint is already correct).
- **Done when**: navbar settle is visibly synchronized with the hero rounding over the same 320px range, fully reversible, inert under reduced motion, and unchanged on `/instantly` and all other routes.
