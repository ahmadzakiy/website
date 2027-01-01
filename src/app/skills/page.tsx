import { ArrowUpRight } from "lucide-react"
import type { Metadata } from "next"
import CopyCommand from "@/components/copy-command"
import { skills } from "@/data/skills"
import { skillsRepo, skillsRepoUrl } from "@/lib/skills"

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Agent skills by Ahmad Zakiy: reusable instructions for Claude Code, Codex, and Cursor that you install from your terminal.",
  alternates: { canonical: "/skills", types: { "text/markdown": "/skills.md" } },
}

export default function SkillsPage() {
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
