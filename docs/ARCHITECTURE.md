# NostalgiaOS Architecture Guide

NostalgiaOS follows a layered browser architecture separating **hardware/kernel lifecycle**, **virtual storage**, **window management & Win32 UI primitives**, **theming**, and **independent app/game plugins**.

---

## 1. Module Dependency Graph

```
index.html
 ├── styles/ (base.css, themes.css, boot-login.css)
 ├── core/registry.js   -> window.RetroOS      (state, themes, icon packs, BIOS/SS prefs, app registry)
 ├── core/vfs.js        -> window.KosVFS       (C:, A:, D:, RECYCLE, remote /assets/docs)
 ├── core/kernel.js     -> window.RetroKernel  (BIOS, CMOS Setup, Splash, Login, BSOD, Screen Saver, audio)
 ├── core/wm.js         -> window.RetroWM      (windows, menu bars, common dialogs, tiling, tray, Start)
 ├── core/desktop.js    -> window.RetroDesktop (icons, marquee drag-select, context menus)
 ├── apps/*/index.js    -> 20 modules calling window.RetroOS.registerApp(...)
 ├── games/*/index.js   -> 31 modules calling window.RetroOS.registerApp(...)
 └── app.js             -> binds form/power buttons -> RetroWM.init() -> startBootSequence()
```

---

## 2. Core Subsystems

### `core/registry.js` (`window.RetroOS`)
Persists OS preferences in `localStorage['retro_os_registry_v1']`:
- **Themes (`THEMES`)**: `win98` (Classic), `win95` (Standard), `win31` (Program Manager), `winxp` (Luna), `kolibri` (Shkvorka & skin frames).
- **Icon Packs (`ICON_PACKS`)**:
  - `win98`: `/assets/icons/win98/*.png` (37 icons)
  - `win95`: `/assets/icons/win95/*.png` (36 icons; falls back cleanly for `windows.png`)
  - `winxp`: `/assets/icons/winxp/*.png` (13 icons, falling back cleanly to `win98/*.png`)
  - `kolibri`: CSS sprites using `/assets/icons/icons32.png` and `/assets/icons/icons18.png`
- **Accounts (`USERS`)**: `Developer`, `Administrator`, and `Guest`.
- **Workstation Preferences**: `soundEnabled`, `volume`, `crtMode`, `screenSaver` (`mystify` | `starfield` | `marquee` | `none`), `screenSaverMinutes`, `recentDocs` (for `Start -> Documents`), `bios` (`quickPost`, `bootOrder`, `soundBlaster`), `desktopPositions`, and `env`.

### `core/vfs.js` (`window.KosVFS`)
Simulates DOS/Windows drives persisted under `localStorage['retro_os_vfs_v2']`:
- **Normalization**: Resolves `C:\Dev\hello.c` and relative paths (`..\readme.txt`) to uppercase normalized keys (`C:/DEV/HELLO.C`).
- **Preloaded Files (`DEFAULT_FILES`)**: `AUTOEXEC.BAT`, `CONFIG.SYS`, `README.TXT`, `WINDOWS/WIN.INI`, `WINDOWS/SYSTEM.INI`, `WINDOWS/HOSTS`, `DEV/HELLO.C`, `DEV/HELLO.JS`, `DEV/BUILD.BAT`, and `DEV/NOTES.TXT`.
- **Remote Lazy Docs (`REMOTE_DOCS`)**: Fetches `/assets/docs/*` (`EXAMPLE.ASM`, `WELCOME.HTM`, `CREDITS.TXT`, `HOT_KEYS.TXT`, `INSTALL.TXT`, `COPYING.TXT`).
- **Executable Stubs (`APP_FILES`)**: Maps `C:/WINDOWS/*.EXE`, `C:/GAMES/*.EXE`, and `C:/DEV/IDE.EXE` to GUI app IDs.
- **Recycle Bin**: Soft-deleted items move to `recycled`, updating desktop Recycle Bin icon state (`recycle_empty` vs `recycle_full`), supporting restore in Explorer and `Empty Recycle Bin`.

