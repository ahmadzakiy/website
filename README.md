This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, set up your environment variables by creating a `.env.local` file:

```bash
cp .env.local.template .env.local
```

Edit `.env.local` and add your credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# Google Tag Manager (optional)
NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX
```

Then, run the development server:

```bash
pnpm dev
```

Open [http://localhost:9000](http://localhost:9000) with your browser to see the result.

## Supabase Setup

This project uses Supabase as the database for storing notes/links data. The database schema is defined in `supabase-setup.sql`.

### Database Structure

- `categories` table: Stores the three main categories (articles, websites, tools)
- `notes` table: Stores all links with references to categories

### Running the Setup

1. Create a new Supabase project
2. Run the SQL commands from `supabase-setup.sql` in your Supabase SQL editor
3. Copy your project URL and anon key to `.env.local`

## Google Tag Manager

Set `NEXT_PUBLIC_GTM_ID` to load the tag manager. Leave it empty to disable it. It loads in every environment where the variable is set, including development.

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
