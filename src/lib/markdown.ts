import type { NotesData } from "@/data/notes"
import { sourceUrl } from "../data/design-system.ts"
import {
  background,
  cvPath,
  education,
  email,
  roles,
  siteUrl,
  socialLinks,
  summary,
  toolkit,
} from "../data/profile.ts"
import { projects } from "../data/projects.ts"
import { type listSkills, skillsRepo, skillsRepoUrl } from "./skills.ts"

// The site as Markdown, for AI agents. It reads the same data as the pages.
// The imports above are relative because `node --test` cannot resolve "@/".

type Skills = ReturnType<typeof listSkills>

const DOC_TITLE = /^# .*\n+/
const REPO_LINK = /\]\(\.\.\/([^)]+)\)/g
const LINK_TEXT_SPECIALS = /[[\]\\]/g

const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join("\n")
const link = (label: string, href: string) =>
  `[${label.replace(LINK_TEXT_SPECIALS, "\\$&")}](${href})`
const blocks = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join("\n\n")

// Pasted into a chat, "I" would read as the person who is asking.
const VOICE = "This text is about Ahmad Zakiy. “I” and “my” mean Ahmad Zakiy, not the reader."

const experience = blocks(
  "## Experience",
  ...roles.map(({ company, title, start, end, summary: about, highlights, docs }) =>
    blocks(
      `### ${company}: ${title}, ${start}–${end}`,
      about,
      ...highlights.map((group) => blocks(group.title && `**${group.title}**`, list(group.items))),
      docs && `Docs: ${docs.map(({ label, href }) => link(label, href)).join(", ")}`,
    ),
  ),
)

const work = blocks(
  experience,
  "## Projects",
  list(
    projects.map(
      ({ title, category, description, href }) =>
        `${link(title, href)} (${category}): ${description}`,
    ),
  ),
  "## Tools",
  list(toolkit.map(({ area, skills }) => `**${area}:** ${skills}`)),
  "## Education",
  `${education.degree}, ${education.school}, ${education.year}`,
  link("The same work history as a PDF", `${siteUrl}${cvPath}`),
)

const skillsSection = (skills: Skills) =>
  blocks(
    "## Agent skills",
    `Reusable instructions for coding agents, from ${link(skillsRepo, skillsRepoUrl)}.`,
    ...skills.map(({ name, description, href }) =>
      blocks(
        `### ${name}`,
        description,
        list([`Install: \`npx skills add ${skillsRepo} --skill ${name}\``, link("Source", href)]),
      ),
    ),
  )

const notesSection = (notes: NotesData) =>
  blocks(
    "## Notes",
    "Articles, websites, and tools by other people that I keep coming back to.",
    ...(["articles", "websites", "tools"] as const).map((key) =>
      blocks(
        `### ${key[0].toUpperCase()}${key.slice(1)}`,
        list(notes[key].map(({ title, href }) => link(title, href))),
      ),
    ),
  )

const contact = blocks(
  "## Contact",
  list([
    `Email: ${email}`,
    ...socialLinks.map(({ label, href }) => `${label}: ${href}`),
    "Location: Jakarta, Indonesia",
  ]),
)

const intro = blocks("# Ahmad Zakiy", `> ${summary}`, background, VOICE)
const page = (title: string, body: string) => `${blocks(`# ${title} — Ahmad Zakiy`, VOICE, body)}\n`

export const indexMarkdown = () =>
  `${blocks(
    intro,
    "## Pages",
    list([
      `${link("Everything in one file", `${siteUrl}/llms-full.txt`)}: work, skills, notes, and contact`,
      `${link("Works", `${siteUrl}/work.md`)}: roles, projects, tools, and education`,
      `${link("Skills", `${siteUrl}/skills.md`)}: agent skills that you can install`,
      `${link("Notes", `${siteUrl}/notes.md`)}: articles, websites, and tools worth keeping`,
      `${link("Design system", `${siteUrl}/design.md`)}: how this site looks, reads, and behaves`,
      `${link("Contact", `${siteUrl}/contact.md`)}: email and profiles`,
    ]),
    contact,
  )}\n`

export const fullMarkdown = (skills: Skills, notes: NotesData) =>
  `${blocks(intro, `Source: ${siteUrl}`, work, skillsSection(skills), notesSection(notes), contact)}\n`

export const workMarkdown = () => page("Works", work)
export const skillsMarkdown = (skills: Skills) => page("Skills", skillsSection(skills))
export const notesMarkdown = (notes: NotesData) => page("Notes", notesSection(notes))
// Takes the text of docs/DESIGN.md. Its links to other files only work inside the repo.
export const designMarkdown = (doc: string) =>
  page(
    "Design system",
    doc
      .trim()
      .replace(DOC_TITLE, "")
      .replace(REPO_LINK, (_, path) => `](${sourceUrl(path)})`),
  )
export const contactMarkdown = () => page("Contact", contact)
