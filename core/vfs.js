(() => {
    const VFS_KEY = 'retro_os_vfs_v2';

    const DEFAULT_FILES = {
        'C:/AUTOEXEC.BAT': `@ECHO OFF
PROMPT $P$G
SET PATH=C:\\WINDOWS;C:\\WINDOWS\\COMMAND;C:\\DEV\\BIN;C:\\GAMES
ECHO NostalgiaOS Developer Workstation Initialized.
ECHO Type HELP for DOS commands or WIN to start Desktop.
`,
        'C:/CONFIG.SYS': `DEVICE=C:\\WINDOWS\\HIMEM.SYS
DEVICE=C:\\WINDOWS\\EMM386.EXE RAM
DOS=HIGH,UMB
FILES=40
BUFFERS=20
`,
        'C:/README.TXT': `====================================================================
NOSTALGIAOS — 1990s DEVELOPER WORKSTATION & GAME ENVIRONMENT
====================================================================
Welcome to NostalgiaOS!

Explore:
  * Desktop Icons   : Original icons from Windows 95, 98, XP & KolibriOS
  * MS-DOS Prompt   : C:\\> shell with 45+ commands, batch files & utilities
  * 3D Pinball      : Classic Windows Space Cadet Pinball (WASM)
  * DOOM & Wolf3D   : Full 1993 DOOM (WASM) + Wolfenstein 3D Raycaster
  * Solitaire/Mines : Classic Windows cards & puzzle suite (31 games total)
  * Control Panel   : Switch Themes (Win3.1/95/98/XP/KolibriOS) & Icons
  * Developer Studio: Edit C, FASM assembly & inspect Hex dumps

Tip: Try Start -> Shut Down -> Restart in MS-DOS mode, then type WIN!
====================================================================`,
        'C:/WINDOWS/WIN.INI': `[windows]
load=systray.exe
run=
NullPort=None

[Desktop]
Wallpaper=Win98 Clouds.png
TileWallpaper=0
IconSpacing=75
`,
        'C:/WINDOWS/SYSTEM.INI': `[boot]
shell=explorer.exe
system.drv=system.drv
drivers=mmsystem.dll
display.drv=vga.drv

[386Enh]
Paging=on
`,
        'C:/WINDOWS/HOSTS': `127.0.0.1       localhost
127.0.0.1       pentium-ii.local
192.168.1.1     gateway.lan
`,
        'C:/DEV/HELLO.C': `#include <stdio.h>

int main(void) {
    printf("Hello from 1998 Turbo C / DJGPP!\\n");
    for (int i = 1; i <= 5; i++) {
        printf("Loop step %d/5\\n", i);
    }
    return 0;
}
`,
        'C:/DEV/HELLO.JS': `// Executable inside RetroOS MS-DOS Prompt via: node C:\\DEV\\HELLO.JS
const now = new Date().toISOString();
console.log("RetroOS JS Script Runner @ " + now);
console.log("2^10 =", Math.pow(2, 10));
`,
        'C:/DEV/BUILD.BAT': `@ECHO OFF
ECHO Building C:\\DEV\\HELLO.C...
CC C:\\DEV\\HELLO.C
ECHO Running build verification...
VER
ECHO Build complete!
`,
        'C:/DEV/NOTES.TXT': `1998 Developer Log
------------------
- Sound Blaster 16 IRQ 5 DMA 1 configured cleanly.
- 64 MB SDRAM detected in BIOS POST.
- Need to beat high score in 3D Pinball Space Cadet tonight!
`,
    };

    const REMOTE_DOCS = {
        'C:/DEV/EXAMPLE.ASM': '/assets/docs/example.asm',
        'C:/WINDOWS/WELCOME.HTM': '/assets/docs/welcome.htm',
        'C:/WINDOWS/DOCS/CREDITS.TXT': '/assets/docs/Credits.txt',
        'C:/WINDOWS/DOCS/HOT_KEYS.TXT': '/assets/docs/Hot_Keys.txt',
        'C:/WINDOWS/DOCS/INSTALL.TXT': '/assets/docs/Install.txt',
        'C:/WINDOWS/DOCS/COPYING.TXT': '/assets/docs/Copying.txt',
    };

    const APP_FILES = {
        'C:/WINDOWS/EXPLORER.EXE': 'explorer',
        'C:/WINDOWS/NOTEPAD.EXE': 'notepad',
        'C:/WINDOWS/MSPAINT.EXE': 'paint',
        'C:/WINDOWS/CALC.EXE': 'calc',
        'C:/WINDOWS/REGEDIT.EXE': 'regedit',
        'C:/WINDOWS/TASKMGR.EXE': 'taskmgr',
        'C:/WINDOWS/CONTROL.EXE': 'control',
        'C:/WINDOWS/COMMAND.COM': 'terminal',
        'C:/WINDOWS/WINVER.EXE': 'sysinfo',
        'C:/GAMES/PINBALL.EXE': 'pinball',
        'C:/GAMES/DOOM.EXE': 'doom',
        'C:/GAMES/WOLF3D.EXE': 'wolf3d',
        'C:/GAMES/SOL.EXE': 'solitaire',
        'C:/GAMES/FREECELL.EXE': 'freecell',
        'C:/GAMES/WINMINE.EXE': 'minesweeper',
        'C:/GAMES/TETRIS.EXE': 'tetris',
        'C:/GAMES/SNAKE.EXE': 'snake',
        'C:/GAMES/2048.EXE': 'g2048',
        'C:/DEV/IDE.EXE': 'devstudio',
    };

    const EXTRA_DIRS = [
        'C:',
        'C:/WINDOWS',
        'C:/WINDOWS/COMMAND',
        'C:/WINDOWS/SYSTEM32',
        'C:/WINDOWS/TEMP',
        'C:/WINDOWS/DOCS',
        'C:/DEV',
        'C:/DEV/BIN',
        'C:/GAMES',
        'C:/MY DOCUMENTS',
        'A:',
        'D:',
        'D:/GAMES',
    ];

    let customFiles = {};
    let extraCreatedDirs = [];
    let recycled = [];

    function load() {
        try {
            const raw = localStorage.getItem(VFS_KEY);
            if (raw) {
                const p = JSON.parse(raw);
                customFiles = p.files || {};
                extraCreatedDirs = p.dirs || [];
                recycled = p.recycled || [];
            }
        } catch {}
    }

    function save() {
        try {
            localStorage.setItem(VFS_KEY, JSON.stringify({ files: customFiles, dirs: extraCreatedDirs, recycled }));
        } catch {}
    }

    load();
    const remoteCache = new Map();

    // Normalize both "C:\WINDOWS\System" and "/windows/system" -> "C:/WINDOWS/SYSTEM"
    function normalize(inputPath) {
        if (!inputPath) return 'C:';
        let p = String(inputPath).trim().replace(/\\/g, '/');
        if (p === '/') return 'C:';
        if (p.startsWith('/')) p = 'C:' + p;
        const m = p.match(/^([a-zA-Z]):(.*)$/);
        let drive = 'C:';
        let rest = p;
        if (m) {
            drive = m[1].toUpperCase() + ':';
            rest = m[2];
        }
        const parts = rest.split('/');
        const stack = [];
        for (const seg of parts) {
            if (!seg || seg === '.') continue;
            if (seg === '..') stack.pop();
            else stack.push(seg.toUpperCase());
        }
        return stack.length ? `${drive}/${stack.join('/')}` : drive;
    }

    function resolve(cwd, target) {
        if (!target) return normalize(cwd || 'C:');
        const clean = String(target).trim().replace(/\\/g, '/');
        if (/^[a-zA-Z]:/.test(clean) || clean.startsWith('/')) {
            return normalize(clean);
        }
        return normalize((cwd || 'C:') + '/' + clean);
    }

    function toDosPath(normPath) {
        const n = normalize(normPath);
        return n.includes('/') ? n.replace(/\//g, '\\') : n + '\\';
    }

    function getAllPaths() {
        const set = new Set([...EXTRA_DIRS, ...extraCreatedDirs]);
        Object.keys(DEFAULT_FILES).forEach((k) => set.add(k));
        Object.keys(REMOTE_DOCS).forEach((k) => set.add(k));
        Object.keys(APP_FILES).forEach((k) => set.add(k));
        Object.keys(customFiles).forEach((k) => {
            if (customFiles[k] === null) set.delete(k);
            else set.add(k);
        });
        return Array.from(set);
    }

    function isDir(path) {
        const n = normalize(path);
        if (/^[A-Z]:$/.test(n)) return true;
        if (EXTRA_DIRS.includes(n) || extraCreatedDirs.includes(n)) return true;
        const prefix = n + '/';
        return getAllPaths().some((p) => p.startsWith(prefix));
    }

    function exists(path) {
        const n = normalize(path);
        return isDir(n) || getAllPaths().includes(n);
    }

    function list(dirPath) {
        const n = normalize(dirPath);
        const prefix = n + '/';
        const map = new Map();

        for (const p of getAllPaths()) {
            if (!p.startsWith(prefix) || p === n) continue;
            const rest = p.slice(prefix.length);
            const slash = rest.indexOf('/');
            const name = slash === -1 ? rest : rest.slice(0, slash);
            if (!name) continue;
            const fullPath = `${n}/${name}`;
            const dir = slash !== -1 || isDir(fullPath);

            if (!map.has(name) || dir) {
                const appId = APP_FILES[fullPath] || null;
                let winIcon = dir ? 'folder' : 'file';
                if (!dir) {
                    if (appId) winIcon = window.RetroOS?.getApp(appId)?.winIcon || 'run';
                    else if (name.endsWith('.C') || name.endsWith('.ASM') || name.endsWith('.JS')) winIcon = 'wordpad';
                    else if (name.endsWith('.BAT') || name.endsWith('.SYS')) winIcon = 'msdos';
                    else if (name.endsWith('.INI') || name.endsWith('.TXT')) winIcon = 'notepad';
                    else if (name.endsWith('.HTM')) winIcon = 'ie';
                }
                const rawText = customFiles[fullPath] ?? DEFAULT_FILES[fullPath];
                map.set(name, {
                    name,
                    path: fullPath,
                    dosPath: toDosPath(fullPath),
                    isDir: dir,
                    app: appId,
                    winIcon,
                    size: dir ? 0 : appId ? 49152 : (rawText ? rawText.length : 2048),
                    mtime: '12-05-98  09:30a',
                });
            }
        }

        return Array.from(map.values()).sort((a, b) => {
            if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
            return a.name.localeCompare(b.name);
        });
    }

    async function read(filePath) {
        const n = normalize(filePath);
        if (n in customFiles) return customFiles[n];
        if (n in DEFAULT_FILES) return DEFAULT_FILES[n];
        if (n in REMOTE_DOCS) {
            if (remoteCache.has(n)) return remoteCache.get(n);
            const r = await fetch(REMOTE_DOCS[n]);
            if (!r.ok) return null;
            const txt = await r.text();
            remoteCache.set(n, txt);
            return txt;
        }
        return null;
    }

    function write(filePath, content) {
        const n = normalize(filePath);
        customFiles[n] = String(content);
        save();
        return n;
    }

    function mkdir(dirPath) {
        const n = normalize(dirPath);
        if (!extraCreatedDirs.includes(n)) {
            extraCreatedDirs.push(n);
            save();
        }
        return n;
    }

    function remove(filePath, permanent = false) {
        const n = normalize(filePath);
        if (isDir(n)) {
            const idx = extraCreatedDirs.indexOf(n);
            if (idx !== -1) extraCreatedDirs.splice(idx, 1);
        } else {
            const old = customFiles[n] ?? DEFAULT_FILES[n] ?? '';
            if (!permanent) recycled.push({ path: n, content: old, deletedAt: Date.now() });
            customFiles[n] = null;
        }
        save();
    }

    function getRecycleBin() {
        return recycled;
    }

    function emptyRecycleBin() {
        recycled = [];
        save();
    }

    function restoreRecycled(index) {
        const item = recycled[index];
        if (!item) return;
        customFiles[item.path] = item.content;
        recycled.splice(index, 1);
        save();
    }

    window.KosVFS = {
        normalize,
        resolve,
        toDosPath,
        isDir,
        exists,
        list,
        read,
        write,
        mkdir,
        remove,
        getRecycleBin,
        emptyRecycleBin,
        restoreRecycled,
        APP_FILES,
    };
})();
