import { skills } from "@/data/skills"
import {
  contactMarkdown,
  fullMarkdown,
  indexMarkdown,
  notesMarkdown,
  skillsMarkdown,
  workMarkdown,
} from "@/lib/markdown"
import { getAllNotesGroupedByCategory } from "@/lib/supabase"

type AgentFile = { file: string; read: () => string | Promise<string> }

// The files that agents read, by the name that /md/[page] and /agents/[page] use.
// next.config.ts gives each file its public address.
export const agentFiles: Record<string, AgentFile> = {
  index: { file: "llms.txt", read: indexMarkdown },
  full: {
    file: "llms-full.txt",
    read: async () => fullMarkdown(skills, await getAllNotesGroupedByCategory()),
  },
  work: { file: "work.md", read: workMarkdown },
  skills: { file: "skills.md", read: () => skillsMarkdown(skills) },
  notes: {
    file: "notes.md",
    read: async () => notesMarkdown(await getAllNotesGroupedByCategory()),
  },
  contact: { file: "contact.md", read: contactMarkdown },
}

export const findAgentFile = (page: string) =>
  Object.hasOwn(agentFiles, page) ? agentFiles[page] : undefined