### `core/kernel.js` (`window.RetroKernel`)
Drives the OS state machine (`boot` -> `setup` -> `login` -> `desktop` / `dos` / `bsod` / `screensaver` / `halted`):
1. **BIOS POST & CMOS Setup**: `startBootSequence(fast)` runs the 64MB memory count and hardware scan; pressing `Del` (or `CMOS Setup`) opens interactive blue Award CMOS Setup (`openBiosSetup`), while `Esc`/`Enter` skips straight to splash/logon.
2. **Splash & Logon**: `splash-overlay` displays full-screen Win98 Clouds splash, transitioning to Networking Logon (`login(username, themeId)`), playing `playStartupChime()`, pulsing `setBusy()`, updating labels, and launching `sysinfo`.
3. **Hardware Audio & Indicators**: WebAudio synthesizer scaled by `state.volume` (`playPostBeep`, `playErrorChord`, `playExclaim`, `playMenuClick`, `playMinMax`, `playFloppySeek`) plus `#tray-hdd-led` blink (`blinkDisk()`) and `#crt-overlay` toggle (`applyCRT()`).
4. **BSOD & Idle Screen Saver**: `triggerBSOD(faultMsg)` renders an interactive VxD exception screen with press-any-key recovery; `startScreenSaver(kind)` runs 60fps Canvas `Mystify`, `Starfield`, or `Marquee` animations on idle or via Display Properties Preview.
5. **Logoff, Restart, Shutdown & Real MS-DOS Mode**: Full session transitions including full-screen DOS mode (`#dos-mode-overlay`) returning cleanly with `WIN`.

### `core/wm.js` (`window.RetroWM`)
Manages Win32 windows, menus, dialogs, taskbar, and Start Menu:
- **Window Management**: Focus stacking, dragging, 5-edge resize handles, maximize/restore/minimize, `cascadeWindows()`, `tileWindows('horizontal' | 'vertical')`, and right-click taskbar menu.
- **Win32 UI Primitives**: `attachMenuBar(container, menus)` with hover menu switching, plus async modal dialogs (`alert`, `confirm`, `promptDialog`, `showAbout`, `openFileDialog`, `saveFileDialog`, `showFileProperties`).
- **Start Menu & Tray**: Hover/click submenus, dynamic `Documents` history, `Find -> Files or Folders...`, tray speaker volume slider (`#tray-volume-popup`), HDD LED, pack switcher badge (`W98`/`W95`/`WXP`/`KOS`), CPU bar, and clock tooltip.
- **Global Shortcuts**: `Alt+F4` (close), `Ctrl+Alt+Del` (Task Manager), `Alt+R` (Run), `Alt+D` (Minimize All).

### `core/desktop.js` (`window.RetroDesktop`)
- Renders 16 desktop shortcuts with persisted coordinates, crisp navy label highlighting (`selected`), and **rubber-band marquee box selection** (`#desktop-marquee`) on empty wallpaper drags.
- Desktop & icon context menus (`Arrange Icons by Name`, `Refresh`, `New Text Document`, `New Batch Script (.BAT)`, `Empty Recycle Bin`, direct icon-version toggles, and `Display Properties`).

---

## 3. Static GitHub Pages Hosting & Optional Local Server

- **Static Mode (GitHub Pages — No Server Required)**:
  - All URLs across [index.html](../index.html), CSS (`../assets/...`), JS (`assets/...`), `skins.json` bitmap normalization, and WASM (`assets/games/doom.wasm`, `games/pinball/3DPinballSpaceCadet.htm`) are subpath-safe relative paths so NostalgiaOS works cleanly under `https://yassinedammak08.github.io/NostalgiaOS/`.
  - `window.RetroOS.fetchSystemInfo()` detects static hosts (`*.github.io`, `file:`, etc.) without making `/api/system` requests, keeping browser DevTools free of 404 errors.
  - [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) + [`.nojekyll`](../.nojekyll) automate verification (`npm run build`) and deployment on push to `main`.
- **Optional Local Express Server (`server.js`)**:
  - Listens on `process.env.PORT || process.env.INNER_OS_PORT || 3000`, sets `Content-Type: application/wasm` for `.wasm`, and exposes `GET /api/system` for `SYSINFO` and `System Properties`.
