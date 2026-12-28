# Working in this repo

This is Brett Brewster's portfolio site, styled as a theatre playbill. The audience is hiring managers and engineers. Every page should answer "how does this person think and build?"

## Rules that beat everything else

- **Every number on the site is real.** Never invent content, metrics, links, or testimonials. With no data yet, use a styled empty state or leave the element out.
- **Never link to a 404.** Leave out a repo or demo link until it works.
- **Brett approves all copy before it publishes.** You may draft it.
- **This repo is public.** Keep employer names, code, data, customers, and coworkers out of code, copy, commits, and issues.

## Ask Brett, don't decide

These are open. Leave a comment on the issue instead of guessing.

- Whether to name an employer on the site
- Whether agents or Brett and Claude build the early milestones
- Headshot or illustrated portrait
- The final display serif (Fraunces is a placeholder, set once in `src/styles/global.css`)

## Before you open a PR

Run `npm run typecheck && npm run lint && npm run build && npm test`. The browser tests use the built site, so build first. The same four checks run in CI.

- One issue, one small PR. Say what changed and how you verified it.
- For a bug, write the failing test first. Ship tests with every feature.
- Justify every new dependency in the PR description. Keep them few and boring.
- Agent PRs carry a `cast:<role>` label, such as `cast:the-critic`. PRs that Brett and Claude build together carry `cast:claude`. Human PRs carry no cast label.

## Quality bar for every page

- Lighthouse mobile scores of 95 or more in all four categories
- Zero axe violations in both themes
- Works at 320px wide, with 16px side margins and no sideways scroll
- Its own title and description
- No client JavaScript unless an interactive island needs it

## Design

- Colors come from `src/styles/tokens.css`. Do not hard-code them in pages, and do not use `prefers-color-scheme` in styles: the dimmer switch sets `color-scheme` on `<html>`, and `light-dark()` follows it.
- Gilt is for decoration only. On light paper it is too pale for text.
- One flourish per page. It must be instant under `prefers-reduced-motion` and never delay content.
- Load at most 3 font files.
- Copy is plain and confident. Jokes go in labels, empty states, and asides, never in numbers or technical claims.

## Files

- `brand/` holds the logo sources. `public/favicon.svg` is a copy of `brand/favicon.svg`; update both together. Below about 64px, use the favicon version of the mark, because the full one blurs.
- `public/lockup.svg` is `brand/lockup.svg` with its text converted to Fraunces outlines, because an SVG image cannot use the page's fonts. Redo it if the display serif changes.
- `src/assets/stage/` holds the cover's velvet (a tied-back drape, one repeating swag, and the pleats behind the header) and the stage door. They are rendered images. The right drape is the left one mirrored.
- `src/layouts/Base.astro` holds the document head, header, and footer shared by every page. Pages supply only their `<main>`.
- `tests/e2e/pages.spec.ts` runs the quality-bar checks on every route. Add each new page to its list.
- Projects are Markdown files in `src/content/projects/`. The file name is the page's address.
- `src/data/build-record.json` is written by `scripts/build-record.ts`, which a nightly workflow runs. Never edit it by hand. It counts merged PRs by label and skips the workflow's own PRs.
- `npm run check:links` fails if a built page links to a missing outside page. CI runs it in the `build` job.
- `npm run check:lighthouse` fails if a built page scores under 95 in any Lighthouse category on mobile. CI runs it in the `test` job.
- When the nightly build record fails, its workflow opens an issue. The next good run closes it.
- Program Notes are Markdown files in `src/content/notes/`. `draft: true` keeps one out of the built site, but not out of this public repo, so commit a note only once Brett has approved it.
- `tests/e2e/notes.spec.ts` and `tests/e2e/now-playing.spec.ts` run against a second build made from `tests/fixtures/`, so they never depend on real content.
