import { ArrowUpRight } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import ProjectShowcase from "@/components/project-showcase"
import { education, pixelDocsUrl, roles, toolkit } from "@/data/profile"
import { projects } from "@/data/projects"

export const metadata: Metadata = {
  title: "Work — Ahmad Zakiy",
  description:
    "8+ years across frontend engineering and design systems at Mekari, Bukalapak, tiket.com, and NoLimit, plus independent projects.",
}

const independentProjects = projects.filter(({ id }) => id !== "pixel")

export default function WorkPage() {
  return (
    <main className="interior-page page-width" id="main-content">
      <header className="page-intro">
        <p className="eyebrow">Work</p>
        <h1>
          Interfaces, then systems.
          <br />
          <span>Now agents, too.</span>
        </h1>
        <p>
          I’m a Design Engineer in Jakarta. I started in frontend engineering, moved into design
          systems, and now help make those systems usable by AI agents.
        </p>
      </header>
      <section aria-labelledby="experience-title" className="detail-section" id="experience">
        <div className="section-heading">
          <h2 id="experience-title">Experience</h2>
          <a className="text-link" href={pixelDocsUrl} rel="noopener noreferrer" target="_blank">
            Mekari Pixel docs <ArrowUpRight aria-hidden="true" size={17} />
            <span className="sr-only">Opens in a new tab</span>
          </a>
        </div>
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
      <section aria-labelledby="toolkit-title" className="detail-section">
        <h2 id="toolkit-title">Toolkit and education</h2>
        <dl>
          {toolkit.map(({ area, skills }) => (
            <div className="detail-row" key={area}>
              <dt>{area}</dt>
              <dd>{skills}</dd>
            </div>
          ))}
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
        <Link className="page-next text-link" href="/contact">
          Get in touch <ArrowUpRight aria-hidden="true" size={17} />
        </Link>
      </section>
    </main>
  )
}
