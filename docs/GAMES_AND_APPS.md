# NostalgiaOS Applications & Games Catalog

Every application lives in `apps/<id>/index.js` (`20` apps) and every game lives in `games/<id>/index.js` (`31` games). All modules register themselves via `window.RetroOS.registerApp(id, config)`.

---

## 1. Applications (`20` Modules)

| App ID | Title | Folder | Highlights |
|---|---|---|---|
| `explorer` | My Computer | `apps/explorer/` | Win32 menu bar, `MY_COMPUTER` drive view (`A:`, `C:`, `D:`), Icons & Details table views, right-click Cut/Copy/Paste/Rename/Delete/Properties |
| `terminal` | MS-DOS Prompt | `apps/terminal/` | 50+ DOS, FS, Dev & Network commands, batch execution, redirection, `COLOR`, `BSOD` trigger |
| `notepad` | Notepad | `apps/notepad/` | `File \| Edit \| Search \| Help` menu bar, common `Open...`/`Save As...` dialogs, `Find...`, `Word Wrap`, `Ln/Col` statusbar |
| `find` | Find: All Files | `apps/find/` | Wildcard filename (`*.TXT`) & file content search across `KosVFS` |
| `devstudio` | Developer Studio 98 | `apps/devstudio/` | Edit `HELLO.C`, `EXAMPLE.ASM`, `HELLO.JS`, `BUILD.BAT`; Build & Run; Hex Dump |
| `paint` | Paint | `apps/paint/` | Menu bar, 2-column toolbox (Pencil, Brush, Flood Fill, Airbrush, Line, Rect, Ellipse, Eraser) & 28-color palette |
| `calc` | Calculator | `apps/calc/` | Classic Win98 layout with colored operators, memory keys (`MC`/`MR`/`MS`/`M+`), Copy menu & keyboard shortcuts |
| `calendar` | Calendar | `apps/calendar/` | Interactive monthly calendar + system clock readout |
| `control` | Display Properties | `apps/control/` | 4-tab dialog (`Background`, `Screen Saver` w/ Preview, `Appearance & Icons`, `Settings & Monitor` w/ CRT toggle) & live CRT preview |
| `icongallery` | Windows Icon Museum | `apps/icongallery/` | Compare original `Win95`, `Win98`, `WinXP`, and `KolibriOS` icons and apply to desktop live |
| `browser` | Internet Explorer | `apps/browser/` | Retro intranet portal linking docs, Developer Studio, Games Folder & KolibriOS resources |
| `viewer` | Imaging Viewer | `apps/viewer/` | Preview all bundled retro wallpapers & artwork |
| `piano` | Sound Synth / Toy Piano | `apps/piano/` | Polyphonic WebAudio keyboard playable via mouse or `A S D F G H J K` keys |
| `democenter` | Demoscene & Screensavers | `apps/democenter/` | Canvas Plasma, Neon Spiral, 3D Cube, 3D Raytracer, Mandelbrot zoom, Conway Life, Fireworks |
| `regedit` | Registry Editor | `apps/regedit/` | Inspect & reset `RetroOS` registry keys and environment settings |
| `taskmgr` | Close Program / Task Manager | `apps/taskmgr/` | `Applications` & `Performance` CPU graph tabs, Switch/End Task, `Test VxD Fault` / `EXPLORER.EXE` BSOD trigger |
| `sysinfo` | System Properties | `apps/sysinfo/` | 4-tab property sheet (`General`, `Device Manager` hardware tree, `Hardware Profiles`, `Performance`) |
| `run` | Run... (`Alt+R`) | `apps/run/` | Launch any app ID, VFS file, or alias (`pinball`, `doom`, `cmd`, `sol`, `winmine`) with classic error dialog |
| `games_explorer` | Games (`C:\GAMES`) | `apps/games_explorer/` | Categorized launcher for all 31 built-in games |
| `shutdown_dialog` | Shut Down Windows | `apps/shutdown_dialog/` | Choose *Shut down*, *Restart*, *Restart in MS-DOS mode*, or *Log Off* |

---

## 2. Games (`31` Modular Folders in `/games/`)

### Highlighted 3D & Windows Classics (`6`)
| Game ID | Title | Folder | Controls |
|---|---|---|---|
| `pinball` | **3D Pinball Space Cadet** (WASM) | `games/pinball/` | Click **Start** in game, then `Z` (Left Flipper), `C` / `/` (Right Flipper), `Space` (Launch), `X` (Tilt), `R` (Restart), `T` (Audio) |
| `doom` | **DOOM (1993 Shareware WASM)** | `games/doom/` | Arrows/WASD Move, `Ctrl`/Click Fire, `Space`/`E` Open, `1-7` Weapons, `Esc` Menu |
| `wolf3d` | **Wolfenstein 3D Raycaster** | `games/wolf3d/` | Arrow keys / `WASD` Move & Turn, `Space` Fire, `E` Open Door |
| `solitaire` | **Solitaire (Klondike)** | `games/solitaire/` | Draw stock cards, click/drag cards to tableau & 4 suit foundations |
| `freecell` | **FreeCell** | `games/freecell/` | Move cards across 4 free cells, 8 tableau columns, and 4 suit foundations |
| `minesweeper` | **Minesweeper** | `games/minesweeper/` | Left click reveal, Right click flag mine, choose Beginner/Intermediate/Expert |

### Arcade Classics (`11`)
- `snake` — Snake (Arrow keys / WASD, persistent high score)
- `tetris` — Tetris (`←/→` move, `↑` rotate, `↓` soft drop, `Space` hard drop)
- `flappy` — Floppy Bird (`Space` or Click to flap)
- `dino` — Dino Run (`Space` / `↑` / Click to jump)
- `invaders` — Space Invaders (`←/→` move, `Space` shoot)
- `tanks` — Tank Arena (Arrow keys drive, `Space` fire)
- `pong` — Pong vs CPU (Mouse or `↑/↓`)
- `arkanoid` — Arkanoid brick breaker (Mouse or `←/→`)
- `xonix` — Xonix territory carve (Arrow keys, reach 75% to win)
- `redsquare` — Red Square survival (Mouse drag red square away from blue blocks)
- `seawar` — Sea War battleship grid (Turn-based naval salvo vs CPU)

### Puzzle & Strategy Board Games (`14`)
- `g2048` — 2048 tile merge (`WASD` / Arrow keys)
- `sudoku` — Sudoku 9x9 generator & validator
- `puzzle15` — Classic 15 sliding tiles
- `floodit` — 12x12 color Flood-It within 22 moves
- `lights` — 5x5 Lights Out toggle logic
- `clicks` — Clickomania collapsing color blocks
- `pipes` — Rotate pipes to connect source to drain
- `lines` — Color Lines match-4 board puzzle
- `memory` — KolibriOS `icons32.png` card matching game
- `connect4` — Connect 4 vs CPU
- `reversi` — Reversi / Othello with valid move hints & greedy CPU
- `gomoku` — Five-in-a-row on 13x13 board
- `checkers` — Red vs Black Checkers with jump captures
- `chess` — Interactive 8x8 Chess board with Unicode glyphs
