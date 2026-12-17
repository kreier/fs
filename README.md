# fs — Field Service Meeting Helper

A mobile-first, installable, offline-capable Progressive Web App (PWA) to support meetings for field service with:
- A leading scripture (*New World Translation of the Holy Scriptures* — NWT)
- Short, encouraging comments
- **Three** practical questions for the audience
- Multi-language support: **English (`en`, primary)**, **German (`de`)**, and **Vietnamese (`vi`)**
- **Light & Dark mode** (auto-detected with manual toggle)
- **Offline-first & synced** content and portable progress backup

## Live Deployments

- GitHub Pages: `https://kreier.github.io/fs/`
- Firebase Hosting: `https://kreier-fs.web.app/`

Both targets serve the exact same static `public/` directory using relative paths (see [ADR 0002](docs/adr/0002-static-pwa-dual-hosting.md)).

## Repository Structure

- `AGENTS.md` — Agentic guidelines, NWT terminology rules, and authoring workflow
- `docs/adr/` — Architecture Decision Records ([index](docs/adr/README.md))
- `content/scriptures/` — Individual JSON files for each scripture discussion (10 starter scriptures included)
- `content/i18n/` — UI translations (`en.json`, `de.json`, `vi.json`)
- `scripts/build-data.mjs` — Compiles `content/` into `public/data/bundle.json`
- `scripts/validate.mjs` — Validates schema, 3-language parity, 3 questions per entry, NWT terminology, and bundle sync
- `public/` — Deployable static PWA (`index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`, `data/bundle.json`)
- `tests/` — Automated checks (`node --test`)

## Local Development

```bash
# Build synced data bundle from content/
npm run build

# Validate content, NWT terminology, and run tests
npm test

# Preview locally
npm run serve
```

## Firebase Deployment Setup

1. Ensure the `FIREBASE_SERVICE_ACCOUNT_KREIER_FS` secret is added to the GitHub repository secrets.
2. Or deploy manually with the Firebase CLI:
   ```bash
   npm run build && npm test && firebase deploy --only hosting
   ```
