# Product

ahmadzakiy.com is the portfolio of Ahmad Zakiy, a Design Engineer in Jakarta. It serves people and the AI agents that read for them.

## Who it is for

CEOs, recruiters and peers. They want to know who this is, what they make and where they have worked. Home answers in one page, and Works is the CV.

Any visitor may send an AI agent instead of reading. The agent gets the same facts as Markdown, from `/llms.txt` or from the address of a main page with `Accept: text/markdown`.

## Principles

The first one wins over all the others.

1. **Content and speed win over the hero.** When a scene, texture or animation makes the page slower or the text harder to read, change the scene. Text shows before JavaScript loads, a slow device gets fewer pixels and then a still scene, and headlines sit on open sky.
   Why: the owner chose this on 2026-12-31. Earlier, the hero blocked slow devices for seconds.
2. **People and agents read the same facts.** Facts live in `src/data/`, and both the pages and `src/lib/markdown.ts` read them from there. Copy written directly in a page never reaches agents.
   Why: the Markdown always matches the pages.
3. **Claim only what can be shown.** State what shipped. Leave out percentages, time saved, adoption and business impact without evidence, and say "help" or "contribute" for shared work.
4. **Quiet by default.** One still, readable page beats a moving one. [DESIGN.md](DESIGN.md) says when motion is welcome.
   Why: keep attention on the content.

[CONTENT.md](../CONTENT.md) has the job of each page, the writing rules and the case studies that are still missing.

## What it does not do

- It does not hide content from search engines or AI agents. Pages that are not part of the portfolio, such as `/health` and `/instantly`, ask to stay out of search results.
- It has no database. The owner moved the notes from Supabase into `src/data/notes.ts` on 2026-12-31, because 48 links do not need one and every visit waited for it.
- It has no contact form. People write an email or use LinkedIn.
- It has no accounts, comments or likes.
- It is in English only. Do not add an Indonesian version.
- It does not publish the phone number from the CV. A test checks this.
- It does not sell "AI Product Builder" as a title. The title is Design Engineer.
- It does not show placeholder case studies. A project without a known purpose, role and outcome waits in the list in `CONTENT.md`.

## Unconfirmed

Guesses from the code. Ask the owner before you rely on them.

- **The order of principles 2 to 4.** The owner confirmed only that content and speed win over the hero.
- **No newsletter.** None exists, but the owner did not rule it out.
- **What peers come for.** Skills, Notes and `/design-system` suggest that they want to see the craft and take something home.
