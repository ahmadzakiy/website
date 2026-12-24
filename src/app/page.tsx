import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Bot, Code2, Layers2 } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import ProjectShowcase from "@/components/project-showcase"
import { Reveal, RevealGroup } from "@/components/reveal"
import { AuroraBackground } from "@/components/ui/aurora-background"
import { email, pixelDocsUrl, roles } from "@/data/profile"

export default function Home() {
  return (
    <main id="main-content">
      <section aria-labelledby="home-title" className="home-hero">
        <AuroraBackground className="home-hero-aurora">
          <div className="hero-identity">
            <Image
              alt=""
              className="hero-avatar"
              height={30}
              priority
              src="/zakiy.png"
              unoptimized
              width={30}
            />
            <span>
              Ahmad Zakiy <span className="identity-separator">/</span> Design Engineer
            </span>
          </div>
          <h1 id="home-title">
            Building interfaces
            <br />
            <span>for humans and agents.</span>
          </h1>
          <p className="hero-description">
            Design Engineer with 8+ years in frontend engineering and design systems, helping people
            and AI agents turn ideas into working software.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#selected-work">
              See my work <ArrowDown aria-hidden="true" size={16} />
            </a>
            <Link className="text-link" href="/contact">
              Get in touch <ArrowUpRight aria-hidden="true" size={17} />
            </Link>
          </div>
        </AuroraBackground>
      </section>
      <section
        aria-labelledby="selected-work-title"
        className="selected-work page-width"
        id="selected-work"
      >
        <RevealGroup className="section-heading">
          <RevealGroup>
            <Reveal as="p" className="eyebrow">
              Selected work
            </Reveal>
            <Reveal as="h2" id="selected-work-title">
              Systems, agents, and experiments.
            </Reveal>
          </RevealGroup>
          <Reveal>
            <Link className="text-link" href="/work">
              All work <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </Reveal>
        </RevealGroup>
        <ProjectShowcase />
      </section>
      <section aria-labelledby="focus-title" className="approach-section page-width">
        <RevealGroup className="approach-heading">
          <Reveal as="p" className="eyebrow">
            Current focus
          </Reveal>
          <Reveal as="h2" id="focus-title">
            More than components.
            <br />
            <span>Context agents can use.</span>
          </Reveal>
        </RevealGroup>
        <RevealGroup className="approach-content">
          <Reveal as="p">
            At{" "}
            <a href="https://www.mekari.com/" rel="noopener noreferrer" target="_blank">
              Mekari
            </a>
            , I help make{" "}
            <a href={pixelDocsUrl} rel="noopener noreferrer" target="_blank">
              Pixel
            </a>
            , our shared design system, usable by AI agents through MCP, Agent Skills, and
            structured documentation. I also coach product designers moving from static files to
            working prototypes.
          </Reveal>
          <RevealGroup className="expertise-list">
            <Reveal as="span">
              <Layers2 aria-hidden="true" size={17} /> Design systems
            </Reveal>
            <Reveal as="span">
              <Code2 aria-hidden="true" size={17} /> Frontend engineering
            </Reveal>
            <Reveal as="span">
              <Bot aria-hidden="true" size={17} /> Agent workflows
            </Reveal>
          </RevealGroup>
        </RevealGroup>
      </section>
      <section aria-labelledby="home-experience-title" className="home-experience page-width">
        <RevealGroup className="section-heading">
          <RevealGroup>
            <Reveal as="p" className="eyebrow">
              Experience
            </Reveal>
            <Reveal as="h2" id="home-experience-title">
              Where I’ve worked.
            </Reveal>
          </RevealGroup>
          <Reveal>
            <Link className="text-link" href="/work#experience">
              Full experience <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </Reveal>
        </RevealGroup>
        <ul className="role-summary">
          {roles.map((role) => (
            <li key={role.company}>
              <strong>{role.company}</strong>
              <span>{role.title}</span>
              <span>
                {role.start}–{role.end}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="home-notes-title" className="notes-preview page-width">
        <RevealGroup className="notes-preview-intro">
          <Reveal as="span">
            <BookOpen aria-hidden="true" size={28} strokeWidth={1.5} />
          </Reveal>
          <Reveal as="p" className="eyebrow">
            An open notebook
          </Reveal>
          <Reveal as="h2" id="home-notes-title">
            Good things
            <br />
            are worth keeping.
          </Reveal>
          <Reveal as="p">
            A growing collection of articles, websites, and tools that caught my attention.
          </Reveal>
        </RevealGroup>
        <RevealGroup className="notes-preview-links">
          <Reveal>
            <Link href="/notes#articles">
              <span>
                <strong>Articles</strong>
                <span>Ideas that stay with you.</span>
              </span>
              <ArrowUpRight aria-hidden="true" size={20} />
            </Link>
          </Reveal>
          <Reveal>
            <Link href="/notes#websites">
              <span>
                <strong>Websites</strong>
                <span>Little corners of a very big internet.</span>
              </span>
              <ArrowUpRight aria-hidden="true" size={20} />
            </Link>
          </Reveal>
          <Reveal>
            <Link href="/notes#tools">
              <span>
                <strong>Tools</strong>
                <span>Things that make the work better.</span>
              </span>
              <ArrowUpRight aria-hidden="true" size={20} />
            </Link>
          </Reveal>
        </RevealGroup>
      </section>
      <RevealGroup
        aria-labelledby="home-contact-title"
        as="section"
        className="home-contact page-width"
      >
        <Reveal as="p" className="eyebrow">
          Contact
        </Reveal>
        <Reveal as="h2" id="home-contact-title">
          Have something in mind?
        </Reveal>
        <Reveal as="p">A design system, an agent workflow, or just a good conversation.</Reveal>
        <Reveal as="a" className="button button-primary" href={`mailto:${email}`}>
          Let’s talk <ArrowUpRight aria-hidden="true" size={16} />
        </Reveal>
      </RevealGroup>
    </main>
  )
}
