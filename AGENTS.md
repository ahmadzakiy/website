# Agent instructions

The portfolio of Ahmad Zakiy at ahmadzakiy.com, for people and for AI agents. Next.js on Cloudflare Workers, with plain CSS in `src/app/portfolio.css`.

## Commands

| To | Run |
| --- | --- |
| Install, with the git hooks | `pnpm install` |
| Start the site on port 9000 | `pnpm dev` |
| Lint, type-check and test | `pnpm check` |
| Run the tests only | `pnpm test` |
| Fix lint and format | `pnpm lint` and `pnpm format` |
| Build and preview the Worker | `pnpm cf:preview` |

Run `pnpm check` before calling work done. It is the source of truth for project rules: read the test names in `tests/` and the restricted imports in `biome.json`. If a rule can be checked by a machine, add it there, not here.

## Which doc to read

- [docs/PRODUCT.md](docs/PRODUCT.md) before you add a page or feature, or when two good options conflict.
- [docs/DESIGN.md](docs/DESIGN.md) before you change UI, motion or the hero.
- [docs/SECURITY.md](docs/SECURITY.md) before you change data access, scripts, workflows, dependencies or anything that takes input.
- [CONTENT.md](CONTENT.md) before you write or move copy.

## What the code does not tell you

- Every push to `main` deploys to the live site.
- Facts belong in `src/data/`. Copy written directly in a page does not reach AI agents.
- The server cannot know the visitor's theme. The script in `src/lib/appearance.ts` sets the mode and the color before the page shows. Components read them after mount, as `src/components/theme-provider.tsx` does, or hydration will mismatch.
- `src/sections/` is a rebuild of another site's page. It is not linted and does not follow this project's conventions.
- `src/fancy/` holds experiments, not site components.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
