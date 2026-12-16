import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"

const SRC_DIR = "src"
const PORTFOLIO_CSS = "src/app/portfolio.css"
const LENIS_IMPORT = /from\s+["']lenis(?:\/[^"']*)?["']|import\s+["']lenis(?:\/[^"']*)?["']/
const NO_UNDERLINE_SELECTORS = [
  '.site-navigation a[aria-current="page"]',
  ".work-card-link:hover h3",
]

const violations = []

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) {
      walk(path)
    } else if (/\.(ts|tsx|js|jsx)$/.test(entry) && LENIS_IMPORT.test(readFileSync(path, "utf8"))) {
      violations.push(`${path}: lenis import found (native scrolling only, see DESIGN.md Motion)`)
    }
  }
}

walk(SRC_DIR)

const pkg = JSON.parse(readFileSync("package.json", "utf8"))
const deps = { ...pkg.dependencies, ...pkg.devDependencies }
if (Object.hasOwn(deps, "lenis")) {
  violations.push("package.json: lenis dependency present (native scrolling only, see DESIGN.md Motion)")
}

const css = readFileSync(PORTFOLIO_CSS, "utf8")
for (const selector of NO_UNDERLINE_SELECTORS) {
  let index = css.indexOf(selector)
  while (index !== -1) {
    const open = css.indexOf("{", index)
    const close = css.indexOf("}", open)
    if (open === -1 || close === -1) {
      break
    }
    if (css.slice(open, close).includes("text-decoration")) {
      violations.push(`${PORTFOLIO_CSS}: "${selector}" rule uses text-decoration (see DESIGN.md Interaction)`)
    }
    index = css.indexOf(selector, close)
  }
}

if (violations.length > 0) {
  for (const violation of violations) {
    console.error(`FAIL ${violation}`)
  }
  process.exit(1)
}

console.log("check-design-rules: ok")
