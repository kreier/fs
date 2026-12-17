# 2. Static zero-build PWA with dual hosting (GitHub Pages & Firebase)

Date: 2026-12-17

## Status

Accepted

## Context

The application must be mobile-friendly, installable as a PWA, and deployed identically to:
1. GitHub Pages at `https://kreier.github.io/fs/` (served under the `/fs/` subpath)
2. Firebase Hosting at `https://kreier-fs.web.app/` (served at the root `/`)

Using a heavy bundler or root-relative `/assets/...` paths often breaks subpath deployments on GitHub Pages unless separate builds are maintained.

## Decision

- The deployable web app lives in `public/` using standard HTML5, CSS3 (with CSS custom properties for dark/light themes), and vanilla ES modules (`app.js`), with no runtime framework dependencies.
- All asset references in `public/index.html`, `public/manifest.webmanifest`, `public/app.js`, and `public/sw.js` use **relative paths** (`./...`).
- `manifest.webmanifest` sets `"start_url": "./"` and `"scope": "./"`.
- Both GitHub Actions workflows (`.github/workflows/deploy-pages.yml` and `.github/workflows/deploy-firebase.yml`) deploy the exact same `public/` directory.

## Consequences

- A single `public/` artifact works identically on `kreier.github.io/fs`, `kreier-fs.web.app`, and `localhost`.
- Fast load times, minimal bundle size, and straightforward offline caching.
- Contributors must avoid root-relative `/...` URLs in `public/`.
