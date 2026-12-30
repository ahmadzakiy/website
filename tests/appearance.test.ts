import assert from "node:assert/strict"
import { test } from "node:test"
import { runInNewContext } from "node:vm"
import { appearanceScript, defaults, sceneColors } from "../src/lib/appearance.ts"
import { read } from "./helpers.ts"

const HIDES_PAGE = /visibility|hidden/

type Visitor = { theme?: string; color?: string; darkSystem?: boolean; blocked?: boolean }

function firstPaint({ theme, color, darkSystem = false, blocked = false }: Visitor) {
  const stored: Record<string, string | undefined> = {
    "website-theme": theme,
    "website-color": color,
  }
  const mode: string[] = []
  const dataset: { color?: string } = {}
  runInNewContext(appearanceScript, {
    document: {
      documentElement: { classList: { add: (name: string) => mode.push(name) }, dataset },
    },
    localStorage: {
      getItem(key: string) {
        if (blocked) {
          throw new Error("storage is blocked")
        }
        return stored[key] ?? null
      },
    },
    matchMedia: () => ({ matches: darkSystem }),
  })
  return `${mode.join()} ${dataset.color}`
}

test("the first paint has the visitor's mode and color", () => {
  assert.equal(firstPaint({}), "light mono")
  assert.equal(firstPaint({ darkSystem: true }), "dark mono")
  assert.equal(firstPaint({ theme: "system", darkSystem: true }), "dark mono")
  assert.equal(firstPaint({ theme: "light", darkSystem: true }), "light mono")
  assert.equal(firstPaint({ theme: "dark", color: "sea" }), "dark sea")
})

test("the first paint survives blocked storage and unknown values", () => {
  assert.equal(firstPaint({ blocked: true, darkSystem: true }), "dark mono")
  assert.equal(firstPaint({ theme: "neon", color: "pink" }), "light mono")
})

test("every scene brings its own color, and the first visit matches its scene", () => {
  assert.deepEqual(sceneColors, { dune: "spice", galaxy: "mono", ocean: "sea" })
  assert.equal(defaults.color, sceneColors[defaults.style])
})

// A hidden page stays empty until all JavaScript has loaded, which is seconds on a slow phone.
test("the page does not wait for JavaScript to show", () => {
  assert.doesNotMatch(read("src/components/theme-provider.tsx"), HIDES_PAGE)
})
