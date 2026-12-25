import { ArrowUpRight } from "lucide-react"
import type { Metadata } from "next"
import CopyCommand from "@/components/copy-command"
import { listSkills, skillsRepo, skillsRepoUrl } from "@/lib/skills"

// The files become part of the bundle, because the worker has no node_modules to read.
// .github/workflows/update-skills.yml deploys again when the skills repo changes.
const modules = import.meta.glob<{ default: string }>(
  "/node_modules/zakiy-skills/skills/*/SKILL.md",
  {
    eager: true,
    query: "?raw",
  },
)
// `import: "default"` would be shorter, but it returns undefined in production builds.
const files = Object.fromEntries(
  Object.entries(modules).map(([path, module]) => [path, module.default]),
)

export const metadata: Metadata = {
  title: "Skills — Ahmad Zakiy",
  description: "Agent skills by Ahmad Zakiy. Install them with npx skills.",
}

export default function SkillsPage() {
  const skills = listSkills(files)
  return (
    <main className="interior-page page-width" id="main-content">
      <header className="page-intro">
        <p className="eyebrow">Skills</p>
        <h1>
          Things I teach
          <br />
          <span>my agents.</span>
        </h1>
        <p>
          Reusable instructions for coding agents such as Claude Code, Codex and Cursor. Install
          them from your terminal.
        </p>
      </header>
      <section aria-labelledby="skills-title" className="detail-section">
        <div className="section-heading">
          <h2 id="skills-title">Available skills</h2>
          <a className="text-link" href={skillsRepoUrl} rel="noopener noreferrer" target="_blank">
            GitHub <ArrowUpRight aria-hidden="true" size={17} />
            <span className="sr-only">Opens in a new tab</span>
          </a>
        </div>
        <ul>
          {skills.map(({ name, description, version, href }) => (
            <li className="detail-row" key={name}>
              <div className="detail-label">
                <h3>{name}</h3>
                {version ? <p>{version}</p> : null}
              </div>
              <div>
                <p>{description}</p>
                <CopyCommand command={`npx skills add ${skillsRepo} --skill ${name}`} />
                <a className="text-link" href={href} rel="noopener noreferrer" target="_blank">
                  Read the skill <ArrowUpRight aria-hidden="true" size={17} />
                  <span className="sr-only">Opens in a new tab</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
