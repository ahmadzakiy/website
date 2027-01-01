# Site content

Career facts, links and work descriptions live in `src/data/profile.ts`. Project cards live in `src/data/projects.ts`. Notes live in `src/data/notes.ts`. Page headlines live in the pages.

## Structure

| Page | Answers |
| --- | --- |
| Home | Who is this, what do they make, where have they worked? |
| Works | Which roles, projects, tools and education, and what do they believe? This is the CV. |
| Skills | Which agent skills can I install? Read at build time from the `ahmadzakiy/skills` repo, installed as the `zakiy-skills` package. |
| Notes | What do they read and use? |
| Contact | How do I reach them? |
| For agents (`/agents`) | What does an AI agent read here? Linked from the navbar and Works. The footer link opens `/llms-full.txt` directly. |
| Design system (`/design-system`) | How is this site built, and what does it look like? Linked from the navbar. Agents get `docs/DESIGN.md` at `/design.md`. |

“View CV” on Works opens `public/ahmad-zakiy-cv.pdf`, which has its own copy of the career facts. When `src/data/profile.ts` changes, ask the owner for the CV source, because it is not in this repo. Remove the phone number before you make the PDF.

AI agents read the same content as Markdown at `/llms.txt`, `/llms-full.txt` and `/work.md`, or from the page address with `Accept: text/markdown`. `src/lib/markdown.ts` builds it from the data files, so headlines and copy written directly in a page do not reach agents.

Search engines read `/robots.txt`, `/sitemap.xml` and the `profileJsonLd` data on Home. Add a new page to the sitemap and give it its own `canonical` address, or give it `robots: { index: false }`. A shared link shows `src/app/opengraph-image.jpg`, which repeats the Home headline: replace it when the headline or the title changes.

## Writing

- The title is **Design Engineer**. "AI Product Builder" can describe a skill, never the headline.
- Tell the career as frontend engineering that grew into design systems and then agents, not as a change of direction.
- State what shipped. Leave out percentages, time saved, adoption and business impact unless there is evidence.
- Use "contribute" or "help" for shared work.
- Keep Mekari detailed and earlier roles short.

## Missing before these can be published

- Case studies for Pixel (agent readiness, designer prototyping, multi-product scale): problem, own contribution, decisions, screenshots and outcome.
- Purpose, role and outcome for Agathisma, Spitheal, Provalindonusa, SiHalal Care, Tredo and Hearsay.
