// Prose rots silently, so what is left of it has to point at real things.
import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { dirname, join } from "node:path"
import { test } from "node:test"
import { read } from "./helpers.ts"

const DOCS = [
  "AGENTS.md",
  "CONTENT.md",
  "README.md",
  "docs/PRODUCT.md",
  "docs/DESIGN.md",
  "docs/SECURITY.md",
  ".github/copilot-instructions.md",
]
const REPO_PATH = /`((?:src|tests|docs|public|\.agents|\.github|node_modules)\/[^`\s*]*)`/g
const LOCAL_LINK = /\]\((?!https?:|#|mailto:)([^)\s#]+)/g
const PNPM_SCRIPT = /`(?:rtk )?pnpm ([\w:-]+)`/g
const PNPM_BUILTINS = ["install", "exec", "add"]

for (const doc of DOCS) {
  test(`${doc} only references paths and scripts that exist`, () => {
    const text = read(doc)
    const { scripts } = JSON.parse(read("package.json"))
    const captures = (pattern: RegExp) => [...text.matchAll(pattern)].map(([, value]) => value)
    const missing = [
      ...captures(REPO_PATH).filter((path) => !existsSync(path)),
      ...captures(LOCAL_LINK).filter((path) => !existsSync(join(dirname(doc), path))),
      ...captures(PNPM_SCRIPT).filter((name) => !(name in scripts || PNPM_BUILTINS.includes(name))),
    ]
    assert.deepEqual(missing, [])
  })
}
