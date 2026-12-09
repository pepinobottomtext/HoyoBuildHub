<p align="center">
  <img src="assets/icon.svg" alt="HoYo Build Hub Icon" width="96" height="96" />
</p>

<h1 align="center">HoYo Build Hub</h1>

<p align="center">
  <strong>All-in-one desktop companion for Honkai: Star Rail, Zenless Zone Zero, and Genshin Impact</strong><br />
  Verified community build guides, complete recommended teams, Enka.Network UID import, offline OCR stat capture, artifact/relic/disc roll analysis, and live <strong>B → SSS+</strong> build rating.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Windows-10%20%2F%2011%20(x64)-0078D6?style=for-the-badge&logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/Linux-AppImage%20(x86__64)-FCC624?style=for-the-badge&logo=linux&logoColor=black" alt="Linux AppImage" />
  <img src="https://img.shields.io/badge/Roster-290%2B%20Characters-8B5CF6?style=for-the-badge" alt="290+ Characters" />
  <img src="https://img.shields.io/badge/Prerequisites-None-22C55E?style=for-the-badge" alt="Zero Prerequisites" />
</p>

---

## What is HoYo Build Hub?

**HoYo Build Hub** is a standalone desktop application that brings together build guides, team compositions, and personal build evaluation for all three major HoYoverse titles in a single clean, fast interface:

- **Honkai: Star Rail** — 94 characters (Light Cones, Cavern Relics, Planar Ornaments, SPD/stat breakpoints, and team comps)
- **Zenless Zone Zero** — 65 agents (W-Engines, 4pc + 2pc Drive Discs, Anomaly / Impact / DEF / HP / CRIT scaling, and squad synergies)
- **Genshin Impact** — 131 characters (5★ & 4★ Weapons, Artifact Sets, multi-role variants, talent priority, and Spiral Abyss teams)

![Home Screen — Game Selection](docs/screenshots/01-home.png)

---

## How It Works

HoYo Build Hub is built to be **self-contained, private, and fast**:

