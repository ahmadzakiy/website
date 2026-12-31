import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { test } from "node:test"
import { notesData } from "../src/data/notes.ts"
import { cvPath, roles } from "../src/data/profile.ts"
import { projects } from "../src/data/projects.ts"
import { read, sourceFiles } from "./helpers.ts"

const LOCAL_ASSET = /["'(](\/[\w/-]+\.(?:png|jpe?g|svg|webp|avif))["')]/g
const PHONE_NUMBER = /\+62[\s\d-]{8,}/
const PUBLIC_ENV = /process\.env\.(NEXT_PUBLIC_\w+)/g
const JPEG_MARKER = 0xff
const JPEG_HEADER_LENGTH = 2
// SOF markers carry the frame size; C4, C8 and CC share the range but do not.
const FRAME_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
])

function jpegSize(path: string) {
  const data = readFileSync(path)
  let offset = JPEG_HEADER_LENGTH
  while (offset < data.length && data[offset] === JPEG_MARKER) {
    if (FRAME_MARKERS.has(data[offset + 1])) {
      return { height: data.readUInt16BE(offset + 5), width: data.readUInt16BE(offset + 7) }
    }
    offset += 2 + data.readUInt16BE(offset + 2)
  }
  throw new Error(`${path} is not a readable JPEG`)
}

test("projects have unique ids and visible copy", () => {
  assert.equal(new Set(projects.map(({ id }) => id)).size, projects.length)
  for (const { id, title, category, description } of projects) {
    assert.ok(title.trim() && category.trim() && description.trim(), `${id} has empty copy`)
  }
})

test("every note has a title and a valid link, and appears once", () => {
  for (const [category, items] of Object.entries(notesData)) {
    assert.ok(items.length > 0, `${category} is empty`)
  }
  const notes = Object.values(notesData).flat()
  for (const { href, title } of notes) {
    assert.ok(title.trim(), `${href} has no title`)
    assert.ok(URL.canParse(href), `${title}: ${href} is not a valid address`)
  }
  assert.equal(new Set(notes.map(({ href }) => href)).size, notes.length, "a link appears twice")
})

test("roles run newest first without gaps", () => {
  assert.equal(roles[0].end, "Present")
  for (const [index, role] of roles.slice(1).entries()) {
    assert.equal(role.end, roles[index].start, `${role.company} does not lead into the next role`)
  }
})

// The CV lists a phone number that is not cleared for publishing.
test("no phone number is published", () => {
  const files = [...sourceFiles("src", [".ts", ".tsx"]), "CONTENT.md"]
  assert.deepEqual(
    files.filter((path) => PHONE_NUMBER.test(read(path))),
    [],
  )
})

// The text in a PDF is compressed, but its links are not. The full CV links its phone
// number, so this fails when the full CV replaces the public one.
test("the public CV exists, and no public PDF links a phone number", () => {
  const pdfs = readdirSync("public", { recursive: true, encoding: "utf8" }).filter((path) =>
    path.endsWith(".pdf"),
  )
  assert.ok(pdfs.includes(cvPath.slice(1)), `public${cvPath} is missing`)
  assert.deepEqual(
    pdfs.filter((path) => readFileSync(join("public", path)).includes("tel:")),
    [],
  )
})

// Work listings use square artwork beside the title. See docs/DESIGN.md.
test("work thumbnails exist and are square", () => {
  for (const { id, thumbnail } of projects) {
    const { width, height } = jpegSize(join("public", thumbnail))
    assert.equal(width, height, `${id}: ${thumbnail} is ${width}×${height}`)
  }
})

test("local images referenced by the site exist in public/", () => {
  const files = sourceFiles("src", [".ts", ".tsx", ".css"]).filter(
    (path) => !path.startsWith("src/app/dev/"),
  )
  const missing = files.flatMap((path) =>
    [...read(path).matchAll(LOCAL_ASSET)]
      .map(([, asset]) => asset)
      .filter((asset) => !existsSync(join("public", asset)))
      .map((asset) => `${path} → ${asset}`),
  )
  assert.deepEqual(missing, [])
})

test("every public env var the code reads is in .env.local.template", () => {
  const template = read(".env.local.template")
  const used = sourceFiles("src", [".ts", ".tsx"]).flatMap((path) =>
    [...read(path).matchAll(PUBLIC_ENV)].map(([, name]) => name),
  )
  const undocumented = [...new Set(used)].filter((name) => !template.includes(`${name}=`))
  assert.deepEqual(undocumented, [])
})
