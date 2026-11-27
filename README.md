# portfolio

Source of [jongaius.github.io](https://jongaius.github.io/) — Vite, React 19, TypeScript, SCSS modules, GSAP, Lenis, framer-motion.

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm check        # types + lint (oxlint) + formatting (Prettier)
pnpm build        # → dist/
```

## Structure

```
src/
├── main.tsx            bootstrap: fonts, global styles, router
├── app/                App (providers) and Shell (persistent chrome + animated routes)
├── pages/              one folder per route, mirroring the URLs — a screen and its private pieces
│   ├── home/  who-am-i/  papers/  not-found/
│   └── works/          the jksh terminal  →  ai/  web-app/ (jvim)  ui-ux/ (jigma)  draft/ (jiro)
├── features/           domain building blocks shared by several pages
│   ├── terminal/       TermBar, TermTree, Prompt, CRT transitions, ASCII rendering
│   ├── app-window/     MacWindow, DualBack, useAppWindow (zoom, minimise, exit)
│   ├── navigation/     orchestrated links, curtain, back button, locks, page-turn transition
│   └── accessibility/  menu and preferences (hand, motion, text size, cursor)
├── components/         generic UI, no domain knowledge — one folder per component
├── content/            the site's content as typed data (projects, papers, works)
├── lib/                GSAP setup, smooth scrolling (Lenis), theme
└── styles/             design tokens, mixins, global styles
```

Rules of thumb:

- dependencies point one way: `pages → features → components · lib · content` — never back;
- a file used by a single page lives in that page's folder;
- imports are absolute from `src/` with the `@/` alias, relative only inside a folder.

## Deployment

Every push to `main` runs `pnpm check`, builds the site and publishes it to the `JonGaius/jongaius.github.io` repository ([workflow](.github/workflows/deploy.yml)). The jBrain pages hosted there — `/jbrain/` and `/confidentialite.html` — are kept as they are.

One-time setup: a repository secret `PAGES_DEPLOY_TOKEN`, a fine-grained personal access token with **Contents: Read and write** on `JonGaius/jongaius.github.io` only.
