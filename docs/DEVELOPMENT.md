# NostalgiaOS Development Guide

This document explains how to extend **NostalgiaOS** with new applications, games, Win32 menus, virtual files, and visual themes while keeping the codebase modular and syntax-checked.

---

## 1. Adding a New Application or Game

1. Create a folder under `apps/<your_app>/index.js` or `games/<your_game>/index.js`.
2. Wrap your module in an IIFE `(() => { ... })();` and call `window.RetroOS.registerApp(id, config)`:

```javascript
(() => {
    window.RetroOS.registerApp('myapp', {
        title: 'My 1998 Utility',
        winIcon: 'notepad',      // Key in /assets/icons/<pack>/<key>.png
        kolibriIcon: 9,          // Vertical index in /assets/icons/icons32.png
        surface: 'flush',        // 'flush' (flex column, 0px padding) | 'dark' | omit for default
        width: 480,
        height: 360,
        x: 180,
        y: 80,
        render(body, winCtx, params) {
            body.innerHTML = `
                <div id="ma-menu"></div>
                <div style="padding:12px;">Hello, ${window.RetroKernel.getUser()}!</div>
            `;

            // Attach an authentic Win32 top Menu Bar
            winCtx.wm.attachMenuBar(body.querySelector('#ma-menu'), [
                {
                    label: 'File',
                    items: [
                        { label: 'Open...', shortcut: 'Ctrl+O', action: async () => {
                            const f = await winCtx.wm.openFileDialog('C:/MY DOCUMENTS');
                            if (f) await winCtx.wm.alert({ title: 'Opened', message: f });
                        } },
                        { sep: true },
                        { label: 'Exit', action: () => winCtx.close() },
                    ],
                },
                {
                    label: 'Help',
                    items: [{ label: 'About MyApp', action: () => winCtx.wm.showAbout('My 1998 Utility') }],
                },
            ]);

            const onKey = (e) => {
                if (!winCtx.isFocused()) return;
                // Handle keyboard shortcuts only when focused
            };
            window.addEventListener('keydown', onKey);
            winCtx.onClose(() => window.removeEventListener('keydown', onKey));
        },
    });
})();
```

3. Add `<script src="/apps/myapp/index.js"></script>` (or `/games/mygame/index.js`) to `index.html` right before `<script src="/app.js"></script>`.
4. Optionally register shortcuts in:
   - `DESKTOP_LIST` in `core/desktop.js`
   - `MENU` in `core/wm.js` (`renderStartMenu()`)
   - `CATEGORIES` in `apps/games_explorer/index.js` (for games)
5. Verify syntax across the entire tree:
   ```bash
   npm run build
   ```

---

## 2. Window Context (`winCtx`) & `RetroWM` Helpers

| Member | Purpose |
|---|---|
| `winCtx.id` | App identifier (`string`) |
| `winCtx.close()` | Programmatically close this window |
| `winCtx.isFocused()` | Returns `true` when this window holds focus and is not minimized |
| `winCtx.onClose(fn)` | Registers cleanup executed on window close or session logoff |
| `winCtx.setTitle(str)` | Updates titlebar text and taskbar tab label dynamically |
| `winCtx.wm.attachMenuBar(host, menus)` | Mounts classic hover-switching Win32 dropdown menus |
| `winCtx.wm.alert / confirm / promptDialog` | Async modal Win32 dialogs (`#modal-layer`) with system chime cues |
| `winCtx.wm.openFileDialog / saveFileDialog` | Common file browser dialogs backed by `KosVFS` |
| `winCtx.wm.showAbout / showFileProperties` | Classic About box & MS-DOS File Properties sheet |

---

## 3. Working with `KosVFS` & `RetroKernel`

```javascript
// Filesystem operations
const path = window.KosVFS.resolve('C:/DEV', 'notes.txt'); // -> "C:/DEV/NOTES.TXT"
const content = await window.KosVFS.read(path);
window.KosVFS.write('C:/MY DOCUMENTS/OUTPUT.TXT', 'Hello 1998!');
const dosPath = window.KosVFS.toDosPath('C:/MY DOCUMENTS/OUTPUT.TXT');

// Hardware audio & state cues
window.RetroKernel.setBusy(250);      // Hourglass cursor + HDD LED blink
window.RetroKernel.playErrorChord();  // Synthesized Win98 Critical Stop
```

---

## 4. UI Styling Primitives (`styles/base.css` & `styles/themes.css`)

Use shared CSS primitives so every window inherits **Win98**, **Win95**, **Win3.1**, **WinXP Luna**, and **KolibriOS** theming automatically:
- `.window-bevel`, `.retro-btn`, `.default-btn`, `.inset-bevel`, `.retro-panel`
- `.win-tabs`, `.win-tab`, `.win-tab-body`, `.win-groupbox`
- `.win-menubar`, `.app-toolbar`, `.app-statusbar`
- `.retro-input`, `.retro-select`, `.dos-terminal`, `.dos-output`

---

## 5. Verification Checklist

1. Run `npm run build` — validates syntax with `node --check` on `server.js`, `app.js`, all `core/*.js`, `apps/*/index.js`, and `games/*/index.js`.
2. Run `npm start` and test `http://localhost:3000/` in a browser confirming **zero** console errors and **zero** HTTP 404s.
