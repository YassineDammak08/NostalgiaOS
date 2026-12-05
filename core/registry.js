(() => {
    const REGISTRY_KEY = 'retro_os_registry_v1';

    const ICON_PACKS = {
        win98: { label: 'Windows 98', base: 'assets/icons/win98' },
        win95: { label: 'Windows 95', base: 'assets/icons/win95' },
        winxp: { label: 'Windows XP', base: 'assets/icons/winxp' },
        kolibri: { label: 'KolibriOS', base: 'kolibri' },
    };

    const THEMES = [
        { id: 'win98', name: 'Windows 98 Classic', iconPack: 'win98', defaultWallpaper: 'Win95 Teal.png', wallpaperMode: 'tile' },
        { id: 'win95', name: 'Windows 95 Standard', iconPack: 'win95', defaultWallpaper: 'Win95 Teal.png', wallpaperMode: 'tile' },
        { id: 'win31', name: 'Windows 3.1 Program Mgr', iconPack: 'win95', defaultWallpaper: 'Win95 Bubbles.png', wallpaperMode: 'tile' },
        { id: 'winxp', name: 'Windows XP Luna', iconPack: 'winxp', defaultWallpaper: 'Win98 Clouds.png', wallpaperMode: 'cover' },
        { id: 'kolibri', name: 'KolibriOS (Shkvorka)', iconPack: 'kolibri', defaultWallpaper: 'T_Home.png', wallpaperMode: 'cover' },
    ];

    const WALLPAPERS = [
        { file: 'Win95 Teal.png', label: 'Windows 95/98 Teal', mode: 'tile', author: 'Microsoft Classic' },
        { file: 'Win98 Clouds.png', label: 'Windows 98 Clouds', mode: 'cover', author: 'Retro Canvas' },
        { file: 'Win95 Bubbles.png', label: 'Windows 95 Bubbles', mode: 'tile', author: 'Retro Canvas' },
        { file: 'T_Home.png', label: 'KolibriOS Home', mode: 'cover', author: 'Rand & Robyn Miller' },
        { file: 'Free Yourself.jpg', label: 'Free Yourself', mode: 'cover', author: 'Jonathan Besler' },
        { file: 'KolibriOS Tan.jpg', label: 'KolibriOS Tan', mode: 'cover', author: 'Viktorya Sidorova' },
        { file: 'T_Brick_house_islands.png', label: 'Brick House Islands', mode: 'cover', author: 'Mrmo Tarius' },
        { file: 'In the wind.png', label: 'In the Wind', mode: 'cover', author: 'Hai Minh' },
        { file: 'T_Grass.png', label: 'Grass (Tile)', mode: 'tile', author: 'Dusty' },
        { file: 'T_Rug.png', label: 'Rug (Tile)', mode: 'tile', author: 'Dusty' },
        { file: 'T_Dashed_squares.png', label: 'Dashed Squares', mode: 'tile', author: 'KolibriOS' },
        { file: 'T_Small_dots.png', label: 'Small Dots', mode: 'tile', author: 'KolibriOS' },
    ];

    const USERS = [
        { username: 'Developer', fullName: '90s Systems Developer', role: 'Administrator', avatar: 'users' },
        { username: 'Administrator', fullName: 'System Administrator', role: 'Admin', avatar: 'keys' },
        { username: 'Guest', fullName: 'Guest User', role: 'Standard', avatar: 'my_computer' },
    ];

    const DEFAULT_STATE = {
        theme: 'win98',
        iconPack: 'win98',
        kolibriSkin: 'shkvorka',
        wallpaper: 'Win98 Clouds.png',
        wallpaperMode: 'cover',
        soundEnabled: true,
        volume: 0.75,
        crtMode: false,
        screenSaver: 'mystify',
        screenSaverMinutes: 5,
        singleClickIcons: false,
        lastUser: 'Developer',
        skipBoot: false,
        desktopPositions: {},
        recentDocs: ['C:/README.TXT', 'C:/DEV/HELLO.C', 'C:/AUTOEXEC.BAT'],
        bios: { quickPost: false, bootOrder: 'C, A, CDROM', soundBlaster: true },
        env: {
            OS: 'NostalgiaOS 98 (Build 1998)',
            PATH: 'C:\\WINDOWS;C:\\WINDOWS\\COMMAND;C:\\DEV\\BIN;C:\\GAMES',
            PROMPT: '$P$G',
            TEMP: 'C:\\WINDOWS\\TEMP',
            COMPUTERNAME: 'PENTIUM-II',
        },
    };

    let state = loadState();
    const apps = {};
    const kolibriSkins = [];

    function loadState() {
        try {
            const raw = localStorage.getItem(REGISTRY_KEY);
            if (!raw) return structuredClone(DEFAULT_STATE);
            const parsed = JSON.parse(raw);
            return {
                ...structuredClone(DEFAULT_STATE),
                ...parsed,
                env: { ...DEFAULT_STATE.env, ...(parsed.env || {}) },
                desktopPositions: { ...(parsed.desktopPositions || {}) },
                bios: { ...DEFAULT_STATE.bios, ...(parsed.bios || {}) },
                recentDocs: Array.isArray(parsed.recentDocs) ? parsed.recentDocs : [...DEFAULT_STATE.recentDocs],
            };
        } catch {
            return structuredClone(DEFAULT_STATE);
        }
    }

    function saveState() {
        try {
            localStorage.setItem(REGISTRY_KEY, JSON.stringify(state));
        } catch {
            // ignore quota errors
        }
    }

    function registerApp(id, def) {
        apps[id] = { id, ...def };
    }

    // Fallback map from logical Windows icon key -> KolibriOS sprite index and vice versa
    const KOLIBRI_FALLBACK = {
        my_computer: 7,
        network: 33,
        recycle_empty: 8,
        recycle_full: 8,
        folder: 0,
        explorer: 3,
        msdos: 1,
        notepad: 9,
        wordpad: 58,
        paint: 15,
        calc: 4,
        ie: 125,
        control_panel: 6,
        regedit: 80,
        taskmgr: 37,
        solitaire: 68,
        minesweeper: 14,
        freecell: 68,
        pinball: 49,
        games: 35,
        help: 92,
        calendar: 52,
        search: 49,
        themes: 62,
        users: 85,
        keys: 79,
        shutdown: 76,
        windows: 49,
        disk_c: 50,
        floppy: 3,
        cdrom: 51,
        briefcase: 8,
        desktop: 61,
        file: 95,
        music: 22,
        viewer: 70,
        run: 53,
    };

    const XP_HAS = new Set([
        'my_computer', 'network', 'pinball', 'minesweeper', 'freecell', 'games',
        'users', 'control_panel', 'themes', 'ie', 'viewer', 'music', 'folder',
    ]);

    function getIconUrl(winIconKey = 'file', kolibriIdx = 2) {
        const pack = state.iconPack || 'win98';
        if (pack === 'kolibri') return null; // sprite mode
        if (pack === 'winxp') {
            if (XP_HAS.has(winIconKey)) return `assets/icons/winxp/${winIconKey}.png`;
            return `assets/icons/win98/${winIconKey}.png`;
        }
        if (pack === 'win95' && winIconKey === 'windows') {
            return `assets/icons/win98/windows.png`;
        }
        return `assets/icons/${pack}/${winIconKey}.png`;
    }

    function renderIconHtml(winIconKey = 'file', kolibriIdx = 2, size = 32) {
        const pack = state.iconPack || 'win98';
        if (pack === 'kolibri') {
            if (size <= 18) {
                return `<span class="kos-icon32-sm" style="background-position:0 -${kolibriIdx * 16}px;"></span>`;
            }
            return `<span class="kos-icon32" style="background-position:0 -${kolibriIdx * 32}px;"></span>`;
        }
        const url = getIconUrl(winIconKey, kolibriIdx);
        return `<img class="win-icon-img" src="${url}" width="${size}" height="${size}" alt="" draggable="false" onerror="this.src='assets/icons/win98/file.png'" />`;
    }

    function addRecentDoc(path) {
        if (!path) return;
        const list = (state.recentDocs || []).filter((p) => p !== path);
        list.unshift(path);
        state.recentDocs = list.slice(0, 8);
        saveState();
    }

    async function fetchSystemInfo() {
        const host = window.location.hostname || '';
        const isStatic = window.location.protocol === 'file:' || host.endsWith('github.io') || host.endsWith('pages.dev') || host.endsWith('netlify.app');
        if (isStatic) {
            return { staticHost: true, os: 'NostalgiaOS 98 (Static GitHub Pages)', host: host || 'local' };
        }
        try {
            const res = await fetch('api/system');
            if (res.ok) return await res.json();
        } catch {}
        return { staticHost: true, os: 'NostalgiaOS 98 (Client-Side)', host: host || 'browser' };
    }

    window.RetroOS = {
        ICON_PACKS,
        THEMES,
        WALLPAPERS,
        USERS,
        apps,
        kolibriSkins,
        getState: () => state,
        saveState,
        addRecentDoc,
        fetchSystemInfo,
        resetRegistry: () => {
            state = structuredClone(DEFAULT_STATE);
            saveState();
        },
        registerApp,
        getApp: (id) => apps[id],
        getAllApps: () => Object.values(apps),
        getIconUrl,
        renderIconHtml,
        KOLIBRI_FALLBACK,
    };
})();
