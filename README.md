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
| `styles/landing.scss` | Styles for the landing page's own sections |
| `src/layout/`, `public/style/`, `public/css/` | The previous theme, still used by About, Portfolio and Founder until they're redesigned |
| `tests/unit/` | Unit tests |
| `tests/e2e/` | Browser tests and the accessibility scan |

## Workflow

- `main` is production. `redesign` collects the redesign until launch.
- Both branches only take pull requests. Every PR runs lint, unit tests, a build, and the browser and accessibility tests, and all four must pass before merging into `redesign`.
- When a page is redesigned, build it inside `Page` from `src/components/ui`, put its own styles under `.ca`, and add its path to `pages` in `tests/e2e/accessibility.spec.js`.
