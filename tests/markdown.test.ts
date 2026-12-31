import assert from "node:assert/strict"
import { test } from "node:test"
import type { NotesData } from "../src/data/notes.ts"
import { background, education, roles, siteUrl, summary, toolkit } from "../src/data/profile.ts"
import { projects } from "../src/data/projects.ts"
import {
  contactMarkdown,
  designMarkdown,
  fullMarkdown,
  indexMarkdown,
  notesMarkdown,
  skillsMarkdown,
  workMarkdown,
} from "../src/lib/markdown.ts"
import { read } from "./helpers.ts"

const LINK = /\]\(([^)]*)\)/g
const PHONE_NUMBER = /\+62[\s\d-]{8,}/
const EMPTY_VALUE = /undefined|null|\[object/

const skills = [
  { name: "audit", description: "Audit the docs.", version: undefined, href: "https://x.test/a" },
]
const notes: NotesData = {
  articles: [{ title: "Arrays [and lists]", href: "https://x.test/b" }],
  websites: [{ title: "A site", href: "https://x.test/c" }],
  tools: [],
}
const full = fullMarkdown(skills, notes)
const all = {
  index: indexMarkdown(),
  full,
  work: workMarkdown(),
  skills: skillsMarkdown(skills),
  notes: notesMarkdown(notes),
  design: designMarkdown(read("docs/DESIGN.md")),
  contact: contactMarkdown(),
}

test("the full file has every fact from the pages", () => {
  const facts = [
    summary,
    background,
    ...roles.flatMap(({ company, title, summary: about, highlights, docs = [] }) => [
      company,
      title,
      about,
      ...highlights.flatMap(({ items }) => items),
      ...docs.map(({ href }) => href),
    ]),
    ...projects.flatMap(({ title, description, href }) => [title, description, href]),
    ...toolkit.map(({ skills: names }) => names),
    education.school,
    "npx skills add ahmadzakiy/skills --skill audit",
    "https://x.test/c",
  ]
  assert.deepEqual(
    facts.filter((fact) => !full.includes(fact)),
    [],
  )
})

test("every Markdown page says whose words it holds", () => {
  for (const [name, text] of Object.entries(all)) {
    assert.ok(text.startsWith("# "), `${name} has no title`)
    assert.ok(text.includes("mean Ahmad Zakiy, not the reader"), `${name} does not name the author`)
    assert.doesNotMatch(text, EMPTY_VALUE, name)
    assert.doesNotMatch(text, PHONE_NUMBER, name)
  }
})

test("links are absolute, and brackets in a title do not break them", () => {
  assert.ok(all.notes.includes("[Arrays \\[and lists\\]](https://x.test/b)"))
  for (const [, href] of Object.values(all).join("\n").matchAll(LINK)) {
    assert.ok(href.startsWith("https://"), href)
  }
})

test("each page listed in llms.txt has a rewrite and a file", () => {
  const config = read("next.config.ts")
  const agentFiles = read("src/lib/agent-files.ts")
  const files = [...all.index.matchAll(LINK)]
    .map(([, href]) => href)
    .filter((href) => href.startsWith(siteUrl))
  assert.equal(files.length, 6)
  for (const file of files.map((href) => href.slice(siteUrl.length + 1))) {
    const page = file === "llms-full.txt" ? "full" : file.replace(".md", "")
    assert.ok(agentFiles.includes(`"${file}"`), `${file} is not in agentFiles`)
    assert.ok(config.includes(file.endsWith(".md") ? page : `/${file}`), `${file} has no rewrite`)
  }
})
