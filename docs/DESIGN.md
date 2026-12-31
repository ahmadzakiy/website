# Design

The owner's preferences that need judgment. The rules that a machine can check live in `tests/design-rules.test.ts` and `tests/appearance.test.ts`, with their reasons. The original quotes behind each decision are in the git history of the root `DESIGN.md`.

Tokens are the CSS variables at the top of `src/app/portfolio.css`. `/design-system` shows the tokens, components, patterns and visuals live, and visitors can see it. Reuse them before you add new ones. When you add or change one, show the real component there, not a copy. `tests/design-system.test.ts` keeps the values in step.

## Principles

- **Still by default.** Headings and artwork do not move. Motion is brief feedback on an action. Add decorative loops or text scrambling only when the owner asks. When asked, headings and section text may fade and rise a little on scroll.
  Why: "I like quiet". Keep attention on the content.
- **Monochrome first.** Mono is pearl-silver in light mode and charcoal-silver in dark mode. Never copy saturated brand gradients from a reference.
  Why: the saturated blue of the Instantly page read as copied branding.
- **Emphasis is a pill, weight or opacity, never an underline.** This covers active navigation, card titles and hovers.
  Why: underlines look heavy on pill navigation and cards.
- **Work thumbnails are abstract square artwork** beside the title and category, without UI mockups or text. Project covers keep their own colors in every theme.
  Why: the list stays easy to scan, and the art supplies the mood.
- **Draw original artwork.** Dune, Interstellar and Project Hail Mary are nods. Do not use their characters, posters or lettering.

## Appearance menu

Four choices mix freely: mode, color, texture and scene. Mode and color cover the whole site. Texture and scene draw only the Home hero.

- A first visit gets the Mono Galaxy with Grain, in the mode of the system. The default comes first in every row, and one button at the end resets all four.
- A scene brings its own color: Galaxy is Mono, Dune is Spice, Ocean is Sea. The visitor can change the color after that.
- The menu pictures show the real hero, each drawn the way a click would make it.
- When Home scrolls, the navbar gets the same plain background as on other pages.
- A clicked scene or texture fades in. Keyboard choices, colors and modes change at once.

## Scenes

Each scene has one object, drawn in the shader and never as a picture. It answers the pointer slowly, in its own way. Text sits on open sky, clear of the object on every screen.

| Scene | What it shows | At rest | Under the pointer |
| --- | --- | --- | --- |
| Galaxy | A wide galaxy that passes right below the headline, fainter behind the buttons, and a faceted stone alien on a small asteroid at the top right. It has five legs, no face, and waves | The galaxy turns slowly and the alien floats, about once in six seconds. Stars stay still | The galaxy turns faster |
| Dune | Dunes and one sandworm, low on the left. Its round mouth with thin teeth is the largest part, and the body goes under a heap of sand | A light wind carries streaks of sand to the right. Dunes, sun and worm never move | A gust blows the way the pointer moves and dies down in about three seconds |
| Ocean | An empty room with still water for a floor, and one small robot far to the right | Slow rings run out from the robot, which stays still | Rings on the water, and the reflection shakes |

On a phone the worm's mouth takes about a third of the width. Cartoon creatures and stones with eyes were tried on the dunes and removed. The worm stays because its mouth reads at small sizes.

## Textures

- **Grain** is the default.
- **Film** is the cinematic one: smooth edges, spreading light, far mist, deep contrast and very fine grain, through a lens with depth of field. The subject is sharp, and whatever is closer or further away goes soft. Mono stays neutral silver in it.
- **Dither** draws dots. The robot has flat tones that need none.
- **ASCII** looks like a terminal: only characters on an empty page, with `| / - \` along edges. Never put a picture behind them, because that looked too detailed.

## Slow devices

Without a graphics chip, the hero is a still picture of the default scene. A scene in Grain or Film that keeps running late is drawn with fewer pixels. A scene that still runs below 20 frames a second stops moving.

## Text

Short, plain and in the first person. The writing rules are in [CONTENT.md](../CONTENT.md). Links that open a new tab say so to screen readers.

## Accessibility

Hold what the site already does:

- Text contrast is at least 4.5:1 in every color and mode. A test checks this.
- Everything works by keyboard, with a visible focus ring and a skip link.
- Under reduced motion the hero stands still and scroll effects are off.
- Styles exist for more contrast, less transparency and forced colors. Check them when you change the navbar or the hero.
