<p align="center">
  <img src="assets/icon.svg" alt="HoYo Build Hub Icon" width="96" height="96" />
</p>

<h1 align="center">HoYo Build Hub</h1>

<p align="center">
  <strong>All-in-one desktop companion for Honkai: Star Rail, Zenless Zone Zero, and Genshin Impact</strong><br />
  Verified community build guides, recommended teams with character substitutes, dedicated character pages, Enka.Network UID import, offline OCR stat capture, artifact/relic/disc roll analysis, and live <strong>B → SSS+</strong> build rating.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Windows-10%20%2F%2011%20(x64)-0078D6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/Linux-AppImage%20(x86__64)-FCC624?style=for-the-badge&logo=linux&logoColor=black" alt="Linux AppImage" />
  <img src="https://img.shields.io/badge/Roster-290%2B%20Characters-8B5CF6?style=for-the-badge" alt="290+ Characters" />
  <img src="https://img.shields.io/badge/Prerequisites-None-22C55E?style=for-the-badge" alt="Zero Prerequisites" />
</p>

---

## What is HoYo Build Hub?

**HoYo Build Hub** is a standalone desktop application that unifies build guides, team compositions, substitutes, and personal build evaluation for all three major HoYoverse titles in a single modern, fast interface:

- **Honkai: Star Rail** — 94 characters (Light Cones, Cavern Relics, Planar Ornaments, SPD/stat breakpoints, and team comps)
- **Zenless Zone Zero** — 65 agents (W-Engines, 4pc + 2pc Drive Discs, Anomaly / Impact / DEF / HP / CRIT scaling, and squad synergies)
- **Genshin Impact** — 131 characters (5★ & 4★ Weapons, Artifact Sets, multi-role variants, talent priority, and Spiral Abyss teams)

![Home Screen — Game Hub, Global Quick-Search & Top Rated Builds](docs/screenshots/01-home.png)

---

## How It Works

HoYo Build Hub is designed to be **self-contained, private, and effortless**:

