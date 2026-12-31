import { designDoc } from "@/data/design-doc"
import { notesData } from "@/data/notes"
import { skills } from "@/data/skills"
import {
  contactMarkdown,
  designMarkdown,
  fullMarkdown,
  indexMarkdown,
  notesMarkdown,
  skillsMarkdown,
  workMarkdown,
} from "@/lib/markdown"

type AgentFile = { file: string; read: () => string }

// The files that agents read, by the name that /md/[page] and /agents/[page] use.
// next.config.ts gives each file its public address.
export const agentFiles: Record<string, AgentFile> = {
  index: { file: "llms.txt", read: indexMarkdown },
  full: { file: "llms-full.txt", read: () => fullMarkdown(skills, notesData) },
  work: { file: "work.md", read: workMarkdown },
  skills: { file: "skills.md", read: () => skillsMarkdown(skills) },
  notes: { file: "notes.md", read: () => notesMarkdown(notesData) },
  design: { file: "design.md", read: () => designMarkdown(designDoc) },
  contact: { file: "contact.md", read: contactMarkdown },
}

export const findAgentFile = (page: string) =>
  Object.hasOwn(agentFiles, page) ? agentFiles[page] : undefined