- **Zero Prerequisites:** Everything required to run the app is bundled directly inside the Windows installer and the Linux AppImage — no external runtimes, accounts, or sign-ins needed.
- **Automatic Community Catalog Sync:** The character catalog ships pre-loaded out of the box and refreshes automatically in the background every 24 hours from verified open-source community datasets (plus a manual **Sync & Manage** button whenever a new patch drops).
- **100% Local Data & Offline Icon Cache:** Your favorites, personal builds, and downloaded icons are stored locally on your machine. After initial loading, icons are cached on disk for instant startup and smooth offline browsing.
- **No Cloud Tracking:** Your builds and UIDs never leave your computer except when you explicitly request your public showcase from [Enka.Network](https://enka.network).

---

## Features & How to Use

### 1. Browse Games & Search the Full Roster
Choose a game from the home screen to browse its complete character roster. Filter by **name, role, weapon, set, rarity (5★/4★ or S/A-Rank), element**, or toggle **Meta Guides Only**.

![Character Catalog Grid](docs/screenshots/02-catalog.png)

### 2. Inspect Verified Build Guides
Click any character card to open their **Build Guide**, including:
- Ranked **Best Weapons / Light Cones / W-Engines** and **Best Artifact / Relic / Drive Disc Sets** (including conditional notes and multi-build role tabs).
- Recommended **Main Stats**, **Substat Priority**, **Endgame Stat Targets**, **Skill/Talent Priority** with icons, and **Mechanic Tips**.

![Build Guide Modal](docs/screenshots/03-build-guide.png)

### 3. Explore Recommended Teams (Meta & F2P)
Switch to the **Recommended Teams** tab to view kit-accurate **Meta** and **F2P** teams for every single character in all three games. Every teammate pill is clickable (`↗`) to jump straight to that character's build guide.

![Recommended Teams Tab](docs/screenshots/04-teams.png)

### 4. Rate Your Build Live (`B → SSS+`)
Open **My Build & Ranking (B → SSS+)** to compare your own character against recommended endgame benchmarks in real time. You can freely select **any** equippable weapon or set (including off-meta builds) and fill in your stats in three ways:

1. **Enka.Network UID Import:** Open the top **UID Import (Enka)** tab, pick your game, enter your in-game UID (with your Character Showcase set to public), and import all showcased characters — including final stats and individual gear pieces — in one click.
2. **Local Offline OCR (Screen Reader):** Click **Select Screen Area**, **Full Screen**, **Read Clipboard**, or **Upload Screenshot** (or press `Ctrl+V`) to automatically read stats from an in-game screenshot.
3. **Guided Manual Entry:** Enter or tweak your level, constellation/eidolon/mindscape, weapon, sets, main stats, and final stats directly.

Click **Save Build to Favorites** to track your entire roster in **Favorites & Ranking**.

![Live Build Rating B to SSS+](docs/screenshots/05-build-rating.png)

### 5. Analyze & Edit Individual Artifact / Relic / Drive Disc Rolls
Open the **Artifacts / Relics / Drive Discs & Substat Roll Map** tab to inspect:
- **Priority Substat Rolls**, **Total Substat CRIT Value (CV)**, **Average Piece Grade**, and your **Biggest Upgrade Slot**.
- **Substat Roll Distribution** chart breaking down priority vs. unused rolls across all equipped pieces.
- **Where to Improve First** actionable recommendations.
- **Manual Piece & Roll Editor (`Edit Artifacts & Rolls`):** Add, edit, or adjust individual pieces and substat roll counts (`1r–6r` steppers) even without using Enka.Network.

![Artifacts and Substat Roll Map](docs/screenshots/06-artifact-rolls.png)

### 6. Backup & Sync Anytime
Use **Sync & Manage** in the top navigation bar to trigger an on-demand catalog sync, add custom personal guides, or **Export / Import** a JSON backup of all your favorites and builds.

---

## Installation

Download the latest release for your operating system from the **[Releases](https://github.com/marcopmartino-ved/HoyoBuildHub/releases/latest)** page.

### Windows (Windows 10 / 11 — 64-bit)

1. Download **`HoYo-Build-Hub-Setup-1.0.0.exe`** from the **[Releases](https://github.com/marcopmartino-ved/HoyoBuildHub/releases/latest)** page.
2. Double-click the installer to launch the setup wizard.
   - *Note:* Because this is an independent open-source app without a paid code-signing certificate, **Windows SmartScreen** may show *"Windows protected your PC"* on first launch. Click **More info → Run anyway** to continue.
3. Choose your preferred installation folder and complete the setup. Shortcuts are created automatically in the **Start Menu** and on the **Desktop**.
4. Launch **HoYo Build Hub** — everything works immediately with no extra installations required.

**Windows Notes:**
- **User Data Location:** `%APPDATA%\HoYo Build Hub\data` (preserved automatically if you uninstall or update).
- **Offline OCR:** Uses Windows 10/11 built-in OCR and Snipping Tool (`Win+Shift+S`) out of the box.

---

### Linux (x86_64 — AppImage)

1. Download **`HoYo-Build-Hub-1.0.0-x86_64.AppImage`** from the **[Releases](https://github.com/marcopmartino-ved/HoyoBuildHub/releases/latest)** page.
2. Make the file executable:
   - **Via File Manager:** Right-click the `.AppImage` → **Properties → Permissions** → check **Allow executing file as program**.
   - **Via Terminal:**
     ```bash
     chmod +x HoYo-Build-Hub-1.0.0-x86_64.AppImage
     ```
3. Double-click the `.AppImage` (or run `./HoYo-Build-Hub-1.0.0-x86_64.AppImage` in a terminal) to launch.
   - If you use **AppImageLauncher**, it will automatically offer to integrate the app into your desktop application menu.

**Linux Notes:**
- **Display Server:** Automatically supports both **Wayland** (Hyprland, Sway, GNOME, KDE Plasma) and **X11**.
- **FUSE:** AppImages require `fuse2` (`libfuse2` / `fuse2`). On distros without FUSE2, you can run with `--appimage-extract-and-run`.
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
