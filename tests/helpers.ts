import { readdirSync, readFileSync } from "node:fs"
import { extname, join } from "node:path"
import postcss, { type Container, type Rule } from "postcss"

export const read = (path: string) => readFileSync(path, "utf8")

export function sourceFiles(dir: string, extensions: string[]) {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name) => extensions.includes(extname(name)))
    .map((name) => join(dir, name))
}

export const parseCss = (path: string) => postcss.parse(read(path), { from: path })

export function rulesIn(container: Container) {
  const rules: Rule[] = []
  container.walkRules((rule) => {
    rules.push(rule)
  })
  return rules
}

export function declarations(rule: Rule) {
  const found: { prop: string; value: string }[] = []
  rule.walkDecls(({ prop, value }) => {
    found.push({ prop, value })
  })
  return found
}

export const where = (rule: Rule) =>
  `${rule.source?.input.from ?? "css"}:${rule.source?.start?.line ?? 0} ${rule.selector}`
