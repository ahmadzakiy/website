import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { test } from "node:test"
import { isPinnedRelease, listSkills, parseSkill } from "../src/lib/skills.ts"

const EMPTY = /has no skills to list/
const INCOMPLETE = /needs a name and a description/

const skill = (frontmatter: string) => `---\n${frontmatter}\n---\n\n# Body\n\nversion: ignored\n`

test("a skill shows its purpose, not its hints for the agent", () => {
  const parsed = parseSkill(
    skill(
      'name: pixel\ndescription: Build UI from Figma. Use when implementing components.\nmetadata:\n  version: "2026.5.13"',
    ),
    "pixel",
  )
  assert.deepEqual(parsed, {
    name: "pixel",
    description: "Build UI from Figma.",
    version: "2026.5.13",
  })
})

test("multi-line descriptions become one line", () => {
  const parsed = parseSkill(
    skill("name: audit\ndescription: |\n  Audit the docs\n  in a repo.\nlicense: MIT"),
    "audit",
  )
  assert.equal(parsed.description, "Audit the docs in a repo.")
  assert.equal(parsed.version, undefined)
})

test("a skill without a name or description stops the build", () => {
  assert.throws(() => parseSkill(skill("name: broken"), "broken"), INCOMPLETE)
  assert.throws(() => parseSkill("# No frontmatter", "empty"), INCOMPLETE)
})

test("dated snapshots are not listed", () => {
  assert.equal(isPinnedRelease("pixel-2026-2-18"), true)
  assert.equal(isPinnedRelease("pixel"), false)
})

test("every skill in the installed package can be listed", () => {
  const root = join(import.meta.dirname, "../node_modules/zakiy-skills/skills")
  const files = Object.fromEntries(
    readdirSync(root).map((folder) => {
      const path = join(root, folder, "SKILL.md")
      return [path, readFileSync(path, "utf8")]
    }),
  )
  const names = listSkills(files).map(({ name }) => name)
  assert.equal(new Set(names).size, names.length)
})

test("an empty skills repo stops the build", () => {
  assert.throws(() => listSkills({}), EMPTY)
})