- **Zero Prerequisites:** Everything required to run the app is bundled directly inside the Windows installer and the Linux AppImage — no external runtimes, accounts, or logins required.
- **Built-in In-App Auto-Updater:** Checks for new GitHub Releases silently at startup and shows an optional, non-blocking update banner. Downloads run in the background while you continue using the app, require your manual confirmation before installing, and replace the AppImage/cleanup installers cleanly with zero duplicate files.
- **Automatic Community Catalog Sync:** Ships pre-loaded with the full 290+ character roster and refreshes automatically in the background every 24 hours from verified open-source community datasets (plus an on-demand **Sync & Manage** button whenever a new patch releases).
- **100% Local Storage & Offline Icon Cache:** Favorites, personal builds, and downloaded game icons are cached locally on disk for instant loading and smooth offline browsing.
- **Private by Default:** Your builds stay on your machine. The only external personal request occurs when you explicitly fetch your public Character Showcase from [Enka.Network](https://enka.network).

---

## Features & How to Use

### 1. Visual Game Hub & Instant Global Search
From the **Home Page**, you can:
- Jump straight to **any of the 290+ characters across all three games** using the global quick-search bar in the hero.
- Pick a title card (**Honkai: Star Rail**, **Zenless Zone Zero**, or **Genshin Impact**) to browse its complete catalog.
- Open your **Top Rated Builds** in one click or launch **Enka UID Import**, **Favorites & Ranking**, and **Sync & Backup** from the quick-action dock.

### 2. Browse & Filter the Full Roster
Inside each game catalog, filter by **name, role, weapon, set, rarity (5★/4★ or S/A-Rank), element**, or toggle **Meta Guides Only**.

![Character Catalog Grid](docs/screenshots/02-catalog.png)

### 3. Dedicated Character Page & Verified Build Guides
Click any character to open their full-width **Character Page** with smart navigation (`← Back to ...`, clickable breadcrumbs, teammate history stack, saved rank pill, and sticky tabs):
- Ranked **Best Weapons / Light Cones / W-Engines** and **Best Artifact / Relic / Drive Disc Sets** with icons, conditional options, and multi-role build switchers.
- Recommended **Main Stats**, **Substat Priority**, **Endgame Stat Targets**, **Skill/Talent Priority** with skill icons, and **Mechanic Tips**.

![Dedicated Character Page — Build Guide](docs/screenshots/03-build-guide.png)

### 4. Recommended Teams with Icons & Kit-Accurate Substitutes
Switch to **Recommended Teams** to view **Meta** and **F2P** teams for every single character across all three games:
- Each slot displays the teammate's portrait icon, name, element, and direct guide link (`↗`).
- Every teammate slot includes **kit-accurate substitutes** that respect strict team rules (e.g., Nilou Bloom Hydro/Dendro-only, Chevreuse Overload Pyro/Electro-only, Skirk/Escoffier Freeze Cryo/Hydro-only, Acheron Nihility, Varka Hexerei).
- Click any slot's preview pill (e.g. `⇄ Zhongli +2`) or the card's **`⇄ Substitutes`** button to inspect all alternatives with clickable portraits.

![Recommended Teams with Character Icons & Substitutes](docs/screenshots/04-teams.png)

### 5. Modern Live Build Rating (`B → SSS+`)
Open **My Build & Ranking (B → SSS+)** to evaluate your build against endgame targets in real time:
- **Circular SVG Rank Gauge** (`B → SSS+` + Excellence Bonus), live equipped gear preview pills, 2×2 **Pillar Breakdown Cards** (`Weapon`, `Equipped Sets`, `Main Stats`, `Target Stats`), and target comparison bars with minimum-threshold markers.
- **Quick-Pick Main Stat Chips** and live equipment icons — freely select any equippable weapon or set in the game (including off-meta builds).
- Fill in your stats in three ways:
  1. **Enka.Network UID Import:** Open **UID Import (Enka)**, choose your game, enter your public UID, and import showcased characters — including final stats and individual gear piece rolls — in one click.
  2. **Local Offline OCR:** Click **Area**, **Full**, **Clipboard**, or **Upload** (or press `Ctrl+V`) in the compact OCR toolbar to read stats straight from an in-game screenshot.
  3. **Guided Manual Entry:** Enter or fine-tune level, constellation/eidolon/mindscape, gear, main stats, and final stats directly.

![Modern Live Build Rating B to SSS+](docs/screenshots/05-build-rating.png)

### 6. Artifacts / Relics / Drive Discs & Substat Roll Map
Open the **Artifacts / Relics / Drive Discs & Substat Roll Map** tab to inspect:
- **Priority Substat Rolls**, **Total Substat CRIT Value (CV)**, **Average Piece Grade**, and your **Biggest Upgrade Slot**.
- **Substat Roll Distribution** chart breaking down priority, minor, and unused rolls across all equipped pieces.
- **Where to Improve First** actionable advice and a full **Manual Piece & Roll Editor (`Edit Artifacts & Rolls`)** with `1r–6r` steppers.

![Artifacts and Substat Roll Map](docs/screenshots/06-artifact-rolls.png)

### 7. In-App Updates, Backup & On-Demand Sync
Open **Sync & Manage** to check for app updates anytime, refresh community character datasets on demand, add custom personal guides, or **Export / Import** a JSON backup of all your favorites and builds.

---

## Installation

Download the latest release for your operating system from the **[Releases](https://github.com/pepinobottomtext/HoyoBuildHub/releases/latest)** page.

### Windows (Windows 10 / 11 — 64-bit)

1. Download **`HoYo-Build-Hub-Setup-1.1.1.exe`** from the **[Releases](https://github.com/pepinobottomtext/HoyoBuildHub/releases/latest)** page.
2. Double-click the installer to launch the setup wizard.
   - *Note:* Because this is an independent open-source app without a commercial code-signing certificate, **Windows SmartScreen** may show *"Windows protected your PC"* on first launch. Click **More info → Run anyway** to proceed.
3. Choose your preferred installation folder and finish the setup. Shortcuts are created automatically in the **Start Menu** and on the **Desktop**.
4. Launch **HoYo Build Hub** — everything works immediately with zero extra installations.

**Windows Notes:**
- **User Data Location:** `%APPDATA%\HoYo Build Hub\data` (preserved automatically across updates or uninstalls).
- **Offline OCR:** Uses Windows 10/11 built-in OCR and Snipping Tool (`Win+Shift+S`) out of the box.

---

### Linux (x86_64 — AppImage)

1. Download **`HoYo-Build-Hub-1.1.1-x86_64.AppImage`** from the **[Releases](https://github.com/pepinobottomtext/HoyoBuildHub/releases/latest)** page.
2. Make the file executable:
   - **Via File Manager:** Right-click the `.AppImage` → **Properties → Permissions** → check **Allow executing file as program**.
   - **Via Terminal:**
     ```bash
     chmod +x HoYo-Build-Hub-1.1.1-x86_64.AppImage
     ```
3. Double-click the `.AppImage` (or run `./HoYo-Build-Hub-1.1.1-x86_64.AppImage` in a terminal) to launch.
   - If you use **AppImageLauncher**, it will automatically offer to integrate the app into your desktop application menu.

**Linux Notes:**
- **Display Server:** Automatically supports both **Wayland** (Hyprland, Sway, GNOME, KDE Plasma) and **X11**.
- **FUSE:** AppImages require `fuse2` (`libfuse2` / `fuse2`). On distros without FUSE2, launch with `--appimage-extract-and-run`.
- **User Data Location:** `~/.config/hoyo-build-hub-desktop/data`.
- **Optional Screen OCR Packages:** Enka UID Import, Manual Entry, and Clipboard/File inputs work out of the box. For in-app screen-area capture & local OCR on Linux, install `tesseract`, `python-pillow`, `python-numpy`, plus `grim` & `slurp` (Hyprland/wlroots) or `spectacle` (KDE Plasma).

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
