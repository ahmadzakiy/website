import { ArrowUpRight } from "lucide-react"
import type { Metadata } from "next"
import { notesData } from "@/data/notes"

export const metadata: Metadata = {
  title: "Notes",
  description:
    "Articles, websites, and tools Ahmad Zakiy keeps coming back to, on design systems, UI engineering, React, CSS, and AI agents.",
  alternates: { canonical: "/notes", types: { "text/markdown": "/notes.md" } },
}

const categories = [
  { key: "articles", title: "Articles", description: "Ideas worth another read." },
  { key: "websites", title: "Websites", description: "The internet, at its best." },
  { key: "tools", title: "Tools", description: "A few helpful things." },
] as const

export default function NotesPage() {
  return (
    <main className="interior-page page-width" id="main-content">
      <header className="page-intro">
        <p className="eyebrow">Collected along the way</p>
        <h1>
          A curious mind.
          <br />
          <span>An open notebook.</span>
        </h1>
        <p>
          Articles, websites, and tools I keep coming back to.
          <br className="desktop-break" /> Maybe you’ll find something good here, too.
        </p>
      </header>
      <div className="notes-collection">
        {categories.map(({ key, title, description }) => (
          <section aria-labelledby={`${key}-title`} className="notes-category" id={key} key={key}>
            <div className="notes-category-heading">
              <div>
                <h2 id={`${key}-title`}>{title}</h2>
                <p>{description}</p>
              </div>
              <span className="category-count">{notesData[key].length}</span>
            </div>
            <ol className="note-list">
              {notesData[key].map((item) => (
                <li key={item.href}>
                  <a href={item.href} rel="noopener noreferrer" target="_blank">
                    <span>{item.title}</span>
                    <ArrowUpRight aria-hidden="true" size={18} />
                    <span className="sr-only">Opens in a new tab</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </main>
  )
}
