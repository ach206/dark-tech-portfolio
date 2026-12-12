# Creative Ambition

The website for Creative Ambition, an independent web, product UX and AI studio. Built with Next.js and deployed on Vercel.

> The site is mid-redesign. See [ROADMAP.md](ROADMAP.md) for what's done and what's next.

## Getting started

You need Node 26, the version pinned in `package.json` (`engines.node`). With nvm, `nvm use` picks it up from `.nvmrc`.

```bash
nvm use
npm install
npm run dev
```

Then open http://localhost:3000.

### The /start form

`/start` sends each submission to the studio inbox through [Resend](https://resend.com). The inbox address lives only in an environment variable, never in the code. Copy `.env.example` to `.env.local` and fill it in. On Vercel, set the same variables under Project Settings → Environment Variables.

| Variable | What it's for |
|---|---|
| `RESEND_API_KEY` | Resend API key. Without it, the form says it isn't plugged in yet. |
| `RESEND_FROM` | Sender, on a domain verified in Resend, e.g. `Creative Ambition <start@mail.example.com>` |
| `CONTACT_EMAIL` | The studio inbox. Submissions go here, and `/start` shows it after the page loads (through `/api/contact`) so it isn't in the HTML for scrapers. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Optional. Cloudflare Turnstile. Without them, the honeypot and timing check still stop most bots. |

### Adding a project to /work

Everything on `/work` comes from `src/data/work.js`. Add one image to `public/images/work/` and one entry to `projects`. The comment at the top of that file explains each field. `npm run test:unit` checks every entry, including that its image exists. The sample projects are marked `placeholder: true` and show a "Sample" tag until they're replaced.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the dev server |
| `npm run build` | Builds for production |
| `npm start` | Serves the production build |
| `npm run lint` | Lints with ESLint |
| `npm run test:unit` | Runs the unit tests (Vitest) |
| `npm run test:e2e` | Runs the browser and accessibility tests (Playwright) against the production build |
| `npm test` | Runs both test suites |

Before the first browser test run, install Chromium once:

```bash
npx playwright install chromium
```

Browser tests serve the production build, so build first:

```bash
npm run build && npm test
```

## Where things live

| Path | What's there |
|---|---|
| `pages/` | One file per route |
| `src/components/ui/` | The shared design system: `Page`, `Nav`, `Footer`, `Button`, `ToggleGroup`, `StretchHeadline`, `Mark` |
| `styles/ui/` | Its styles and design tokens (colors, type, spacing), loaded on every page |
| `src/fonts.js` | Fonts, loaded through `next/font` |
| `src/components/landing/` | The landing page, including the 3D scene and the activity chart |
| `src/data/studio.js` | Copy, links, stats and colors you're likely to edit |
| `src/lib/activity.js` | Data for the activity chart (sample data for now) |
| `src/data/work.js`, `public/images/work/` | Every project on `/work`, with one image each (sample projects for now) |
| `src/components/work/`, `src/lib/work.js` | The `/work` page and its filtering helpers |
| `src/components/studio/`, `src/data/credits.js` | The `/studio` page, and its talks, recognition, press and community lists |
| `src/components/start/`, `src/lib/start-*.js`, `pages/api/start.js`, `pages/api/contact.js` | The `/start` form, its rules and the API route that emails it |
| `styles/landing.scss` | Styles for the landing page's own sections |
| `src/layout/`, `public/style/`, `public/css/` | The previous theme. No page uses it anymore; `chore/remove-legacy` deletes it |
| `tests/unit/` | Unit tests |
| `tests/e2e/` | Browser tests and the accessibility scan |

## Workflow

- `main` is production. `redesign` collects the redesign until launch.
- Both branches only take pull requests. Every PR runs lint, unit tests, a build, and the browser and accessibility tests, and all four must pass before merging into `redesign`.
- When a page is redesigned, build it inside `Page` from `src/components/ui`, put its own styles under `.ca`, and add its path to `pages` in `tests/e2e/accessibility.spec.js`.
