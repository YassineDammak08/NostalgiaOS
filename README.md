# NostalgiaOS — Classic 1990s Windows & KolibriOS PC Experience

**NostalgiaOS** is a complete browser-based 1990s retro-computing desktop environment built with vanilla HTML5, CSS, modular JavaScript, and WebAssembly (`DOOM` and `3D Pinball Space Cadet`). It runs 100% client-side with **no server required** on GitHub Pages (`https://yassinedammak08.github.io/NostalgiaOS/`) as well as optionally locally on `http://localhost:3000/`.

It recreates the tactile workflow and atmosphere of using an authentic late-1990s Windows PC—from Award BIOS POST & CMOS Setup, Win98 Clouds boot splash, and Networking Logon through Win32 menu bars, common Open/Save As dialogs, hardware feedback, MS-DOS mode, Screen Savers, BSOD recovery, and classic PC games.

---

## Key Features

- **Authentic Power-On, CMOS Setup, Logon, BSOD & Real MS-DOS Mode**
  - **Award Modular BIOS v4.51PG** POST sequence with incremental 64MB memory count (`65536K OK`), IDE/CD-ROM/Sound Blaster 16 detection, POST beep, **`Del` -> Interactive Blue CMOS Setup Utility**, and **`Esc` -> Skip POST**.
  - **Windows 98 Clouds Boot Splash** & **Enter Windows Networking Password** logon dialog (`Developer`, `Administrator`, `Guest` profiles and live OS theme chooser).
  - Repository: [`https://github.com/YassineDammak08/NostalgiaOS`](https://github.com/YassineDammak08/NostalgiaOS)
  - **Shut Down Windows Dialog** (`Start -> Shut Down...`) supporting:
    - *Shut down* (`"It's now safe to turn off your computer"` + Power On button)
    - *Restart* (full BIOS POST -> Splash -> Logon reboot cycle)
    - *Restart in MS-DOS mode* (full-screen 80x25 MS-DOS shell; return seamlessly via `WIN`)
    - *Log Off* (closes active session and returns to Networking Logon)
  - **Simulated VxD Blue Screen of Death (`BSOD`)** triggered via `BSOD`/`FAULT` in MS-DOS or Task Manager (`Test VxD Fault` / ending `EXPLORER.EXE`), with press-any-key recovery back to the Desktop.

- **Authentic Multi-Era Windows Chrome, Desktop & Hardware Immersion**
  - Pixel-accurate layered 3D bevels, `16×14` SVG titlebar controls, Win32 top menu bars (`File`, `Edit`, `View`, `Help`), tabbed property sheets (`.win-tabs`), group boxes, classic Open/Save As/About modal dialogs, hourglass busy cursors, tray HDD activity LED (`#tray-hdd-led`), and a synthesized Windows system sound scheme with tray Volume Control popup.
  - **Desktop UX**: Rubber-band marquee multi-selection (`#desktop-marquee`), `#000080` icon label selection, right-click `Arrange Icons by Name`, `Empty Recycle Bin`, `New Text Document / Batch Script`, taskbar right-click window tiling (`Cascade`, `Tile Horizontally`, `Tile Vertically`), dynamic `Start -> Documents`, and **`Start -> Find -> Files or Folders...`**.
  - **Multi-Era Icon Packs & Themes**: Live-switch between **Windows 98** (37 PNGs), **Windows 95** (36 PNGs), **Windows XP** (13 Luna PNGs + `win98` fallback), and **KolibriOS** (`icons32.png` sprites & skin frames), alongside **Win98 Classic**, **Win95 Standard**, **Win3.1**, **WinXP Luna**, and **KolibriOS** themes.
  - **Idle Screen Savers & Optional CRT Mask**: *Mystify Your Mind*, *Starfield Simulation*, and *Scrolling Marquee* (`#screensaver-overlay`), plus toggleable CRT phosphor scanlines (`#crt-overlay`).

- **MS-DOS 7.10 Shell & Virtual Filesystem (`KosVFS`)**
  - Persistent drives (`C:`, `A:`, `D:`, `RECYCLE`) in `localStorage` with preloaded system configs, batch scripts, C/ASM/JS developer samples, and KolibriOS docs.
  - 50+ commands across filesystem navigation, developer tools (`CC`, `FASM`, `NODE`, `HEX`, `EDIT`), networking (`PING`, `IPCONFIG`, `TRACERT`, `NETSTAT`, `NSLOOKUP`), `*.BAT` execution, `%VAR%` expansion, `>` / `>>` redirection, and `BSOD`.

- **20 Dedicated Applications & 31 Modular Games**
  - Includes **3D Pinball Space Cadet** (WASM), **DOOM (1993 Shareware WASM)**, **Wolfenstein 3D**, **Solitaire**, **FreeCell**, **Minesweeper**, plus 25 arcade/puzzle/board classics—every app in `/apps/<id>/index.js` and every game in `/games/<id>/index.js`.

---

## Deployment & Quick Start

### GitHub Pages (Zero Server Required)
- **Live URL**: [`https://yassinedammak08.github.io/NostalgiaOS/`](https://yassinedammak08.github.io/NostalgiaOS/)
- Every URL across HTML, CSS, JS, skins, and WASM uses subpath-safe relative paths (`./` and `../`), works without a backend server (`KosVFS` & Registry run in `localStorage`), and deploys automatically on every push to `main` via [`.github/workflows/pages.yml`](.github/workflows/pages.yml).
- **One-time GitHub setup**: Open **Settings -> Pages -> Build and deployment -> Source** and select **GitHub Actions**.

### Optional Local Development Server

```bash
npm install
npm run build   # Syntax-checks server.js, app.js, core/*, all apps/*/index.js and games/*/index.js
npm start       # Serves NostalgiaOS at http://localhost:3000/
```

Open `https://yassinedammak08.github.io/NostalgiaOS/` (or `http://localhost:3000/` locally). Press **`Del`** during BIOS POST to enter CMOS Setup or **`Esc`** to jump to Logon.

---

## Folder Layout

```
NostalgiaOS/
├── .github/workflows/pages.yml # Automated static build & GitHub Pages deployment
├── .nojekyll                # Serve static HTML/JS/CSS/WASM directly without Jekyll
├── index.html               # BIOS/Splash/Logon/Shutdown/DOS/BSOD/Screensaver overlays & module manifest
├── app.js                  # Thin OS bootstrap wiring logon/power actions & boot sequence
├── server.js               # Express static & /api/system server (WASM MIME headers)
├── package.json            # start & build verification scripts
├── core/
│   ├── registry.js         # Themes, icon pack metadata, recentDocs, BIOS/CRT/screensaver settings
│   ├── vfs.js              # Virtual DOS filesystem (C:, A:, D:, RECYCLE) persisted in localStorage
│   ├── kernel.js           # BIOS + CMOS Setup, Splash, Login, BSOD, Screen Saver, HDD LED & WebAudio
│   ├── wm.js               # Window manager, menu bars, Win32 modals/file dialogs, tray volume, Start menu
│   └── desktop.js          # Draggable icons, rubber-band marquee selection & desktop context menus
├── styles/
│   ├── base.css            # 98.css 1px bevels, tabs, groupboxes, menu bars, CRT overlay, Explorer, terminal
│   ├── themes.css          # Win98, Win95, Win3.1, WinXP Luna & KolibriOS theme overrides
│   └── boot-login.css      # BIOS POST, CMOS Setup, Win98 Clouds splash, Logon, BSOD & Screen Saver
├── apps/                   # 20 dedicated application folders (each exposing index.js)
├── games/                  # 31 dedicated game folders (each exposing index.js + Space Cadet WASM)
├── assets/                 # Win95/Win98/WinXP icons, Kolibri sprites/cursors/fonts/skins, DOOM WASM, docs
└── docs/                   # Architecture, Terminal Reference, Apps/Games Catalog & Dev Guide
```

---

## Documentation Index

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — System lifecycle, core subsystems, Win32 dialog/menu framework, theming, and VFS design.
- [`docs/TERMINAL_COMMANDS.md`](docs/TERMINAL_COMMANDS.md) — Complete MS-DOS Prompt command reference, batch execution, and redirection syntax.
- [`docs/GAMES_AND_APPS.md`](docs/GAMES_AND_APPS.md) — Directory of all 20 applications, 31 games, controls, and keyboard shortcuts.
- [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) — Step-by-step guide to creating new modular apps, games, Win32 menus, and virtual files.
