import Link from "next/link"
import { Fragment } from "react"
import { siteUrl } from "@/data/profile"
import { agentFiles } from "@/lib/agent-files"

// A Markdown link, or a bare address.
const LINKS = /(\[(?:\\.|[^\]\\])*\]\(https?:[^)]+\)|https?:\/\/[^\s)]+)/
const ADDRESS = /https?:[^)]+/

const terminalPaths = new Map(
  Object.entries(agentFiles).map(([page, { file }]) => [
    `${siteUrl}/${file}`,
    page === "index" ? "/agents" : `/agents/${page}`,
  ]),
)

function SourceLink({ source }: { source: string }) {
  const href = source.match(ADDRESS)?.[0] ?? source
  const path = terminalPaths.get(href)
  const address = source.indexOf("](")
  const text =
    address === -1 ? (
      source
    ) : (
      <>
        {source.slice(0, address + 1)}
        <span className="markdown-address">{source.slice(address + 1)}</span>
      </>
    )
  return path ? (
    <Link href={path}>{text}</Link>
  ) : (
    <a href={href} rel="noopener noreferrer" target="_blank">
      {text}
      <span className="sr-only"> Opens in a new tab</span>
    </a>
  )
}

/** Shows Markdown as an agent gets it: every character stays, and links work. */
export default function MarkdownSource({ text }: { text: string }) {
  // The text never changes order after render, so the position is a stable key.
  const lines = text.trimEnd().split("\n")
  return (
    <pre className="markdown-source">
      {lines.map((line, row) => (
        <Fragment key={`${row}:${line}`}>
          <span className={line.startsWith("#") ? "markdown-heading" : undefined}>
            {line
              .split(LINKS)
              .map((part, column) =>
                column % 2 ? <SourceLink key={`${column}:${part}`} source={part} /> : part,
              )}
          </span>
          {"\n"}
        </Fragment>
      ))}
    </pre>
  )
}
