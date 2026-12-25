export const skillsRepo = "ahmadzakiy/skills"
export const skillsRepoUrl = `https://github.com/${skillsRepo}`

export type Skill = {
  name: string
  description: string
  version?: string
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/
const NAME = /^name:[ \t]*(.+)$/m
const DESCRIPTION =
  /^description:[ \t]*(?:[|>][+-]?[ \t]*\r?\n((?:[ \t]+.*(?:\r?\n|$)|\r?\n)+)|(.+))/m
const VERSION = /^[ \t]*version:[ \t]*(.+)$/m
const QUOTES = /^(["'])(.*)\1$/
const WHITESPACE = /\s+/g
// Descriptions end with hints for the agent about when to load the skill.
const AGENT_HINT = /\s(?:Make sure to )?Use (?:this skill )?(?:when|whenever|for|to)\b/i
// Dated folders such as pixel-2026-2-18 are frozen copies of the latest skill.
const PINNED_RELEASE = /-\d{4}-\d{1,2}-\d{1,2}$/

const clean = (value: string) => value.trim().replace(QUOTES, "$2").replace(WHITESPACE, " ").trim()

export const isPinnedRelease = (folder: string) => PINNED_RELEASE.test(folder)

export function parseSkill(markdown: string, folder: string): Skill {
  const frontmatter = markdown.match(FRONTMATTER)?.[1] ?? ""
  const name = clean(frontmatter.match(NAME)?.[1] ?? "")
  const description = frontmatter.match(DESCRIPTION)
  const text = clean(description?.[1] ?? description?.[2] ?? "")
  if (!(name && text)) {
    throw new Error(`skills/${folder}/SKILL.md needs a name and a description`)
  }
  const version = frontmatter.match(VERSION)?.[1]
  return {
    name,
    description: text.split(AGENT_HINT)[0],
    version: version ? clean(version) : undefined,
  }
}

/** Takes the text of each `skills/<folder>/SKILL.md`, by path. It throws rather than publish an empty page. */
export function listSkills(files: Record<string, string>) {
  const skills = Object.entries(files)
    .map(([path, markdown]) => ({ folder: path.split("/").at(-2) ?? "", markdown }))
    .filter(({ folder }) => !isPinnedRelease(folder))
    .map(({ folder, markdown }) => ({
      ...parseSkill(markdown, folder),
      href: `${skillsRepoUrl}/tree/HEAD/skills/${folder}`,
    }))
  if (skills.length === 0) {
    throw new Error(`${skillsRepo} has no skills to list`)
  }
  return skills
}
