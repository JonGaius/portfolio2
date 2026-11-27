# portfolio

Source of [jongaius.github.io](https://jongaius.github.io/) — Vite, React, TypeScript, SCSS, GSAP, Lenis, framer-motion.

```bash
pnpm install
pnpm dev       # http://localhost:5173
pnpm build     # → dist/
```

## Deployment

Every push to `main` builds the site and publishes it to the `JonGaius/jongaius.github.io` repository ([workflow](.github/workflows/deploy.yml)). The jBrain pages hosted there — `/jbrain/` and `/confidentialite.html` — are kept as they are.

One-time setup: a repository secret `PAGES_DEPLOY_TOKEN`, a fine-grained personal access token with **Contents: Read and write** on `JonGaius/jongaius.github.io` only.
