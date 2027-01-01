import { ArrowRight, ArrowUpRight } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import CopyForAi from "@/components/copy-for-ai"
import ProjectShowcase from "@/components/project-showcase"
import { background, cvPath, education, roles, toolkit } from "@/data/profile"
import { projects } from "@/data/projects"

export const metadata: Metadata = {
  title: "Works",
  description:
    "8+ years across frontend engineering and design systems at Mekari, Bukalapak, tiket.com, and NoLimit, plus independent projects.",
  alternates: { canonical: "/work", types: { "text/markdown": "/work.md" } },
}

const independentProjects = projects.filter(({ id }) => id !== "pixel")

export default function WorkPage() {
  return (
    <main className="interior-page page-width" id="main-content">
      <header className="page-intro">
        <p className="eyebrow">Works</p>
        <h1>
          Interfaces, then systems.
          <br />
          <span>Now agents, too.</span>
        </h1>
        <p>{background}</p>
        <div className="page-actions">
          <a
            className="button button-quiet"
            href={cvPath}
            rel="noopener noreferrer"
            target="_blank"
          >
            View CV <ArrowUpRight aria-hidden="true" size={16} />
            <span className="sr-only">PDF, opens in a new tab</span>
          </a>
          <CopyForAi href="/llms-full.txt" />
          <Link className="text-link" href="/agents">
            View as an agent <ArrowRight aria-hidden="true" size={17} />
          </Link>
        </div>
      </header>
      <section aria-labelledby="experience-title" className="detail-section" id="experience">
        <h2 id="experience-title">Experience</h2>
        <ol>
          {roles.map((role) => (
            <li className="detail-row" key={role.company}>
              <div className="detail-label">
                <h3>{role.company}</h3>
                <p>{role.title}</p>
                <p>
                  {role.start}–{role.end}
                </p>
              </div>
              <div>
                <p>{role.summary}</p>
                {role.highlights.map((group) => (
                  <div className="role-highlights" key={group.title ?? role.company}>
                    {group.title ? <h4>{group.title}</h4> : null}
                    <ul>
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                {role.docs ? (
                  <ul className="role-docs link-list">
                    {role.docs.map(({ label, href }) => (
                      <li key={href}>
                        <a
                          className="text-link"
                          href={href}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {label} <ArrowUpRight aria-hidden="true" size={17} />
                          <span className="sr-only">Opens in a new tab</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="projects-title" className="detail-section">
        <div className="section-heading">
          <h2 id="projects-title">Independent projects</h2>
        </div>
        <ProjectShowcase items={independentProjects} />
      </section>
      <section aria-labelledby="tools-title" className="detail-section">
        <h2 id="tools-title">Tools</h2>
        <dl>
          {toolkit.map(({ area, skills }) => (
            <div className="detail-row" key={area}>
              <dt>{area}</dt>
              <dd>{skills}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section aria-labelledby="education-title" className="detail-section">
        <h2 id="education-title">Education</h2>
        <dl>
          <div className="detail-row">
            <dt>{education.school}</dt>
            <dd>
              {education.degree}, {education.year}
            </dd>
          </div>
        </dl>
      </section>
      <section aria-labelledby="belief-title" className="detail-section">
        <h2 className="thesis" id="belief-title">
          The next generation of software won’t just be built by agents.{" "}
          <span>It will be operated by them.</span>
        </h2>
        <p>Off the clock: hardcore/punk in my headphones. Still pretending to find peace.</p>
      </section>
    </main>
  )
}
