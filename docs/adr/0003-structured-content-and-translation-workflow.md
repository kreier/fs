# 3. Structured JSON content per scripture and agentic multi-language workflow

Date: 2026-12-17

## Status

Accepted

## Context

The repository holds field service meeting discussions in three languages: English (`en`, primary), German (`de`), and Vietnamese (`vi`). Each entry has a leading scripture, short encouraging comments, and exactly three audience questions. Both humans and AI agents need to add, translate, and validate entries reliably.

## Decision

- Store each scripture discussion as an individual JSON file in `content/scriptures/<NN>-<slug>.json`, validated against `content/schema.json`.
- Store UI translations in `content/i18n/{en,de,vi}.json`.
- A build script (`scripts/build-data.mjs`) compiles all scripture files and UI translations into `public/data/bundle.json` with a deterministic content hash (`version`).
- A validation script (`scripts/validate.mjs`) enforces schema compliance, presence of all three languages (`en`, `de`, `vi`), exactly three questions per entry, NWT terminology checks, and bundle freshness.

## Consequences

- Individual JSON files avoid merge conflicts and make agentic authoring/translation atomic.
- The frontend fetches a single `bundle.json` file, minimizing HTTP requests and simplifying offline caching.
- CI (`validate.yml`) catches missing translations or stale `bundle.json` before deployment.
