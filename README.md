# V Keerthi Vikram · Portfolio

Agentic and generative AI portfolio featuring Loomfield, Sift Agent, Kilo Models, and a searchable archive of public GitHub repositories.

## Local development

Requires Node.js 22.12 or later.

```sh
npm ci
npm run dev
```

## Verification

```sh
npm run check
npm run build
npm run test:e2e
```

The production build prerenders semantic HTML and hydrates the project filters and native detail dialogs. Playwright covers desktop and mobile workflows, keyboard focus, reduced motion, overflow, image loading, and axe accessibility checks. See `playwright.config.ts` for browser and server settings.

## Content

- Update `src/data/projects.ts` for project descriptions, technologies, status, and links.
- Featured project presentation lives in `src/components/SelectedWork.tsx`.
- Identity, introduction, and contact links live in `src/App.tsx`.
- Research sources and image provenance are recorded in `docs/project-research.md`.

The archive starts with the bundled snapshot and refreshes directly from [public GitHub repositories](https://api.github.com/users/vkeerthivikram/repos?per_page=100) on page load or **Sync GitHub**. No token is used. GitHub determines membership; matching entries keep their curated details and order. New repositories use GitHub metadata under Other or Forks. If a request fails or is rate-limited, the last complete list remains visible. Update `src/data/projects.ts` to curate new entries or refresh the offline fallback. Featured projects are editorial selections, independent of synchronization.

## Design

React, TypeScript, Vite, native CSS, self-hosted Geist, and Phosphor icons. The inline SVG hero follows the Alucard and Nosferatu palettes. Ballnote and Taskly screenshots and Kilo Models launch artwork appear in their project dialogs. The site uses no analytics, cookies, third-party fonts, or backend.

Design tokens and intentional refinements are documented in `docs/design/spec.md`.

## Deployment

Vercel builds with `npm run build` and serves `dist`. The repository includes explicit framework settings and basic security headers in `vercel.json`. Use the verified Vercel account/team when linking a new checkout. The prerender step uses Vercel’s `VERCEL_PROJECT_PRODUCTION_URL` to generate the canonical URL, absolute social image URL, sitemap, and robots sitemap reference automatically.
