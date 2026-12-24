# Portfolio design rules

The owner's preferences that need judgment. The ones a machine can check live in `tests/design-rules.test.ts`, with their reasons.

- **Headings and artwork are static by default. Motion is for brief interaction feedback. Add decorative loops or text scrambling only when the owner asks. When asked, headings and section text may use a subtle scroll-scrubbed fade and rise.**
  Why: keep attention on the content.
  <!-- 2026-11-18: "i like quiet"; approved with "lanjut". Amended 2026-12-15 when the owner asked to animate text/sections on scroll. -->
- **Hero and ambient gradients are pearl-silver in light mode and charcoal-silver in dark mode. Never copy saturated brand gradients from references.** The test covers CSS colors, not image files or the WebGL scene.
  Why: the owner prefers monochrome; the saturated Instantly blue read as copied branding.
  <!-- 2026-12-15: "i like monochrome theme" / "change the gradient color when in dark mode" -->
- **Emphasize active navigation and card titles with a background pill, font weight or opacity.**
  Why: underlines look heavy on pill navigation and card titles.
  <!-- 2026-12-15: "i dont like active menu or link with border bottom" / "dont have hover link with underscore or border bottom" -->
- **Work thumbnails are abstract artwork beside the title and category, with no UI mockups or embedded text.**
  Why: projects stay easy to scan while the imagery supplies atmosphere.
  <!-- 2026-11-18: "Abstract and Aethtic"; "revamp this section Card to be like GPT blog"; approved with "lanjut". -->
