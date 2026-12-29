# Changelog

All notable changes to **HoYo Build Hub** are documented in this file.

## [Unreleased]

### Reliability & Data Safety
- **Offline Crash:** An unreachable character or equipment icon no longer terminates the local server.
- **Catalog Preserved on Failed Sync:** When a data source is unreachable, the previously synced roster, equipment, and guides are kept instead of being replaced with empty data.
- **User Data Protection:** Unreadable user data is never silently reset: the original file is kept as `user-data.recovered-<timestamp>.json` and the app shows a notice. Overlapping saves no longer overwrite each other.
- **Validated Input:** Builds, custom guides, and JSON backups are validated before being stored; an invalid backup is rejected as a whole and leaves the current data unchanged.

### Usability & Accessibility
- **Delete Confirmation:** Deleting a build now asks for confirmation, and the character header and tab show the updated rank right away.
- **Unsaved Changes Warning:** Leaving a character with unsaved build or gear edits asks whether to discard them.
- **Custom Guide Studio:** Guides now have their own main stats, substats, and stat targets for each game. They can be edited and deleted, and saving a guide for a character already in the catalog customizes that character instead of adding a duplicate.
- **Rank Scale:** Added the missing `B+` step.
- **Windows OCR:** The recognized text is shown again in *My Build & Ranking*.
- **Keyboard & Screen Readers:** Character cards, equipment pickers, and the element filter work from the keyboard; form fields have labels.
- **Contrast & Motion:** Improved the contrast of secondary text and primary buttons, and animations follow the system reduced-motion preference.

### Security
- **Verified Updates:** Downloaded updates are checked against the SHA-256 checksum published by GitHub, both after the download and right before installing. A file that does not match is deleted, and a release without a checksum can only be downloaded manually.
- **Update Errors:** A failed update download is always reported, and a disk write error no longer interrupts the app.
- **Electron 45:** The desktop app moves from Electron 35 to 45, removing its known vulnerabilities.
- **Local API Protection:** The local server only accepts requests from the app itself, blocking cross-site requests and DNS rebinding.
- **Image Proxy:** SVG and non-image responses are no longer served from the app origin.

### Development
- Added automated tests (`npm test`, no extra dependencies).
- Split `public/app.js` into focused modules under `public/js/` and moved the download helpers repeated across the sync modules to `server/source_helpers.js`, with no change in behavior.
- Added a GitHub Actions workflow that runs the tests and builds the Linux and Windows packages.
- `npm run build:linux` no longer ends with an error after creating the AppImage.

## [1.3.2] - 2026-12-12

### New Features
- **Equipment Hover Tooltips (All 3 Games):** Hovering over any weapon (*Weapons*, *Light Cones*, *W-Engines*) or gear set (*Artifacts*, *Cavern Relics*, *Planar Ornaments*, *Drive Discs*) across *Build Guide*, *My Build & Ranking*, *Relics / Substat Roll Map*, *Catalog*, *Favorites*, and *Command Center* now displays a theme-aware desktop tooltip with max-level stats (Lv.90 / Lv.80 / Lv.60), passive descriptions (`R1` / `S1` / `O1`), and `2pc` / `4pc` set bonuses (including composite `2pc + 2pc` combos).
- **Local Disk Caching & Sync Enrichment:** Added `GET /api/equipment-detail` backed by `server/equipment_info.js` with persistent local caching (`equipment-details.json`) and automatic enrichment during catalog sync for instant offline tooltips.

## [1.3.1] - 2026-12-11

### UI / UX Polish & Fixes
- **Command Center Featured Meta Counts:** Fixed per-game filter pill counts (`All / HSR / ZZZ / Genshin`) in the *Featured Meta Characters* panel when the user has no rated builds yet, deriving counts directly from the featured roster list so `All` matches the exact number of displayed cards.
- **Neutral Unrated Build State:** Added a presentation-only unrated state in *My Build & Ranking*, *Favorites*, *Command Center*, *Catalog*, *Teams*, and the character header so empty builds show `—` / *Not rated yet*, a neutral score ring (`--border-strong`), no highlighted chip on the `B → SSS+` scale, and neutral pillar cards instead of a misleading `B · 0/100` grade. Scoring algorithms remain untouched.
- **Clearer Numeric Placeholders:** Prefixed all numeric input placeholders (key scored stats, optional stats, level/constellation/refinement, and piece editor values) with `e.g.` and softened `::placeholder` contrast (`color-mix(in srgb, var(--muted) 55%, transparent)`).
- **UID Import Layout & Supported Games:** Aligned top card heights with `align-items: stretch`, removed the duplicated Showcase tip on the empty Recent Imports card in favor of 3 numbered setup steps, and added a full-width *Supported Games* section with clickable HSR / ZZZ / Genshin tiles in canonical game accents.
- **Consistent Icons & Expanded Offline Font Subset:** Introduced a reusable Lucide-style inline SVG `icon(name)` helper for UI arrows, external links, checkmarks, stars, and close icons; rebuilt `public/fonts/Inter-Variable.woff2` with `pyftsubset` to natively include `★`, `→`, `↗`, `✓`, `·`, `–`, `—`, and `≤` while preserving the variable `wght` axis.
- **Favorites Polish:** Unified empty `—` KPI alignment across *Account Average* and *Highest Ranked* via `.kpi-value-empty`, replaced the `⌕` glyph with the Lucide search SVG, moved unrated row hints left-aligned under role/element as `"No build yet"`, and applied the neutral `.badge-unrated` style.
- **100% Tokenized Transparencies:** Replaced all hardcoded `rgba(...)` transparencies outside `:root` with semantic design tokens and `color-mix(in srgb, ...)` — including theme-reactive `body` radial gradients using `--theme-accent` and `--theme-accent-2` (`0` remaining `rgba(` outside `:root`).
- **Intuitive Traffic-Light Stat Bars:** Replaced confusing blue/amber/purple stat status colors in *My Build & Ranking* (and PNG Build Card export) with a theme-independent traffic-light scale across all 3 games: **Red** (`Low` / `< min`), **Yellow** (`Good` / `min–ideal`), **Green** (`Ideal` / `≥ ideal`), and **Striped Amber** (`Overcap`), complete with a compact legend (`Low · Good · Ideal · Min`) and sharper `Min` threshold tick.

## [1.3.0] - 2026-12-11

### Design System & Desktop UI Refactor
- Left desktop sidebar navigation with canonical game badges (`HSR`, `ZZZ`, `GI`) and full-width left-aligned workspace layout up to `1600px` (`2560px` high-DPI scaling).
- Bundled offline variable fonts (`Inter` and `JetBrains Mono`), strict 8-step typography scale, `tabular-nums`, normalized dot-decimal formatting, and zero `font-weight: 900`.
- Unified grade progression palette (`--grade-b` through `--grade-sssplus`), semantic status colors, standardized `36px` / `30px` button variants, uniform border radii, and zero static inline `style="..."` in `app.js`.
- Dense view hierarchy upgrades: collapsible *Unused* substat rolls on *Relics & Substat Roll Map*, single rating focal point on *My Build & Ranking*, actionable *Room to improve* summary line, stat-tile grid with `formatBytes` on *Sync & Manage*, and clean `dev build` version display.
