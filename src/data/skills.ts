import { listSkills } from "@/lib/skills"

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
export const skills = listSkills(
  Object.fromEntries(Object.entries(modules).map(([path, module]) => [path, module.default])),
)
