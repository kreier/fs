# AGENTS.md

Instructions for AI coding agents working in the `kreier/fs` repository.

## Purpose

This repository supports **meetings for field service** with:
- A leading scripture (from the *New World Translation of the Holy Scriptures* — NWT)
- A few short, encouraging comments
- **Three** practical questions for the audience
- Multi-language support: **English (`en`, primary)**, **German (`de`)**, and **Vietnamese (`vi`)**
- A mobile-first, installable, offline-capable PWA deployed to both `https://kreier.github.io/fs/` and `https://kreier-fs.web.app/`

## Architectural & Content Rules

1. **Read the ADRs first**: Check `docs/adr/` before making structural, hosting, or data-format changes. Add a new ADR if you introduce a significant architectural decision.
2. **NWT Translation & Terminology** (see `docs/adr/0005-nwt-terminology-and-theocratic-style.md`):
   - **English (`en`)**: Use *New World Translation of the Holy Scriptures* (2013 revision). Use "Jehovah", "Kingdom", "good news", "field ministry" / "ministry", "householder", "publisher", "disciple", "meeting for field service".
   - **German (`de`)**: Use *Neue-Welt-Übersetzung der Heiligen Schrift* (2018 revision). Use "Jehova", "Königreich", "gute Botschaft", "Predigtdienst", "Wohnungsinhaber", "Verkündiger", "Jünger", "Zusammenkunft für den Predigtdienst".
   - **Vietnamese (`vi`)**: Use *Kinh Thánh — Bản dịch Thế Giới Mới*. Use "Đức Giê-hô-va", "Nước Trời", "tin mừng", "thánh chức" / "rao giảng", "chủ nhà", "người công bố", "môn đồ", "buổi nhóm rao giảng".
3. **Three Questions Rule**: Every scripture entry MUST have **exactly 3** audience questions in every language (`en`, `de`, `vi`). Keep questions concise, encouraging, and focused on practical application in the field ministry.
4. **Keep Languages & Bundle Synced**:
   - Edit source files in `content/scriptures/*.json` and `content/i18n/*.json`.
   - Always run `npm run build` (`node scripts/build-data.mjs`) to regenerate `public/data/bundle.json`.
   - Always run `npm test` (`node scripts/validate.mjs && node --test`) before finishing.
5. **Dual-Hosting Path Discipline**:
   - All URLs in `public/` MUST be relative (`./styles.css`, `./app.js`, `./data/bundle.json`, `./manifest.webmanifest`) so the app works identically at `https://kreier.github.io/fs/` (subpath) and `https://kreier-fs.web.app/` (root). Never use root-relative `/...` paths in `public/`.
6. **Offline-First & Dark/Light Mode**:
   - Any new static asset added to `public/` must be listed in `public/sw.js` `PRECACHE_ASSETS`.
   - Any new UI styles must use CSS custom properties from `:root` / `[data-theme="dark"]` in `public/styles.css`.

## Adding a New Scripture Entry

1. Create `content/scriptures/<NN>-<book-chapter-verse>.json` following `content/schema.json`.
2. Author `en` first, then translate accurately into `de` and `vi` using NWT wording and terminology.
3. Run `npm run build && npm test`.
