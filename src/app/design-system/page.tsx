import { ArrowDown, ArrowUpRight } from "lucide-react"
import type { Metadata } from "next"
import Image from "next/image"
import type { ReactNode } from "react"
import { AppearanceMenu } from "@/components/appearance-menu"
import CopyCommand from "@/components/copy-command"
import CopyForAi from "@/components/copy-for-ai"
import EasingDemo from "@/components/easing-demo"
import HeroPreview from "@/components/hero-preview"
import JakartaClock from "@/components/jakarta-clock"
import MarkdownSource from "@/components/markdown-source"
import ProjectShowcase from "@/components/project-showcase"
import SectionNav from "@/components/section-nav"
import TokenValue from "@/components/token-value"
import WorkThumbnail from "@/components/work-thumbnail"
import { colorTokens, type SectionId, sections, sourceUrl, typeScale } from "@/data/design-system"
import { notesData } from "@/data/notes"
import { education, siteUrl } from "@/data/profile"
import { projects } from "@/data/projects"
import { agentFiles } from "@/lib/agent-files"

export const metadata: Metadata = {
  title: "Design system",
  description: "The tokens, components, patterns, and visuals behind this site, shown live.",
  alternates: { canonical: "/design-system", types: { "text/markdown": "/design.md" } },
}

const CSS_FILE = "src/app/portfolio.css"
const NOTE_COUNT = 4
const cards = projects.slice(0, 2)
const notes = notesData.tools.slice(0, NOTE_COUNT)

type SectionProps = { id: SectionId; intro: string; children: ReactNode }

function Section({ id, intro, children }: SectionProps) {
  return (
    <section aria-labelledby={`${id}-title`} className="ds-section" id={id}>
      <header>
        <h2 id={`${id}-title`}>{sections.find((section) => section.id === id)?.title}</h2>
        <p>{intro}</p>
      </header>
      {children}
    </section>
  )
}

type SpecimenProps = { title: string; use: string; source?: string; children: ReactNode }

function Specimen({ title, use, source, children }: SpecimenProps) {
  return (
    <div className="ds-specimen">
      <div>
        <h3>{title}</h3>
        <p>{use}</p>
        {source ? (
          <a
            className="text-link"
            href={sourceUrl(source)}
            rel="noopener noreferrer"
            target="_blank"
          >
            Source <ArrowUpRight aria-hidden="true" size={16} />
            <span className="sr-only">of {title}. Opens in a new tab</span>
          </a>
        ) : null}
      </div>
      <div className="ds-preview">{children}</div>
    </div>
  )
}

