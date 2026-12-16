# Animation implementation plans

Created from the animation audit of `/Users/mekari/Desktop/project/website` at HEAD `40e3814`, including its uncommitted portfolio redesign. Plans 003–004 were added from a follow-up pass at HEAD `2e41ceb` (plus uncommitted aurora/Unicorn-hero changes) covering the scroll-driven hero morph.

| Order | Plan | Severity | Status | Dependencies |
| --- | --- | --- | --- | --- |
| 1 | [001 — Fix reduced-motion CSS](001-fix-reduced-motion-cascade.md) | MEDIUM | IMPLEMENTED (per plan header, 2026-11-19) | None |
| 2 | [002 — Respect reduced motion in scrolling](002-respect-reduced-motion-in-scroll.md) | MEDIUM | IMPLEMENTED (per plan header, 2026-11-19) | None; verify together with 001 afterward |
| 3 | [003 — Square hero corners at first render](003-square-hero-corners-at-first-render.md) | LOW | IMPLEMENTED 2026-12-15 (review PASS) | None |
| 4 | [004 — Animate navbar with hero morph](004-animate-navbar-with-hero-morph.md) | LOW | IMPLEMENTED 2026-12-15 (review PASS) | None; same file as 003 — executed after 003 in one pass |
| 5 | [005 — Bake monochrome hero assets, drop CSS filter](005-bake-monochrome-hero-assets.md) | HIGH | IMPLEMENTED 2026-12-15 (review PASS) | None; executed before 006 |
| 6 | [006 — Solid navbar surface](006-solid-navbar-surface.md) | HIGH | IMPLEMENTED 2026-12-15 (review PASS) | None; same CSS file as 005 — executed sequentially |
| 7 | [007 — Runtime tuning: Motion transforms, Lenis lerp, thumbnails](007-runtime-tuning-motion-lenis-images.md) | MEDIUM | IMPLEMENTED 2026-12-15 (review PASS) | None |
| 8 | [008 — Move hero bottom blend away from buttons](008-move-hero-blend-away-from-button.md) | LOW | IMPLEMENTED 2026-12-16 (review PASS) | None; executed with `.hero-actions` margin-bottom addendum |

## Execution order

001 and 002 are implemented; verify their combined reduced-motion experience if that has not been eyeballed since. Then 003 (two-line CSS removal, independent), then 004 (navbar settle synced to the same 320px scroll range). 003 and 004 both edit `src/app/portfolio.css` in different regions and have no logical dependency, but run them sequentially in one pass to avoid merge friction. Plans 005–007 (scroll-performance fixes) are independent of 003/004's regions except 006, which edits the settle keyframes 004 created — execute 004 before 006; within 005–007, run 005 → 006 → 007 sequentially (005 and 006 both touch the hero/header CSS regions).

## Working-tree prerequisite

The redesign is not committed. A clean worktree at HEAD alone will not contain the audited CSS and component structure. Before using an isolated executor, carry over the relevant current source and verify the exact snapshots in each plan. Do not commit, stage, discard, or reset user changes to manufacture that baseline. If the code does not match, report drift.

## Remaining audit items

- Project-card press duration (220ms versus the 100–160ms press budget): not selected for this planning pass.
- Health-page text scrambling without reduced-motion support: not selected for this planning pass.
- A pointer-only theme color transition was an optional opportunity, not a required correction.

## Running a plan

Use `improve-animations execute <plan-path>` for the skill's isolated executor workflow, or provide a plan to another implementation agent. Source edits are outside the audit/planning phase. No commit or push is authorized.
