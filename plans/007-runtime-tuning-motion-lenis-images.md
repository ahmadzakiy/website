# 007 — Runtime tuning: hardware-accelerated reveals, snappier Lenis, sized thumbnails

- **Status**: IMPLEMENTED 2026-12-15; review PASS — transform-string reveals verified, Lenis lerp 0.14, thumbnails sized without unoptimized
- **Commit**: `2e41ceb` plus uncommitted changes present when this plan was written
- **Severity**: MEDIUM
- **Category**: Performance
- **Estimated scope**: Three files, ~8 lines total (`src/components/reveal.tsx`, `src/components/smooth-scroll.tsx`, `src/components/work-thumbnail.tsx`)

## Problem

Three compounding costs during scroll:

1. `src/components/reveal.tsx` uses Motion `y` shorthand variants (`hidden: { opacity: 0, y: 24 }`) on installed `motion@^12.23.0`. Per AUDIT §5, Motion `x`/`y`/`scale` shorthands before 14.2 run on the main thread; full `transform` strings are hardware-accelerated in every version. Reveals fire exactly while scrolling.
2. `src/components/smooth-scroll.tsx` configures only `anchors` on Lenis, inheriting default `lerp: 0.1` smoothing — the trailing lag users perceive as “scroll feels laggy.”
3. `src/components/work-thumbnail.tsx` renders Next `Image` with `unoptimized`, bypassing resizing: full-size images decode at natural resolution as they lazy-enter during scroll.

## Target

1. `reveal.tsx` rise variant uses transform strings, everything else identical:
   ```ts
   const riseItem: Variants = {
     hidden: { opacity: 0, transform: "translateY(24px)" },
     show: { opacity: 1, transform: "translateY(0px)", transition: { duration: REVEAL_DURATION, ease: EASE_OUT } },
   }
   ```
   (`fadeItem` unchanged — opacity only.)
2. `smooth-scroll.tsx`: `<ReactLenis options={{ anchors: { offset: -112 }, lerp: 0.14 }} root />` (anchors offset unchanged; lerp raised from default 0.1 → 0.14 for a snappier, less trailing feel).
3. `work-thumbnail.tsx`: remove the `unoptimized` prop; add `sizes="(min-width: 1024px) 540px, (min-width: 641px) 80vw, 92vw"`. Keep `loading="lazy"`, `width={512}`, `height={512}`, fallback logic untouched.

## Repo conventions to follow

- Easing/duration constants already named in `reveal.tsx` (`EASE_OUT`, `REVEAL_DURATION`, `STAGGER_STEP`) — reuse them; do not rename.
- Lenis options type is `LenisOptions` (`lerp?: number` verified in installed `lenis.d.ts`); `anchors: { offset: -112 }` already in place — extend the same options object.
- Next `Image` sizing: grid is 2-column ≥901px within `page-width` (max 70rem, gap 2.5rem → ~540px column), single column below — hence the `sizes` values above.

## Steps

1. `src/components/reveal.tsx`: replace the `riseItem` variant definition with the transform-string version from Target. Leave `fadeItem`, `container`, components, and all other code unchanged.
2. `src/components/smooth-scroll.tsx`: change the `ReactLenis` element to `<ReactLenis options={{ anchors: { offset: -112 }, lerp: 0.14 }} root />`. Nothing else in the file changes.
3. `src/components/work-thumbnail.tsx`: delete the `unoptimized` line and add the `sizes` prop from Target (place it alongside the other Image props; prop order per Biome organize — run Biome after).
4. Run `./node_modules/.bin/biome check --write` on the three files only.

## Boundaries

- Do NOT upgrade `motion` or any dependency (no installs in this plan — the transform-string route avoids the version bump entirely).
- Do NOT change reveal timings, stagger, viewport margins, Lenis `anchors` offset, or thumbnail fallback/error logic.
- Do NOT touch `src/app/page.tsx`, `src/components/project-showcase.tsx`, or any CSS.
- If excerpts don't match (drift), STOP and report.

## Verification

- **Mechanical**: `./node_modules/.bin/tsc --noEmit` (exit 0), `./node_modules/.bin/biome check` on the three files (no errors; pre-existing magic-number warnings on the bezier constant are acceptable), `pnpm build` (success).
- **Feel check** (`pnpm dev`): wheel-scroll the homepage — scroll now tracks input noticeably tighter (less floaty trailing) while remaining smooth; anchor click (“Explore my work”) still glides and lands with the section top ≈112px from viewport top; section reveals still play per-element with stagger (cards fade/rise in sequence) and complete to `opacity 1 / translateY(0)`.
- **Done when**: computed style of a mid-reveal card shows a `transform` matrix (not separate translate properties), Lenis instance options include `lerp: 0.14`, and thumbnail `<img>` elements carry a `srcset` with `sizes` applied and no `unoptimized` bypass (check `srcset` present in DevTools inspElement).