export default function DesignSystemPage() {
  return (
    <main className="ds-page interior-page page-width" id="main-content">
      <header className="page-intro">
        <p className="eyebrow">Design system</p>
        <h1>
          Quiet parts,
          <br />
          <span>shown live.</span>
        </h1>
        <p>
          The tokens, components, patterns, and visuals I build this site with. Change the
          appearance and everything on this page follows.
        </p>
      </header>
      <div className="ds-layout">
        <SectionNav label="On this page" sections={sections} />
        <div className="ds-content">
          <Section
            id="tokens"
            intro="Named values in one CSS file. Components use the name, so a new color reaches the whole site."
          >
            <h3>Color</h3>
            <ul className="ds-swatches">
              {colorTokens.map(({ name, use }) => (
                <li key={name}>
                  <span aria-hidden="true" style={{ background: `var(${name})` }} />
                  <code>{name}</code>
                  <p>{use}</p>
                  <code className="ds-value">
                    <TokenValue name={name} />
                  </code>
                </li>
              ))}
            </ul>
            <h3>Type</h3>
            <ul className="ds-type">
              {typeScale.map(({ name, sample, size, style }) => (
                <li key={name}>
                  <p className="ds-type-name">
                    {name}{" "}
                    <code>
                      <TokenValue name={size} />
                    </code>
                  </p>
                  <p style={style}>{sample}</p>
                </li>
              ))}
            </ul>
            <h3>Motion</h3>
            <Specimen
              title="Ease out"
              use="Starts fast and lands softly, so a press feels answered at once. Everything that moves uses this one curve."
            >
              <EasingDemo />
            </Specimen>
          </Section>

          <Section
            id="components"
            intro="The real parts, not pictures of them. Press them, tab through them, copy from them."
          >
            <Specimen
              source={CSS_FILE}
              title="Button"
              use="One main button per screen. The quiet one is for a tool beside the content. Both shrink a little when pressed."
            >
              <a className="button button-primary" href="#components">
                See my work <ArrowDown aria-hidden="true" size={16} />
              </a>
              <button className="button button-quiet" type="button">
                Quiet
              </button>
            </Specimen>
            <Specimen
              source={CSS_FILE}
              title="Text link"
              use="For the second choice next to a button. The arrow says where it goes: down the page, or out of the site."
            >
              <a className="text-link" href="#components">
                Get in touch <ArrowUpRight aria-hidden="true" size={17} />
              </a>
            </Specimen>
            <Specimen
              source="src/components/navbar.tsx"
              title="Navigation"
              use="A pill marks the current page. On a phone the links fold into a menu."
            >
              <div className="site-navigation">
                <a aria-current="true" href="#components">
                  Works
                </a>
                <a href="#components">Skills</a>
                <a href="#components">Notes</a>
              </div>
            </Specimen>
            <Specimen
              source="src/components/appearance-menu.tsx"
              title="Appearance menu"
              use="Scene, texture, color, and mode in one place. The small pictures come from the same code as the hero."
            >
              <AppearanceMenu />
            </Specimen>
            <Specimen
              source="src/components/copy-command.tsx"
              title="Copy command"
              use="A command for the terminal. The icon turns into a check for two seconds, and screen readers hear it too."
            >
              <CopyCommand command="npx skills add ahmadzakiy/skills" />
            </Specimen>
            <Specimen
              source="src/components/copy-for-ai.tsx"
              title="Copy for AI"
              use="Copies a page as Markdown, ready to paste into a chat. This one copies my work."
            >
              <CopyForAi href="/work.md" />
            </Specimen>
            <Specimen
              source={CSS_FILE}
              title="Identity"
              use="Who is talking, above the hero headline."
            >
              <div className="hero-identity">
                <Image
                  alt=""
                  className="hero-avatar"
                  height={30}
                  src="/images/avatar.webp"
                  width={30}
                />
                <span>
                  Ahmad Zakiy <span className="identity-separator">/</span> Design Engineer
                </span>
              </div>
            </Specimen>
            <Specimen
              source="src/components/jakarta-clock.tsx"
              title="Clock"
              use="What time it is where I live, at the end of every page. The digits share one width, so nothing moves around them."
            >
              <JakartaClock />
            </Specimen>
            <Specimen
              source="src/components/project-showcase.tsx"
              title="Work card"
              use="Cover, title, and category. The card sizes its cover from its own width, so it fits any column."
            >
              <ProjectShowcase items={cards} />
            </Specimen>
          </Section>

          <Section id="patterns" intro="How the parts work together, and why.">
            <Specimen
              title="Two-line headline"
              use="The first line says it and the second goes quiet. Every main page opens like this."
            >
              <p className="ds-headline">
                A curious mind.
                <br />
                <span>An open notebook.</span>
              </p>
            </Specimen>
            <Specimen
              title="Label and detail"
              use="Labels on the left, facts on the right. On a phone they stack. This list is built the same way."
            >
              <dl>
                <div className="detail-row">
                  <dt>{education.school}</dt>
                  <dd>
                    {education.degree}, {education.year}
                  </dd>
                </div>
              </dl>
            </Specimen>
            <Specimen
              title="Step back"
              use="Point at one link and the others fade, so the eye stays on the one that matters."
            >
              <div className="notes-collection">
                <ul className="note-list">
                  {notes.map(({ href, title }) => (
                    <li key={href}>
                      <a href={href} rel="noopener noreferrer" target="_blank">
                        <span>{title}</span>
                        <ArrowUpRight aria-hidden="true" size={18} />
                        <span className="sr-only">Opens in a new tab</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </Specimen>
            <Specimen
              title="Emphasis"
              use="A pill, more weight, or less opacity. Underlines look heavy on pills and cards."
            >
              <figure className="ds-rule">
                <span className="site-navigation">
                  <span className="ds-pill">Works</span>
                </span>
                <figcaption>Do</figcaption>
              </figure>
              <figure className="ds-rule">
                <span className="ds-underline">Works</span>
                <figcaption>Don’t</figcaption>
              </figure>
            </Specimen>
            <Specimen
              title="One source, two readers"
              use="People get a page and agents get Markdown. Both come from the same data, so they always agree."
            >
              <CopyCommand command={`curl ${siteUrl}/work.md`} />
            </Specimen>
          </Section>

          <Section
            id="visuals"
            intro="Two kinds of pictures: one large scene on Home, and a small cover for each project."
          >
            <h3>Hero section</h3>
            <HeroPreview />
            <ul className="ds-notes">
              <li>Text sits on open sky, never on the scene.</li>
              <li>Each scene has one object, drawn in code and never as an image file.</li>
              <li>A slow device draws fewer pixels, and then the scene stands still.</li>
            </ul>
            <h3>Cover art</h3>
            <ul className="ds-covers">
              {projects.map(({ id, title, thumbnail }) => (
                <li key={id}>
                  <WorkThumbnail src={thumbnail} />
                  <p>{title}</p>
                </li>
              ))}
            </ul>
            <ul className="ds-notes">
              <li>Square, abstract, and soft, with a little film grain.</li>
              <li>No text, logos, or screenshots. The title next to it does that job.</li>
              <li>Each project keeps its own colors in every theme.</li>
            </ul>
          </Section>

          <Section
            id="design-md"
            intro="The rules behind this page, in the file that my coding agents read before they change the design."
          >
            <div className="ds-doc-actions">
              <CopyForAi href="/design.md" />
              <a
                className="text-link"
                href={sourceUrl("docs/DESIGN.md")}
                rel="noopener noreferrer"
                target="_blank"
              >
                GitHub <ArrowUpRight aria-hidden="true" size={17} />
                <span className="sr-only">Opens in a new tab</span>
              </a>
            </div>
            <div className="ds-doc terminal">
              <p className="terminal-command">
                <span aria-hidden="true">$ </span>curl {siteUrl}/design.md
              </p>
              <MarkdownSource text={agentFiles.design.read()} />
            </div>
          </Section>
        </div>
      </div>
    </main>
  )
}
