This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Install the packages and run the development server:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:9000](http://localhost:9000) with your browser to see the result.

## Content

Career facts, projects and notes live in `src/data/`. To add a note, add its title and link to `src/data/notes.ts`. [CONTENT.md](CONTENT.md) has the writing rules.

## Google Tag Manager

Copy `.env.local.template` to `.env.local` and set `NEXT_PUBLIC_GTM_ID` to load the tag manager. Leave it empty to disable it. It loads in every environment where the variable is set, including development.

## Development

- `pnpm dev` starts the site on port 9000.
- `pnpm check` lints, type-checks and tests. The same checks run before each commit through Lefthook, which installs its hooks during `pnpm install`.
- `pnpm lint` and `pnpm format` fix what they can.

Project rules are listed in [AGENTS.md](AGENTS.md).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy

The site runs on Cloudflare Workers through OpenNext. `pnpm cf:preview` builds and previews it locally; `pnpm cf:deploy` deploys it.
