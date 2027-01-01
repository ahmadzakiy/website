# Security

## Report a vulnerability

Email [in.zakiy@gmail.com](mailto:in.zakiy@gmail.com). Please do not open a public issue.

## What is worth protecting

There are no visitor accounts, forms, payments or uploads. What can be damaged is the owner's name: a stranger could change what the site says, or run a script in the browsers of its visitors.

| What | Where it lives |
| --- | --- |
| The live site | Cloudflare Workers. Every push to `main` of this public repo deploys |
| The skills shown on `/skills` | The `ahmadzakiy/skills` repo, installed as `zakiy-skills` |
| The analytics script | Google Analytics, loaded by `src/components/analytics.tsx` |
| The phone number on the CV | Not in this repo, and it must stay out |

The repo holds no secrets. `NEXT_PUBLIC_` values are public by design, so never give a secret that prefix.

## Where trusted meets untrusted

- **Visitors** send only a page address, an `Accept` header and their own appearance settings from the browser's storage.
- **The skills repo** can start a deploy here. See the first threat.
- **The Google Analytics script** runs on every page with full access to it.
- **`/instantly`** loads images from another host, `assets.21st.dev`. The other pages load only their own.

## Threats, and what the code does

- **A bad change arrives through the skills repo.** Its token reaches only GitHub Actions in this repo. `.github/workflows/update-skills.yml` updates that one package, runs `pnpm check`, and commits only `package.json` and `pnpm-lock.yaml`. The site reads the name, description and version from each `SKILL.md` and runs none of its code. No person reviews the update.
- **A dependency runs code during install.** `pnpm.onlyBuiltDependencies` in `package.json` allows install scripts for `lefthook` only.
- **Text from outside becomes HTML.** React escapes the skills. `dangerouslySetInnerHTML` appears three times: the script from `src/lib/appearance.ts`, the JSON-LD on Home, and the icons on `/instantly` from `src/sections/footer/footer-data.json`. All three hold only text from this repo, and the JSON-LD escapes `<`.
- **A saved appearance setting is wrong or hostile.** The script accepts only known values. A test checks this.
- **An odd address reaches the Markdown route.** `findAgentFile` in `src/lib/agent-files.ts` serves only the names in its list.
- **Private facts leak.** Tests look for phone numbers in `src/` and `CONTENT.md`, and for phone links in the PDFs in `public/`. They do not scan these docs or the text inside a PDF.

## Accepted risks

The owner accepted these on 2026-12-31. Do not "fix" them.

- **Crawlers and AI agents may read everything, including the email address and work history.** `src/app/robots.ts` welcomes every crawler. Do not add bot blocking, and do not hide the email address.
- **Skill updates go live without review.** The owner controls both repos, the site shows only text from each `SKILL.md`, and `pnpm check` runs before the push.
- **Google Analytics loads without asking the visitor.** The owner wants visitor data without a banner over the page. Privacy laws such as the GDPR can require consent, so ask again before you add a script that collects more.
- **There is no Content-Security-Policy.** There is no sign-in, form or visitor data to steal, and the policy would need exceptions for Google Analytics and the theme script.

## Ask before you

- add a form, sign-in, API route or anything else that takes input from visitors
- add a database or another outside source of content. Everything except the skills comes from this repo, so a change to the content is always a commit
- add a third-party script, or an install script to `onlyBuiltDependencies`
- give a workflow more permissions, or let another repo start one
- render outside text with `dangerouslySetInnerHTML`
