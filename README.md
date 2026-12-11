<p align="center">
  <img src="assets/icon.svg" alt="HoYo Build Hub Icon" width="96" height="96" />
</p>

<h1 align="center">HoYo Build Hub</h1>

<p align="center">
  <strong>All-in-one desktop companion for Honkai: Star Rail, Zenless Zone Zero, and Genshin Impact</strong><br />
  Verified community build guides, recommended teams with kit-accurate substitutes, dedicated character pages with per-game themes, Enka.Network UID import, offline OCR stat capture, artifact/relic/disc roll analysis, PNG Build Summary Cards, and live <strong>B → SSS+</strong> build rating.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-v1.3.1-6366F1?style=for-the-badge" alt="Version 1.3.1" />
  <img src="https://img.shields.io/badge/Windows-10%20%2F%2011%20(x64)-0078D6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/Linux-AppImage%20(x86__64)-FCC624?style=for-the-badge&logo=linux&logoColor=black" alt="Linux AppImage" />
  <img src="https://img.shields.io/badge/Roster-290%2B%20Characters-8B5CF6?style=for-the-badge" alt="290+ Characters" />
  <img src="https://img.shields.io/badge/Prerequisites-None-22C55E?style=for-the-badge" alt="Zero Prerequisites" />
</p>

---

## What is HoYo Build Hub?

**HoYo Build Hub** is a standalone desktop application that unifies build guides, team compositions, substitutes, and personal build evaluation for all three major HoYoverse titles in a refined dark desktop workspace with **dedicated per-game themes**:

- **Honkai: Star Rail** *(Violet & Blue)* — 94 characters (Light Cones, Cavern Relics, Planar Ornaments, SPD/stat breakpoints, and endgame teams)
- **Zenless Zone Zero** *(Orange & Amber)* — 65 agents (W-Engines, 4pc + 2pc Drive Discs, Anomaly / Impact / DEF / HP / CRIT scaling, and squad synergies)
- **Genshin Impact** *(Cyan & Teal)* — 131 characters (5★ & 4★ Weapons, Artifact Sets, multi-role variants, talent priority, and Spiral Abyss teams)

![Command Center — Left Sidebar, Game Hub, Global Search & Top Rated Builds](docs/screenshots/01-home.png)

---

## How It Works

HoYo Build Hub is designed to be **self-contained, private, offline-ready, and fast**:

