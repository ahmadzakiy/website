# Portfolio design rules

These rules apply to this repository. They record the owner's design preferences.

## Motion

- **Keep portfolio headings and artwork static by default. Reserve motion for brief interaction feedback; add decorative loops or text scrambling only when explicitly requested. Exception: when explicitly requested, headings and section text may use a subtle scroll-scrubbed fade/rise (opacity/translateY tied to scroll position).**
  Why: keep attention on the content.
  <!-- 2026-11-18: "i like quiet"; rule and inferred reason proposed, then approved with "lanjut". Amended 2026-12-15 when the owner explicitly asked to animate text/sections on scroll. -->
- **Scrolling is native. Never add Lenis or any smooth-scroll hijack; anchor glides use CSS `scroll-behavior: smooth` under `prefers-reduced-motion: no-preference`.**
  Why: smoothing layers add perceived input lag on top of scroll.
  <!-- 2026-12-16: "feel lag when scrolling, might be remove lenis smooth scroll" -->
- **Decorative hero backgrounds get no visible play/pause toggle.**
  Why: *inferred, confirmed with "write all" 2026-12-16:* the control was visual clutter on the hero.
  <!-- 2026-12-15: "remove this button" -->

## Color

- **Hero and ambient gradients are monochrome — pearl-silver in light mode, charcoal-silver in dark mode — never saturated brand-color gradients copied from references.**
  Why: the owner prefers monochrome themes; the saturated Instantly blue read as copied branding.
  <!-- 2026-12-15: "i like monochrome theme" / "change the gradient color when in dark mode" -->

## Interaction

- **Navigation active states and card-title hovers never use underline or border-bottom; emphasize with background pill, font-weight, or opacity instead.**
  Why: *inferred, confirmed with "write all" 2026-12-16:* underlines look heavy/cluttered on pill navigation and card titles.
  <!-- 2026-12-15: "i dont like active menu or link with border bottom" / "dont have hover link with underscore or border bottom" -->

## Work listings

- **Work listings use square abstract thumbnails beside the title and category, without UI mockups or text embedded in the artwork.**
  Why: make projects easy to scan while imagery supplies atmosphere.
  <!-- 2026-11-18: "Abstract and Aethtic"; "revamp this section Card to be like GPT blog"; rule and inferred reason proposed, then approved with "lanjut". -->
