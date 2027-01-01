import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import CopyForAi from "@/components/copy-for-ai"
import MarkdownSource from "@/components/markdown-source"
import { siteUrl } from "@/data/profile"
import { agentFiles, findAgentFile } from "@/lib/agent-files"

export const dynamicParams = false
type Props = { params: Promise<{ page?: string[] }> }

// The other files repeat the pages as Markdown, so only the first one belongs in search.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params
  return {
    title: "For agents",
    description:
      "What AI agents read when they visit this site: the same content, as plain Markdown.",
    ...(page
      ? { robots: { index: false } }
      : { alternates: { canonical: "/agents", types: { "text/markdown": "/llms.txt" } } }),
  }
}

export const generateStaticParams = () =>
  Object.keys(agentFiles).map((name) => ({ page: name === "index" ? [] : [name] }))

export default async function AgentsPage({ params }: Props) {
  const { page = ["index"] } = await params
  const found = page.length === 1 ? findAgentFile(page[0]) : undefined
  if (!found) {
    notFound()
  }
  const text = found.read()
  return (
    <main className="agents-page interior-page page-width" id="main-content">
      <header className="agents-header">
        <div>
          <h1>~/ahmadzakiy</h1>
          <p>What AI agents read when they visit this site.</p>
        </div>
        <CopyForAi href={`/${found.file}`} />
      </header>
      <div className="terminal">
        <nav aria-label="Files" className="terminal-files">
          {Object.entries(agentFiles).map(([name, { file }]) => (
            <Link
              aria-current={file === found.file ? "page" : undefined}
              href={name === "index" ? "/agents" : `/agents/${name}`}
              key={name}
              prefetch
              scroll={false}
            >
              {file}
            </Link>
          ))}
        </nav>
        <p className="terminal-command">
          <span aria-hidden="true">$ </span>curl {siteUrl}/{found.file}
        </p>
        <MarkdownSource text={text} />
      </div>
    </main>
  )
}
