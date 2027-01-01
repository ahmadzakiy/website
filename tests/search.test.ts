import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { test } from "node:test"
import { profileJsonLd, siteUrl } from "../src/data/profile.ts"
import { read } from "./helpers.ts"

const HIDDEN = /^ {2}robots: \{ index: false \}/m

const sitemap = read("src/app/sitemap.ts")
const listed = [...sitemap.matchAll(/"(\/[\w-]*)"/g)].map(([, page]) => page)

test("every page in the navbar is in the sitemap", () => {
  const links = [...read("src/components/navbar.tsx").matchAll(/href: "([^"]+)"/g)]
  assert.ok(links.length > 0)
  for (const [, href] of links) {
    assert.ok(listed.includes(href), `${href} is missing from src/app/sitemap.ts`)
  }
})

test("the sitemap lists real pages that search engines may show", () => {
  assert.ok(listed.includes("/"))
  for (const page of listed) {
    const file = [`src/app${page}/page.tsx`, `src/app${page}/[[...page]]/page.tsx`].find(existsSync)
    assert.ok(file, `${page} has no page`)
    assert.doesNotMatch(read(file), HIDDEN, `${page} is hidden from search`)
    assert.ok(read(file).includes(`canonical: "${page}"`), `${page} does not name its own address`)
  }
})

test("the structured data points to files and profiles that exist", () => {
  const { image, sameAs, url } = profileJsonLd.mainEntity
  assert.equal(url, siteUrl)
  assert.ok(existsSync(`public${image.slice(siteUrl.length)}`))
  assert.ok(sameAs.length > 0 && sameAs.every((href) => href.startsWith("https://")))
})
