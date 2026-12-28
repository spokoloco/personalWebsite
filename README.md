# brettbrewster.com

The portfolio of Brett Brewster. A Dramatis Labs production: software with a dramatic flair.

The site is styled as a theatre playbill: a cover, Now Playing (projects), The Company (about), Program Notes (write-ups), and Stage Door (contact).

## Run it

You need Node 22.23.4 or newer.

```sh
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server at `localhost:4321` |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Serve the built site |
| `npm run typecheck` | Check types with `astro check` |
| `npm run lint` | Run ESLint |
| `npm run check:links` | Check the built site for links to missing outside pages |
| `npm run check:lighthouse` | Check that every built page scores 95 or more in Lighthouse on mobile |
| `npm test` | Run unit tests, then browser and accessibility tests against the built site |

Before the first `npm test`, run `npx playwright install chromium` and `npm run build`.

## How it is built

Astro and strict TypeScript, styled with Tailwind CSS and the color tokens in `src/styles/tokens.css`. Tests use Vitest, Playwright, and axe-core. `CLAUDE.md` has the conventions for anyone, human or agent, working in this repo.

## License

- **Code:** [MIT](LICENSE).
- **Content** (written copy, articles): [CC BY 4.0](LICENSE-CONTENT).
- **The Dramatis Labs name and logo** (`brand/`, `public/favicon.svg`) and **the portrait** (`src/assets/portrait/`) are not covered by either license.
