# 005 — Bake monochrome hero gradient into assets, drop CSS filter, tune canvas cost

- **Status**: IMPLEMENTED 2026-12-15; review PASS — filter none in both themes, baked assets swapped on theme toggle without reload, canvas dpi 1.25/fps 45, no console errors
- **Commit**: `2e41ceb` plus uncommitted changes present when this plan was written
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 2 new image assets, `src/components/ui/aurora-background.tsx` (theme-aware scene source + canvas tuning), `src/app/portfolio.css` (remove filters, per-theme fallback images)

## Problem

`.aurora-background__visual` applies `filter: grayscale(1) brightness(...) contrast(...)` over the full-hero animated WebGL canvas (`src/app/portfolio.css`, `.aurora-background__visual` and `.dark .aurora-background__visual` rules). The browser must re-filter the canvas layer every frame, competing with scroll compositing — a prime cause of scroll jank in the hero viewport. The canvas also runs at `dpi: 1.5, fps: 60` (`src/components/ui/aurora-background.tsx`, `addScene` call), maximizing GPU load exactly where the scroll morph and navbar also animate.

## Target

1. Two self-hosted monochrome assets bake in the exact current filter math:
   - `public/images/hero-gradient-light.jpg` — grayscale, brightness 1.75, contrast 0.75 (matches current light CSS filter)
   - `public/images/hero-gradient-dark.jpg` — grayscale, brightness 0.6, contrast 1.1 (matches current dark CSS filter)
2. No CSS `filter` on `.aurora-background__visual` in either theme. Fallback background-image swaps per theme in CSS (light default, `.dark` override).
3. Scene image layer uses the theme-matching asset; theme tracked via MutationObserver on `<html>` class (theme toggles recreate the scene once — rare user action, acceptable).
4. Canvas tuned: `dpi: 1.25`, `fps: 45`.

## Repo conventions to follow

- Static files served from `public/` (existing examples: `/zakiy.png` referenced in `src/app/layout.tsx` metadata, `/images/work/pixel-abstract.jpg` in `src/components/work-thumbnail.tsx`). Reference assets by absolute path (`/images/hero-gradient-light.jpg`).
- Scene lifecycle pattern (cancelled flag + destroy cleanup) already in `aurora-background.tsx` — extend it, don't rewrite.
- Theme class lives on `<html>` (`.dark`), set by `src/components/theme-provider.tsx`; observe `class` attribute changes there.

## Steps

1. Download the source gradient and generate assets (PIL 12 is available):
   ```bash
   mkdir -p public/images
   curl -sL "https://assets.21st.dev/42nd/studio/863188238c0ed3cbf29c473c9fc36ea884b37c87f700bf944405b36af425557b/assets/gradient.jpg" -o /tmp/hero-gradient-src.jpg
   python3 - <<'PY'
   from PIL import Image, ImageEnhance, ImageOps
   src = Image.open("/tmp/hero-gradient-src.jpg").convert("RGB")
   gray = ImageOps.grayscale(src).convert("RGB")
   light = ImageEnhance.Contrast(ImageEnhance.Brightness(gray).enhance(1.75)).enhance(0.75)
   dark = ImageEnhance.Contrast(ImageEnhance.Brightness(gray).enhance(0.6)).enhance(1.1)
   light.save("public/images/hero-gradient-light.jpg", quality=84)
   dark.save("public/images/hero-gradient-dark.jpg", quality=84)
   print("ok")
   PY
   ```
   Verify both files exist and are JPEGs (`file public/images/hero-gradient-*.jpg`).
2. In `src/app/portfolio.css`:
   - `.aurora-background__visual`: delete the `filter: grayscale(1) brightness(1.75) contrast(0.75);` declaration; change its `background` to `#d9d9d9 url("/images/hero-gradient-light.jpg") center / cover no-repeat;`
   - Delete the entire `.dark .aurora-background__visual { filter: ... }` rule and replace with:
     ```css
     .dark .aurora-background__visual {
       background-image: url("/images/hero-gradient-dark.jpg");
     }
     ```
3. In `src/components/ui/aurora-background.tsx`:
   - Replace `GRADIENT_IMAGE_URL` constant with:
     ```ts
     const GRADIENT_IMAGE_URLS = {
       dark: "/images/hero-gradient-dark.jpg",
       light: "/images/hero-gradient-light.jpg",
     }
     ```
   - Add theme state after the `gradient` ref:
     ```ts
     const [dark, setDark] = useState(
       () => typeof document !== "undefined" && document.documentElement.classList.contains("dark")
     )
     ```
     (add `useState` to the React import if not present — check current imports first.)
   - Add a theme-observer effect before the scene effect:
     ```ts
     useEffect(() => {
       const updateTheme = () => setDark(document.documentElement.classList.contains("dark"))
       updateTheme()
       const observer = new MutationObserver(updateTheme)
       observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
       return () => observer.disconnect()
     }, [])
     ```
   - In the scene effect: `imageLayer.src = dark ? GRADIENT_IMAGE_URLS.dark : GRADIENT_IMAGE_URLS.light`
   - Change the scene effect dependency array from `[]` to `[dark]`.
   - In the `addScene` call change `dpi: 1.5` → `dpi: 1.25` and `fps: 60` → `fps: 45`. Change nothing else in that call.

## Boundaries

- Do NOT modify `src/components/ui/aurora-scene.json` (scene layer/effect config stays byte-identical).
- Do NOT keep any CSS `filter` on `.aurora-background__visual` or its canvas. Do NOT touch the hero clip-path morph, hero text colors, or `.home-hero-aurora` background color (`#0876ed` base may stay; it sits behind the visual image).
- Do NOT add `will-change` or extra wrappers. Do NOT change the Unicorn script URL, scene ID, or cleanup logic beyond the dependency array.
- If `sceneData.layers.find(...layerType === "image")` shape differs from the plan's assumption, STOP and report drift.

## Verification

- **Mechanical**: `./node_modules/.bin/tsc --noEmit` (exit 0), `./node_modules/.bin/biome check src/components/ui/aurora-background.tsx` (no errors; pre-existing warnings only), `pnpm build` (success). `rm -f tsconfig.tsbuildinfo` afterwards.
- **Feel check** (`pnpm dev`, homepage): light mode hero is pearl-silver monochrome (compare against previous screenshots — same framing/brightness family, no blue); toggle theme to dark **without reload** — gradient crossfades/recreates as charcoal-silver within ~1s, text stays white and readable; scroll the first 320px — morph still smooth, no new console errors (especially no UnicornStudio errors on theme toggle); block the network (DevTools offline) and reload — static fallback image still shows monochrome gradient, no blue.
- **Done when**: computed style of `.aurora-background__visual` shows `filter: none` in both themes, both assets load from `/images/`, theme toggle swaps the gradient without reload, and scroll through the hero feels no heavier than below it.
