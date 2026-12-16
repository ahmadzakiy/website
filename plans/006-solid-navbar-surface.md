# 006 — Solid navbar surface: drop backdrop blur and paint-property settle animation

- **Status**: IMPLEMENTED 2026-12-15; review PASS — backdrop-filter none on header/identity pill, settle keyframes transform-only, solid --page navbar in both themes
- **Commit**: `2e41ceb` plus uncommitted changes present when this plan was written
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: One file (`src/app/portfolio.css`); three regions (~10 lines changed)

## Problem

The fixed navbar pill (`.site-header-inner`) uses `backdrop-filter: blur(20px) saturate(160%)` — every scroll frame resamples and blurs whatever passes beneath the wide fixed bar, worst over the animated hero canvas. Its scroll-settle keyframes (`site-header-settle`) additionally animate `background-color` and `box-shadow` (paint properties) on the same scroll timeline, forcing a repaint of that backdrop-filtered surface per scroll tick over the first 320px. Separately, the dark-mode hero identity pill (`.dark .home-hero-aurora .hero-identity`) applies `backdrop-filter: blur(8px)` over the animated canvas.

Current code excerpts (line numbers approximate post-drift; match by content):

```css
/* .site-header-inner */
  background: var(--glass);
  -webkit-backdrop-filter: blur(20px) saturate(160%);
  backdrop-filter: blur(20px) saturate(160%);
  box-shadow: 0 4px 20px rgb(0 0 0 / 3%), inset 0 1px 0 rgb(255 255 255 / 14%);
```

```css
/* @keyframes site-header-settle */
    to {
      transform: translateY(-4px) scale(0.985);
      background-color: color-mix(in srgb, var(--page) 90%, transparent);
      box-shadow: 0 10px 36px rgb(0 0 0 / 9%), inset 0 1px 0 rgb(255 255 255 / 14%);
    }
```

```css
/* .dark .home-hero-aurora .hero-identity */
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
```

## Target

- `.site-header-inner`: solid background `var(--page)`, **no** `backdrop-filter` (remove both prefixed and standard declarations). Border, radius, blur-free shadow unchanged: keep base `box-shadow: 0 4px 20px rgb(0 0 0 / 3%), inset 0 1px 0 rgb(255 255 255 / 14%);`
- `@keyframes site-header-settle`: animate **transform only** —
  ```css
  @keyframes site-header-settle {
    to {
      transform: translateY(-4px) scale(0.985);
    }
  }
  ```
- `.dark .home-hero-aurora .hero-identity`: remove both `backdrop-filter` declarations; keep `background: rgb(0 0 0 / 22%)` translucent fill (over the charcoal gradient it still reads as a pill).

## Repo conventions to follow

- Theme tokens `--page` / `--ink` / `--glass` are defined on `.portfolio` / `.dark .portfolio` in `src/app/portfolio.css` (top of file); the header lives inside `.portfolio`, so `var(--page)` resolves per theme (light `#fbfbfd`, dark `#101113`).
- Scroll-settle pattern (timeline, range, transform-origin) stays exactly as implemented in plan 004 — only the keyframe property list changes.

## Steps

1. In `.site-header-inner`: replace the line `background: var(--glass);` with `background: var(--page);` and delete the two `backdrop-filter` lines (`-webkit-backdrop-filter: blur(20px) saturate(160%);` and `backdrop-filter: blur(20px) saturate(160%);`). Leave border, radius, padding, shadow untouched.
2. In `@keyframes site-header-settle`: delete the `background-color: ...` and `box-shadow: ...` declarations inside `to { ... }`, leaving only the `transform` declaration.
3. In `.dark .home-hero-aurora .hero-identity`: delete the `-webkit-backdrop-filter: blur(8px);` and `backdrop-filter: blur(8px);` lines. Leave the rest of the rule untouched.
4. Save. No other edits.

## Boundaries

- Do NOT touch the `@media (prefers-reduced-transparency: reduce)` block (it already sets `backdrop-filter: none` on `.site-header-inner` — harmless now, keep).
- Do NOT change the settle timeline/range/origin, the header entrance animation (`site-header-enter`), or any navbar markup (`src/components/navbar.tsx` untouched).
- Do NOT remove the hero identity pill's translucent background in dark mode.
- If excerpts don't match (drift), STOP and report.

## Verification

- **Mechanical**: `pnpm build` succeeds (CSS-only change; also run `./node_modules/.bin/tsc --noEmit` expecting exit 0 as a corruption guard).
- **Feel check** (`pnpm dev`, homepage): navbar pill is now solid page-colored in both themes (white-ish in light, near-black in dark) with border + soft shadow defining it over the hero; no frosted-glass blur. Scroll 0→320px: lift/shrink settle still plays, synchronized with hero rounding; page content scrolling beneath the pill no longer smears through blur. Dark mode: identity pill still reads as a translucent dark pill over charcoal gradient. Toggle theme: pill flips color with the theme, no reload artifacts.
- **Done when**: computed `backdrop-filter` on `.site-header-inner` and on the dark identity pill is `none`, computed `background-color` of the pill equals the theme `--page`, and the settle animation's keyframes contain only `transform`.
