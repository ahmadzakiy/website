// /design-system shows real values. These tests fail when the page and the CSS drift apart.
import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { test } from "node:test"
import { colorTokens, sections, typeScale } from "../src/data/design-system.ts"
import { declarations, parseCss, read, rulesIn } from "./helpers.ts"

const page = read("src/app/design-system/page.tsx")
const rules = rulesIn(parseCss("src/app/portfolio.css"))
const styleOf = (selector: string) => {
  const rule = rules.find((candidate) => candidate.selector === selector)
  if (!rule) {
    throw new Error(`${selector} is not in portfolio.css`)
  }
  return new Map(declarations(rule).map(({ prop, value }) => [prop, value]))
}
const toCssName = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

test("the design system page lists every color token", () => {
  const colors = [...styleOf(".portfolio")]
    .filter(([prop, value]) => prop.startsWith("--") && value.startsWith("#"))
    .map(([prop]) => prop)
  assert.deepEqual(colorTokens.map(({ name }) => name).sort(), colors.sort())
})

test("the type samples match the styles of the real pages", () => {
  for (const { name, selector, size, style } of typeScale) {
    const css = styleOf(selector)
    for (const [prop, value] of Object.entries(style)) {
      assert.equal(value, css.get(toCssName(prop)), `${name}: ${prop}`)
    }
    assert.equal(style.fontSize, `var(${size})`)
    // A second rule, such as one for phones, would change the page but not the sample.
    const overrides = rules
      .filter((rule) => rule.selectors.includes(selector))
      .slice(1)
      .flatMap(declarations)
      .filter(({ prop }) => Object.keys(style).map(toCssName).includes(prop))
    assert.deepEqual(overrides, [], `${name}: change the token instead`)
  }
})

test("the design system page has every section, and its source links exist", () => {
  for (const { id } of sections) {
    assert.ok(page.includes(`id="${id}"`), `${id} is missing`)
  }
  const sources = [...page.matchAll(/(?:source=|CSS_FILE = )"([^"]+)"/g)].map(([, path]) => path)
  assert.ok(sources.length > 0)
  assert.deepEqual(
    sources.filter((path) => !existsSync(path)),
    [],
  )
})