- **Zero Prerequisites:** Everything required to run the app — including bundled offline **Inter** and **JetBrains Mono** variable fonts — is packaged directly inside the Windows installer and the Linux AppImage. No external runtimes, accounts, or logins required.
- **Built-in In-App Auto-Updater:** Checks for new GitHub Releases silently at startup and displays an optional, non-blocking update banner. Downloads run in the background while you keep using the app, ask for manual confirmation before installing, and replace the AppImage / clean up installers cleanly with zero duplicate files.
- **Automatic Community Catalog Sync:** Ships pre-loaded with the full 290+ character roster and refreshes automatically in the background every 24 hours from verified open-source community datasets (plus an on-demand **Sync & Manage** panel whenever a new patch releases).
- **100% Local Storage & Offline Icon Cache:** Favorites, personal builds, custom guides, and downloaded game icons are cached locally on disk for instant loading and smooth offline browsing.
- **Private by Default:** Your builds stay on your machine. The only external personal request occurs when you explicitly fetch your public Character Showcase from [Enka.Network](https://enka.network).

---

## Features & How to Use

### 1. Left Sidebar Navigation & Command Center
The full-height **Left Sidebar** keeps primary views and **1-click game switching** (`Honkai: Star Rail`, `Zenless Zone Zero`, `Genshin Impact`) permanently accessible while giving the right workspace 100% of the screen — scaling smoothly from `1366×768` up to `2560×1440` ultrawide displays:
- Jump straight to **any of the 290+ characters across all three games** with the global quick-search bar (or press `/` on Home).
- Filter **Recently Viewed** and **Saved Builds Summary & Top Rated** by game (`All`, `HSR`, `ZZZ`, `Genshin`).
- Open **UID Import**, **Favorites & Ranking**, or **Sync & Manage** in a single click.

### 2. Browse & Filter the Full Roster
Inside each game catalog, filter by **name, role, weapon, set, rarity (5★/4★ or S/A-Rank), element**, sort by **Smart / A–Z / Rarity**, or toggle **Meta Guides Only**.

![Character Catalog Grid — Genshin Impact Theme](docs/screenshots/02-catalog.png)

### 3. Dedicated Character Page & Balanced 3-Column Build Guides
Click any character to open their full-width **Character Page** with adaptive per-game theming, breadcrumbs, history navigation, and sticky tabs:
- Balanced **3-column masonry Build Guide** with collapsible extra weapon lists, icons for weapons/sets/skills, conditional recommendations, and multi-role build switchers.
- Clear **Endgame Stat Targets**, **Main Stats by Slot**, **Priority Substats**, **Skill/Talent Priority**, and expandable **Mechanic Tips**.

![Dedicated Character Page — 3-Column Build Guide](docs/screenshots/03-build-guide.png)

### 4. Recommended Teams with Icons & Kit-Accurate Substitutes
Switch to **Recommended Teams** to view **Meta** and **F2P** teams for every character across all three games:
- Each slot displays the teammate's `48px` portrait, element, role, saved rank pill, and direct guide link (`↗`).
- Every teammate slot includes **kit-accurate substitutes** respecting strict kit restrictions (e.g., Nilou Bloom Hydro/Dendro-only, Chevreuse Overload Pyro/Electro-only, Skirk/Escoffier Freeze Cryo/Hydro-only, Acheron Nihility, Varka Hexerei).
- Click any slot's preview pill (e.g. `⇄ Zhongli +2`) or **`⇄ Substitutes`** to expand all clickable alternatives.

![Recommended Teams with Character Icons & Substitutes](docs/screenshots/04-teams.png)

### 5. Live Build Rating (`B → SSS+`) & PNG Summary Card Export
Open **My Build & Ranking** to evaluate your build against endgame targets in real time:
- **Unified `B → SSS+` Grade Scale** with a circular SVG rank gauge, clear **`Room to improve`** synthesis line under the verdict, 2×2 **Pillar Breakdown Cards** (`Weapon`, `Equipped Sets`, `Main Stats`, `Target Stats`), and single-color flat target comparison bars.
- **Export Build Summary Card (PNG):** Save a shareable high-res PNG card of your character, gear, stats, and rating in one click.
- **Three ways to enter your build:**
  1. **Enka.Network UID Import:** Fetch your public Showcase characters — including final stats and individual gear pieces — and re-sync saved accounts anytime from **Recent Imports**.
  2. **Local Offline OCR:** Use **Area**, **Full**, **Clipboard**, or **Upload** (or `Ctrl+V`) in the OCR bar to extract stats straight from an in-game screenshot.
  3. **Guided Manual Entry:** Edit level, constellation/eidolon/mindscape, any equippable weapon or set, quick-pick main stat chips, and final stats (accepts both `.` and `,` decimal input).

![Live Build Rating B to SSS+ — Zenless Zone Zero Theme](docs/screenshots/05-build-rating.png)

### 6. Artifacts / Relics / Drive Discs & Substat Roll Map
Open **Artifacts / Relics / Drive Discs & Substat Roll Map** to inspect piece-by-piece quality:
- **Priority Substat Rolls**, **Total Substat CRIT Value (CV)**, **Average Piece Grade**, and **Biggest Upgrade Slot**.
- **Substat Roll Distribution** highlighting **Priority** and **Minor** rolls with a collapsible **`Other stats (wasted rolls)`** drawer, paired with **Equipped Set Breakdown** (`4pc Active` / `2pc Active`) and **Where to Improve First**.
- Full **Manual Piece & Roll Editor (`Edit Relics & Rolls`)** with `1r–6r` roll steppers.

![Relics and Substat Roll Map — Honkai: Star Rail Theme](docs/screenshots/06-artifact-rolls.png)

### 7. Enka UID Import with Recent Accounts
Open **UID Import** to pull your public Showcase characters from Enka.Network and refresh any previously linked Genshin, HSR, or ZZZ account in one click from **Recent Imports**.

![Automatic UID Import & Recent Imports](docs/screenshots/07-uid-import.png)

### 8. Sync, Custom Guide Studio, Backup & In-App Updates
Open **Sync & Manage** to inspect catalog & cache stats, trigger on-demand GitHub syncs, **Export / Import** JSON backups, author or customize character guides in the 2-column **Custom Guide Studio**, or check for new app releases.

![Sync & Manage — Dataset Sync, Custom Guide Studio & App Updates](docs/screenshots/08-sync-manage.png)

---

## Installation

Download the latest release for your operating system from the **[Releases](https://github.com/pepinobottomtext/HoyoBuildHub/releases/latest)** page.

### Windows (Windows 10 / 11 — 64-bit)

1. Download **`HoYo-Build-Hub-Setup-1.3.1.exe`** from the **[Releases](https://github.com/pepinobottomtext/HoyoBuildHub/releases/latest)** page.
2. Double-click the installer to launch the setup wizard.
   - *Note:* Because this is an independent open-source app without a commercial code-signing certificate, **Windows SmartScreen** may show *"Windows protected your PC"* on first launch. Click **More info → Run anyway** to proceed.
3. Choose your preferred installation folder and finish the setup. Shortcuts are created automatically in the **Start Menu** and on the **Desktop**.
4. Launch **HoYo Build Hub** — everything works immediately with zero extra installations.

**Windows Notes:**
- **User Data Location:** `%APPDATA%\HoYo Build Hub\data` (preserved automatically across updates or uninstalls).
- **Offline OCR:** Uses Windows 10/11 built-in OCR and Snipping Tool (`Win+Shift+S`) out of the box.

---

### Linux (x86_64 — AppImage)

1. Download **`HoYo-Build-Hub-1.3.1-x86_64.AppImage`** from the **[Releases](https://github.com/pepinobottomtext/HoyoBuildHub/releases/latest)** page.
2. Make the file executable:
   - **Via File Manager:** Right-click the `.AppImage` → **Properties → Permissions** → check **Allow executing file as program**.
   - **Via Terminal:**
     ```bash
     chmod +x HoYo-Build-Hub-1.3.1-x86_64.AppImage
     ```
3. Double-click the `.AppImage` (or run `./HoYo-Build-Hub-1.3.1-x86_64.AppImage` in a terminal) to launch.
   - If you use **AppImageLauncher**, it will automatically offer to integrate the app into your desktop application menu.

**Linux Notes:**
- **Display Server:** Automatically supports both **Wayland** (Hyprland, Sway, GNOME, KDE Plasma) and **X11**.
- **FUSE:** AppImages require `fuse2` (`libfuse2` / `fuse2`). On distros without FUSE2, launch with `--appimage-extract-and-run`.
- **User Data Location:** `~/.config/hoyo-build-hub-desktop/data`.
- **Optional Screen OCR Packages:** Enka UID Import, Manual Entry, and Clipboard/File inputs work out of the box. For in-app screen-area capture & local OCR on Linux, install `tesseract`, `python-pillow`, `python-numpy`, plus `grim` & `slurp` (Hyprland/wlroots) or `spectacle` (KDE Plasma).

---

## Bundled Offline Fonts

HoYo Build Hub bundles `Inter-Variable.woff2` and `JetBrainsMono-Variable.woff2` locally in `public/fonts/` with zero CDN requests so the app renders identically offline on Windows and Linux.

To rebuild `public/fonts/Inter-Variable.woff2` from the upstream variable `Inter[opsz,wght].ttf` while preserving the variable `wght` axis and UI text symbols (`★`, `→`, `↗`, `✓`, `·`, `–`, `—`, `≤`):

```bash
pyftsubset Inter\[opsz,wght\].ttf \
  --output-file=public/fonts/Inter-Variable.woff2 \
  --flavor=woff2 \
  --layout-features='kern,liga,calt,tnum,cv05' \
  --unicodes="U+0000-00FF,U+00B7,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+2013-2014,U+20AC,U+2122,U+2190-2193,U+2197,U+2212,U+2215,U+2264-2265,U+2605-2606,U+2713,U+FEFF,U+FFFD"
```

---

## Data Sources & Credits

HoYo Build Hub aggregates open-source community data and respects all upstream platforms:

- **UID Showcase Import:** [Enka.Network](https://enka.network)
- **Genshin Impact Builds & Assets:** [Genshin Impact Helper Team](https://genshin-impact-helper-team.github.io/genshin-builds/en/) & [Project Amber](https://gi.yatta.moe)
- **Honkai: Star Rail Builds & Assets:** [Fribbels HSR Optimizer](https://github.com/fribbels/hsr-optimizer) & [StarRailRes](https://github.com/Mar-7th/StarRailRes)
- **Zenless Zone Zero Builds & Assets:** [ZZZ Optimizer](https://github.com/southxpaw/zzz.optimizer), [ZZZ Team Optimizer](https://github.com/tony-tron/zzz-team-optimizer), & [Enka API Docs](https://github.com/EnkaNetwork/API-docs)

---

## Disclaimer

HoYo Build Hub is a free, non-commercial, fan-made project and is **not** affiliated with, endorsed by, or sponsored by HoYoverse / Cognosphere. All character names, icons, and game assets belong to their respective owners.
