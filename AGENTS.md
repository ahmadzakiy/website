# Agent instructions

Run `pnpm check` before calling work done. It lints, type-checks and tests, and it is the source of truth for project rules:

| Rules | Defined in |
| --- | --- |
| Code style, accessibility, imports, file names | `biome.json` (extends Ultracite) |
| Data shapes | `src/data/projects.ts`, `src/data/profile.ts` |
| Motion, color and interaction | `tests/design-rules.test.ts` |
| Content, assets, environment variables | `tests/content.test.ts` |

If a rule can be checked by a machine, add it there, not here.

## What the checks cannot tell you

- Before changing UI, read [DESIGN.md](DESIGN.md) and the test names in `tests/design-rules.test.ts`.
- The server cannot know the visitor's theme. The script in `src/lib/appearance.ts` sets the mode and the color before the page shows. Components read them after mount, as `src/components/theme-provider.tsx` does, or hydration will mismatch.
- `src/sections/` is a rebuild of another site's page. It is not linted and does not follow this project's conventions.
- `src/fancy/` holds experiments, not site components.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
