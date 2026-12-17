# 4. Offline-first caching, content sync, and portable local state

Date: 2026-12-17

## Status

Accepted

## Context

Field service meetings often take place in Kingdom Halls, homes, or outdoor meeting points with limited or no cellular connectivity. Users install the app on mobile devices and expect:
1. Reliable offline access to all scriptures, comments, and questions in all three languages.
2. Automatic synchronization when online so new or updated scriptures appear without manual reinstalling.
3. Preservation of user preferences (language, dark/light theme, discussed/completed checkmarks, personal notes) across sessions and optionally across devices.

## Decision

- **Service Worker (`public/sw.js`)**: Precaches the app shell and `public/data/bundle.json` on install. Uses a network-first-with-cache-fallback strategy for `data/bundle.json` (so online users always get the latest synced content and offline users get the cached bundle) and cache-first-with-background-update for static shell assets.
- **Content Sync**: `bundle.json` includes a `version` hash. When the app detects a newer `version` on fetch, it updates local cache and notifies the user with a non-intrusive "Updated" indicator.
- **Local State & Portable Sync**: User progress (discussed scriptures, favorites, personal notes, theme, language) is stored in `localStorage` and can be exported/imported as a compact JSON sync code or file, keeping the app 100% functional offline without requiring user accounts or backend authentication.

## Consequences

- Full offline capability on iOS and Android PWAs.
- Zero-config sync between GitHub Pages and Firebase Hosting deployments since both serve the same `bundle.json`.
- If cloud user-account sync is desired later, a Firebase Firestore adapter can be layered onto the existing state store without breaking offline-first behavior.
