// Executable half of docs/DESIGN.md. Each test name is the rule; the comment is the
// owner's reason. Change a rule here only when the owner asks for it.
import assert from "node:assert/strict"
import { test } from "node:test"
import type { AtRule } from "postcss"
import { RAMPS } from "../src/components/ui/hero-scene.ts"
import { declarations, parseCss, read, rulesIn, sourceFiles, where } from "./helpers.ts"

const SITE_CSS = ["src/app/globals.css", "src/app/portfolio.css"]
const HERO = "src/components/ui/aurora-background.tsx"
const LENIS_IMPORT = /["']lenis(?:\/[^"']*)?["']/
const SCRAMBLE_IMPORT = /from\s+["'][^"']*scramble-[^"']*["']/
const HERO_SELECTOR = /hero|aurora/
const EMPHASIS_SELECTOR =
  /\.site-navigation a[^,]*(?:\[aria-current|:hover)|\.work-card[^,]*:hover[^,]*/
const UNDERLINE_PROP =
  /^(?:text-decoration(?:-line)?|border-bottom(?:-.+)?|border-block-end(?:-.+)?)$/
const LATE_MOVING_PROP =
  /^(?:clip-path|(?:-webkit-)?mask.*|inset.*|top|right|bottom|left|width|height|margin.*|padding.*)$/
const CSS_COLOR = /#[\da-f]{3,8}\b|rgba?\([^)]*\)/gi
const BUTTON_TAG = /<button/i
const HEX_PAIR = /../g
const NUMBER = /[\d.]+/g
const MAX_CHROMA = 8
const COLOR_THEME = /\[data-color="\w+"\] \.portfolio$/
// WCAG AA for body text.
const MIN_CONTRAST = 4.5

const portfolio = parseCss("src/app/portfolio.css")

function chroma(color: string) {
  const hex = color.startsWith("#") ? color.slice(1) : null
  const wide = hex && hex.length < 6 ? [...hex].map((digit) => digit + digit).join("") : hex
  const channels = wide
    ? (wide.match(HEX_PAIR) ?? []).slice(0, 3).map((pair) => Number.parseInt(pair, 16))
    : (color.match(NUMBER) ?? []).slice(0, 3).map(Number)
  return Math.max(...channels) - Math.min(...channels)
}

function luminance(hex: string) {
  const [r, g, b] = (hex.slice(1).match(HEX_PAIR) ?? []).map((pair) => {
    const channel = Number.parseInt(pair, 16) / 255
    return channel <= 0.040_45 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(one: string, other: string) {
  const [dark, light] = [luminance(one), luminance(other)].sort((a, b) => a - b)
  return (light + 0.05) / (dark + 0.05)
}

const inReducedMotion = (rule: { parent?: unknown }) => {
  const parent = rule.parent as AtRule | undefined
  return parent?.type === "atrule" && parent.params.includes("prefers-reduced-motion: reduce")
}

// Smoothing layers add input lag. 2026-12-16: "feel lag when scrolling, might be remove lenis smooth scroll"
// Biome also blocks lenis imports, but it does not lint src/sections.
test("scrolling is native: no Lenis anywhere", () => {
  const pkg = JSON.parse(read("package.json"))
  assert.ok(!("lenis" in { ...pkg.dependencies, ...pkg.devDependencies }), "lenis is a dependency")
  const importers = sourceFiles("src", [".ts", ".tsx", ".js", ".jsx"]).filter((path) =>
    LENIS_IMPORT.test(read(path)),
  )
  assert.deepEqual(importers, [])
})

test("smooth anchor glides only apply when motion is allowed", () => {
  for (const path of SITE_CSS) {
    parseCss(path).walkDecls("scroll-behavior", (declaration) => {
      const media = declaration.parent?.parent as AtRule | undefined
      assert.ok(
        declaration.value !== "smooth" ||
          media?.params?.includes("prefers-reduced-motion: no-preference"),
        `${path}:${declaration.source?.start?.line} needs prefers-reduced-motion: no-preference`,
      )
    })
  }
})

// The footer is pinned under the page. 2026-12-24: "like this fixed bottom"
// overflow: hidden on both html and body makes body a scroll container, and
// every sticky element silently stops sticking.
test("html and body never become scroll containers", () => {
  const roots = SITE_CSS.flatMap((path) => rulesIn(parseCss(path))).filter((rule) =>
    rule.selectors.some((selector) => selector === "html" || selector === "body"),
  )
  const offenders = roots.filter((rule) =>
    declarations(rule).some(
      ({ prop, value }) => prop.startsWith("overflow") && !["clip", "visible"].includes(value),
    ),
  )
  assert.ok(roots.length > 0, "no html or body rules found")
  assert.deepEqual(offenders.map(where), [])
})

// Safari on iPhone paints the area behind its toolbar in the color of whatever is pinned
// to the bottom, so a pinned footer put a black bar under every page.
test("the footer is pinned on wide screens only", () => {
  const pinned = rulesIn(portfolio).filter(
    (rule) =>
      rule.selectors.some((selector) => selector.endsWith(".site-footer")) &&
      declarations(rule).some(
        ({ prop, value }) => prop === "position" && ["sticky", "fixed"].includes(value),
      ),
  )
  assert.ok(pinned.length > 0, "no pinned footer rule found")
  const onPhones = pinned.filter((rule) => {
    const media = rule.parent as AtRule | undefined
    return !media?.params?.includes("min-width: 641px")
  })
  assert.deepEqual(onPhones.map(where), [])
})

// 2026-11-18: "i like quiet" — keep attention on the content.
test("no looping decorative animation in site CSS", () => {
  const loops = SITE_CSS.flatMap((path) => rulesIn(parseCss(path))).filter((rule) =>
    declarations(rule).some(
      ({ prop, value }) => prop.startsWith("animation") && value.includes("infinite"),
    ),
  )
  assert.deepEqual(loops.map(where), [])
})

test("text scrambling stays opt-in", () => {
  const requested = ["src/components/jakarta-clock.tsx"]
  const importers = sourceFiles("src", [".tsx"]).filter((path) => SCRAMBLE_IMPORT.test(read(path)))
  assert.deepEqual(importers, requested)
})

// The control was visual clutter. 2026-12-15: "remove this button"
test("the decorative hero background has no play/pause control", () => {
  assert.doesNotMatch(read(HERO), BUTTON_TAG)
})

// 2026-12-15: "i like monochrome theme"
test("hero and aurora rules use color tokens or greys, never a fixed hue", () => {
  const rules = rulesIn(portfolio).filter((rule) => HERO_SELECTOR.test(rule.selector))
  assert.ok(rules.length > 0, "no hero rules found; update HERO_SELECTOR")
  const saturated = rules.flatMap((rule) =>
    declarations(rule)
      .flatMap(({ value }) => value.match(CSS_COLOR) ?? [])
      .filter((color) => chroma(color) > MAX_CHROMA)
      .map((color) => `${where(rule)} → ${color}`),
  )
  assert.deepEqual(saturated, [])
})

test("text stays readable in every color a visitor can pick", () => {
  const colors = rulesIn(portfolio).filter((rule) => COLOR_THEME.test(rule.selector))
  assert.equal(colors.length, 4, "expected Spice and Sea, each in light and dark")
  const faint = colors.flatMap((rule) => {
    const tokens = new Map(declarations(rule).map(({ prop, value }) => [prop, value]))
    return ["--ink", "--muted", "--blue"].flatMap((text) =>
      ["--page", "--surface", "--card"]
        .map((surface) => ({
          pair: `${where(rule)} → ${text} on ${surface}`,
          ratio: contrast(tokens.get(text) ?? "", tokens.get(surface) ?? ""),
        }))
        .filter(({ ratio }) => !(ratio >= MIN_CONTRAST))
        .map(({ pair, ratio }) => `${pair}: ${ratio.toFixed(2)}`),
    )
  })
  assert.deepEqual(faint, [])
})

test("the hero sky is the page color, so the hero never shows up as a box", () => {
  const page = (selector: string) =>
    rulesIn(portfolio)
      .filter((rule) => rule.selector === selector)
      .flatMap(declarations)
      .find(({ prop }) => prop === "--page")?.value
  for (const [color, { light, dark }] of Object.entries(RAMPS)) {
    const theme = color === "mono" ? "" : `[data-color="${color}"]`
    const darkSelector = theme ? `:where(.dark)${theme}` : ".dark"
    assert.equal(light[0], page(`${theme} .portfolio`.trim()), `${color} light`)
    assert.equal(dark[0], page(`${darkSelector} .portfolio`), `${color} dark`)
  }
})

// 2026-12-15: "i dont like active menu or link with border bottom"
test("active navigation and card hovers never underline", () => {
  const rules = rulesIn(portfolio).filter((rule) => EMPHASIS_SELECTOR.test(rule.selector))
  assert.ok(
    rules.some((rule) => rule.selector.includes("[aria-current")),
    "active navigation rule not found; update EMPHASIS_SELECTOR",
  )
  const underlined = rules.filter((rule) =>
    declarations(rule).some(({ prop, value }) => UNDERLINE_PROP.test(prop) && value !== "none"),
  )
  assert.deepEqual(underlined.map(where), [])
})

test("every scroll-driven animation is switched off under reduced motion", () => {
  const all = rulesIn(portfolio)
  const animated = all.filter((rule) =>
    declarations(rule).some(({ prop }) => prop === "animation-timeline"),
  )
  assert.ok(animated.length > 0, "no scroll-driven animations found")
  const stopped = new Set(
    all
      .filter(inReducedMotion)
      .filter((rule) =>
        declarations(rule).some(({ prop, value }) => prop === "animation" && value === "none"),
      )
      .flatMap((rule) => rule.selectors),
  )
  const missing = animated.flatMap((rule) => rule.selectors).filter((name) => !stopped.has(name))
  assert.deepEqual(missing, [])
})

// Scrolling runs on the compositor. Edges moved by any other property update a
// frame or more late and visibly shake. 2026-12-24: "aurora background feel shaking"
test("scroll-driven animations only move things with transform", () => {
  const names = new Set(
    rulesIn(portfolio)
      .map(declarations)
      .filter((found) => found.some(({ prop }) => prop === "animation-timeline"))
      .flatMap((found) => found.filter(({ prop }) => prop === "animation"))
      .flatMap(({ value }) => value.split(",").map((animation) => animation.trim().split(" ")[0])),
  )
  const offenders: string[] = []
  portfolio.walkAtRules("keyframes", (keyframes) => {
    if (names.has(keyframes.params)) {
      keyframes.walkDecls(LATE_MOVING_PROP, ({ prop }) => {
        offenders.push(`${keyframes.params} → ${prop}`)
      })
    }
  })
  assert.ok(names.size > 0, "no scroll-driven animations found")
  assert.deepEqual(offenders, [])
})

// A CSS filter over the animated canvas re-renders every frame while scrolling.
test("the hero canvas has no CSS filter", () => {
  const filtered = rulesIn(portfolio)
    .filter((rule) => rule.selector.includes(".aurora-background__"))
    .filter((rule) =>
      declarations(rule).some(({ prop, value }) => prop === "filter" && value !== "none"),
    )
  assert.deepEqual(filtered.map(where), [])
})
