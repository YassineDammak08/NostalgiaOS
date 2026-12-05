<div align="center">

<img src="assets/icons/win98/windows.png" width="64" height="64" alt="NostalgiaOS Logo" />

# NostalgiaOS

**An authentic 1990s Windows & KolibriOS PC workstation in your browser — no server required.**

[![Launch NostalgiaOS](https://img.shields.io/badge/%E2%96%B6_Launch_NostalgiaOS-Live_on_GitHub_Pages-008080?style=for-the-badge)](https://yassinedammak08.github.io/NostalgiaOS/)
[![Deploy to GitHub Pages](https://github.com/YassineDammak08/NostalgiaOS/actions/workflows/pages.yml/badge.svg)](https://github.com/YassineDammak08/NostalgiaOS/actions/workflows/pages.yml)

![Tech Stack](https://img.shields.io/badge/Vanilla_JS-ES_%2F_DOM-f7df1e?style=flat-square&logo=javascript&logoColor=000)
![WebAssembly](https://img.shields.io/badge/WebAssembly-DOOM_%26_Space_Cadet_Pinball-654ff0?style=flat-square&logo=webassembly&logoColor=fff)
![Apps & Games](https://img.shields.io/badge/Modules-20_Apps_%E2%80%A2_31_Games-000080?style=flat-square)
![Serverless](https://img.shields.io/badge/Hosting-100%25_Static_Client--Side-2ea44f?style=flat-square)

[**Live Demo**](https://yassinedammak08.github.io/NostalgiaOS/) · [**Architecture**](docs/ARCHITECTURE.md) · [**Apps & Games**](docs/GAMES_AND_APPS.md) · [**MS-DOS Commands**](docs/TERMINAL_COMMANDS.md) · [**Development Guide**](docs/DEVELOPMENT.md)

</div>

---

> [!TIP]
> **Try it instantly:** Open **[https://yassinedammak08.github.io/NostalgiaOS/](https://yassinedammak08.github.io/NostalgiaOS/)** in any modern desktop browser. Press **`Del`** during the BIOS POST screen to inspect the CMOS Setup Utility, or press **`Esc`** to jump directly to the Windows Networking Logon.

## Overview

**NostalgiaOS** recreates the complete end-to-end experience of operating a classic late-1990s PC rather than merely imitating its surface visuals. Every subsystem—from Award BIOS memory counting, Windows 98 Clouds boot splash, and multi-user logon to Win32 menu bars, common Open/Save As dialogs, real MS-DOS mode, idle Screen Savers, VxD Blue Screens, and WebAssembly games—runs 100% locally in your browser with persistent storage in `localStorage`.

---

## Core Experience & Features

| Pillar | What's Implemented |
|---|---|
| **Hardware & Boot Lifecycle** | Award Modular BIOS v4.51PG POST (`65536K OK`, IDE/CD-ROM/Sound Blaster 16 scan), interactive blue **CMOS Setup (`Del`)**, Windows 98 Clouds splash, Windows Networking Logon (`Developer`, `Administrator`, `Guest`), **Restart in MS-DOS mode** (`WIN` to return), classic **Shut Down** halt screen, and **VxD BSOD (`BSOD`)** with press-any-key recovery. |
| **Pixel-Accurate Desktop & Shell** | Layered 1px 3D bevels, `16×14` SVG window buttons, Win32 menu bars & dropdowns, modal dialogs (`Open`, `Save As`, `About`, `File Properties`), rubber-band marquee desktop selection, right-click taskbar window tiling (`Cascade`, `Tile Horizontally`, `Tile Vertically`), dynamic `Start → Documents`, and `Start → Find → Files or Folders...`. |
| **Multi-Era Themes & Icons** | Switch themes live across **Windows 98 Classic**, **Windows 95 Standard**, **Windows 3.1**, **Windows XP Luna**, and **KolibriOS** (`/assets/skins/skins.json`), paired with authentic **Win98** (`37` PNGs), **Win95** (`36` PNGs), **WinXP** (`13` Luna PNGs), and **KolibriOS** sprite icon packs. |
| **Audio, CRT & Screen Savers** | Synthesized WebAudio system sounds (startup/logoff chords, POST beep, menu click, minimize/maximize swoop, floppy seek, critical error) controlled via the tray speaker popup, tray HDD activity LED, busy hourglass cursor, optional **CRT phosphor scanlines**, and **Mystify / Starfield / Marquee** Screen Savers. |
| **MS-DOS 7.10 Shell & `KosVFS`** | Persistent virtual drives (`C:`, `A:`, `D:`, `RECYCLE`) with preloaded `AUTOEXEC.BAT`, `CONFIG.SYS`, C/ASM/JS samples, and 50+ commands (`DIR`, `TREE`, `FIND`, `CC`, `FASM`, `NODE`, `HEX`, `PING`, `IPCONFIG`, `TRACERT`, `NETSTAT`, `BSOD`), `*.BAT` scripts, `%VAR%` expansion, and `>`/`>>` redirection. |
| **20 Apps & 31 Modular Games** | Each application (`/apps/<id>/index.js`) and game (`/games/<id>/index.js`) is isolated in its own directory, including **3D Pinball Space Cadet (WASM)**, **DOOM 1993 Shareware (WASM)**, **Wolfenstein 3D**, **Solitaire**, **FreeCell**, and **Minesweeper**. |

---

## System Lifecycle Flow

```mermaid
flowchart LR
    Boot["Award BIOS POST (Esc Skip / Del CMOS Setup)"] --> Splash["Windows 98 Clouds Splash"]
    Splash --> Login["Windows Networking Logon"]
    Login --> Desktop["NostalgiaOS Desktop Shell"]
    Desktop -->|"Start -> Shut Down"| Dialog["Shut Down Windows"]
    Dialog -->|"Log Off"| Login
    Dialog -->|"Restart"| Boot
    Dialog -->|"MS-DOS Mode"| DOS["Full-Screen MS-DOS (WIN to Return)"]
    DOS -->|"WIN / EXIT"| Desktop
    Dialog -->|"Shut Down"| Halt["Safe to Turn Off (+ Power On)"]
    Desktop -->|"Idle / VxD Fault"| Extra["Screen Saver / BSOD (Key to Recover)"]
    Extra --> Desktop
```

---

## Applications & Games Suite

<details open>
<summary><strong>20 Built-in Applications (<code>apps/&lt;id&gt;/index.js</code>)</strong></summary>

| Category | Applications |
|---|---|
| **System & Files** | `explorer` (My Computer w/ Icons & Details views), `terminal` (MS-DOS Prompt), `find` (Find: All Files), `sysinfo` (4-tab System Properties & Device Manager), `taskmgr` (Close Program & CPU graph), `regedit` (Registry Editor), `run` (`Alt+R`), `shutdown_dialog` |
| **Productivity & Dev** | `notepad` (Win32 menus & common Open/Save As dialogs), `devstudio` (C / FASM / JS editor, runner & hex dump), `paint` (Flood Fill, Airbrush, shapes & 28-color palette), `calc` (Win98 standard calculator w/ memory keys), `browser` (Internet Explorer portal) |
| **Personalization & Media** | `control` (4-tab Display Properties w/ live CRT monitor & Screen Saver preview), `icongallery` (Win95/Win98/WinXP/KolibriOS Icon Museum), `viewer` (Wallpaper Viewer), `piano` (WebAudio Toy Synth), `democenter` (Plasma, Spiral, 3D Cube, Raytracer, Mandelbrot, Life, Fireworks), `calendar`, `games_explorer` |

</details>

<details>
<summary><strong>31 Modular Games (<code>games/&lt;id&gt;/index.js</code>)</strong></summary>

- **3D & Flagship Classics (6)**: **3D Pinball Space Cadet** (`pinball`, WASM), **DOOM 1993** (`doom`, WASM), **Wolfenstein 3D** (`wolf3d`), **Solitaire** (`solitaire`), **FreeCell** (`freecell`), **Minesweeper** (`minesweeper`).
- **Arcade Action (11)**: `snake`, `tetris`, `flappy`, `dino`, `invaders`, `tanks`, `pong`, `arkanoid`, `xonix`, `redsquare`, `seawar`.
- **Puzzle & Strategy (14)**: `g2048`, `sudoku`, `puzzle15`, `floodit`, `lights`, `clicks`, `pipes`, `lines`, `memory`, `connect4`, `reversi`, `gomoku`, `checkers`, `chess`.

</details>

---

## Essential Shortcuts & Commands

| Context | Shortcut / Command | Action |
|---|---|---|
| **BIOS POST** | `Del` / `Esc` | Enter interactive blue **CMOS Setup** / Skip directly to Logon |
| **Desktop** | `Alt + F4` / `Alt + D` | Close focused window / Minimize all windows |
| **Desktop** | `Alt + R` / `Ctrl + Alt + Del` | Open **Run...** dialog / **Task Manager** |
| **MS-DOS Shell** | `HELP` · `SYSINFO` · `CC` · `BSOD` | Print commands · System report · Compile C · Simulated VxD BSOD |
| **Real MS-DOS Mode** | `WIN` | Exit fullscreen DOS mode back to the Windows Desktop |
| **3D Pinball** | `Space` · `Z` · `C` or `/` · `X` | Launch plunger · Left flipper · Right flipper · Nudge / Tilt |
| **DOOM (1993)** | `WASD`/Arrows · `Ctrl`/Click · `Space`/`E` | Move · Fire · Open doors |

---

## Project Architecture & Local Setup

Every asset URL uses subpath-safe relative paths (`./` and `../`) so the site runs identically on **`https://yassinedammak08.github.io/NostalgiaOS/`** and on a local HTTP server.

### GitHub Pages Auto-Deploy
Pushes to `main` automatically run syntax checks and deploy the static bundle via [`.github/workflows/pages.yml`](.github/workflows/pages.yml). In repository settings, **Settings → Pages → Source** should be set to **GitHub Actions**.

### Optional Local Server

```bash
git clone https://github.com/YassineDammak08/NostalgiaOS.git
cd NostalgiaOS
npm install
npm run build   # Validates syntax across all 58 JS modules via node --check
npm start       # Serves locally at http://localhost:3000/
```

<details>
<summary><strong>Directory Structure</strong></summary>

```text
NostalgiaOS/
├── .github/workflows/pages.yml # Automated syntax check & GitHub Pages deployment
├── .nojekyll                   # Bypass Jekyll processing for static assets & dotfiles
├── index.html                  # Overlays, desktop shell & modular script manifest
├── app.js                      # OS bootstrap wiring logon, power controls & boot sequence
├── server.js                   # Optional Express static + /api/system server (WASM MIME)
├── package.json                # start & 58-module syntax build scripts
├── core/                       # registry.js, vfs.js, kernel.js, wm.js, desktop.js
├── styles/                     # base.css, themes.css, boot-login.css
├── apps/                       # 20 independent application folders (each with index.js)
├── games/                      # 31 independent game folders (including Space Cadet WASM)
├── assets/                     # Win95/Win98/WinXP icons, Kolibri skins/cursors/fonts, DOOM WASM
└── docs/                       # Architecture, CLI, Apps/Games Catalog & Development guides
```

</details>

---

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Core kernel state machine, Win32 dialogs/menu bars, VFS, theming & GitHub Pages hosting.
- [`docs/GAMES_AND_APPS.md`](docs/GAMES_AND_APPS.md) — Full directory and controls for all 20 applications and 31 games.
- [`docs/TERMINAL_COMMANDS.md`](docs/TERMINAL_COMMANDS.md) — Complete MS-DOS 7.10 shell reference, batch scripts, and output redirection.
- [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) — Guide to building new modular apps/games and integrating with `RetroOS` / `RetroWM`.
