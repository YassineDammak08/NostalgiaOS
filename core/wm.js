(() => {
    const desktop = document.getElementById('desktop');
    const windowsLayer = document.getElementById('windows-layer');
    const taskbar = document.getElementById('taskbar');
    const taskbarApps = document.getElementById('taskbar-apps');
    const quickLaunch = document.getElementById('quick-launch');
    const startBtn = document.getElementById('start-btn');
    const startMenu = document.getElementById('start-menu');
    const startUserBanner = document.getElementById('start-user-banner');
    const startItemsEl = document.getElementById('start-items');
    const traySoundBtn = document.getElementById('tray-sound');
    const trayPackBtn = document.getElementById('tray-pack');
    const trayCpuBtn = document.getElementById('tray-cpu');
    const cpuBarFill = document.getElementById('cpu-bar-fill');
    const clockEl = document.getElementById('tray-clock');
    const notifyContainer = document.getElementById('notify-container');
    const modalLayer = document.getElementById('modal-layer');
    const volPopup = document.getElementById('tray-volume-popup');
    const tbCtxMenu = document.getElementById('taskbar-context-menu');

    const SVG_MIN = `<svg width="8" height="8" viewBox="0 0 8 8"><rect x="1" y="6" width="6" height="1.6" fill="currentColor"/></svg>`;
    const SVG_MAX = `<svg width="9" height="8" viewBox="0 0 9 8"><rect x="0.5" y="0.5" width="8" height="7" fill="none" stroke="currentColor" stroke-width="1"/><rect x="0.5" y="0.5" width="8" height="2" fill="currentColor"/></svg>`;
    const SVG_RESTORE = `<svg width="9" height="8" viewBox="0 0 9 8"><rect x="2.5" y="0.5" width="6" height="5" fill="none" stroke="currentColor" stroke-width="1"/><rect x="0.5" y="2.5" width="6" height="5" fill="var(--win-face)" stroke="currentColor" stroke-width="1"/><rect x="0.5" y="2.5" width="6" height="1.5" fill="currentColor"/></svg>`;
    const SVG_CLOSE = `<svg width="8" height="7" viewBox="0 0 8 7"><path d="M1 0.5L7 6.5M7 0.5L1 6.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></svg>`;
    const SVG_SPEAKER = `<svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 5h2.5L8 2v10L4.5 9H2z" fill="currentColor"/><path d="M10 4.5c1 1 1 4 0 5M11.8 3c1.6 1.9 1.6 6.1 0 8" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`;
    const SVG_MUTE = `<svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 5h2.5L8 2v10L4.5 9H2z" fill="currentColor"/><path d="M9.5 4.5l3.5 5M13 4.5l-3.5 5" stroke="#c92a2a" stroke-width="1.5"/></svg>`;

    let zCounter = 20;
    const openWindows = new Map();
    let focusedId = null;
    let activeDrag = null;
    let activeResize = null;
    let kolibriSkin = null;

    function adjustHex(hex, delta) {
        const v = parseInt(hex.slice(1), 16);
        const clamp = (n) => Math.max(0, Math.min(255, n));
        const r = clamp(((v >> 16) & 255) + delta);
        const g = clamp(((v >> 8) & 255) + delta);
        const b = clamp((v & 255) + delta);
        return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
    }

    function applyKolibriSkinToWindow(entry) {
        const st = window.RetroOS.getState();
        const { el } = entry;
        if (st.theme !== 'kolibri' || !kolibriSkin) {
            el.classList.remove('kolibri-skinned');
            return;
        }
        el.classList.add('kolibri-skinned');
        const skin = kolibriSkin;
        const isFocused = el.classList.contains('focused');
        const suffix = isFocused ? 'active' : 'inactive';
        const bdr = isFocused ? skin.colorsActive : skin.colorsInactive;

        el.style.setProperty('--skin-h', `${skin.height}px`);
        el.style.setProperty('--win-binner', bdr.binner);
        el.style.setProperty('--win-bframe', bdr.bframe);
        el.style.setProperty('--win-bouter', bdr.bouter);
        el.style.setProperty('--win-title-text', isFocused ? skin.dtp.windowTitle : adjustHex(skin.dtp.windowTitle, 40));

        const tb = el.querySelector('.titlebar');
        const bbm = skin.bitmaps[`base_${suffix}`];
        if (bbm) tb.style.backgroundImage = `url('${String(bbm.url).replace(/^\//, '')}')`;
    }

    function applyWallpaper(file, mode) {
        const st = window.RetroOS.getState();
        st.wallpaper = file;
        st.wallpaperMode = mode || 'cover';
        window.RetroOS.saveState();
        desktop.className = `wp-${st.wallpaperMode}`;
        desktop.style.backgroundImage = `url('assets/wallpapers/${encodeURIComponent(file)}')`;
    }

    function applyIconPack(packId) {
        const st = window.RetroOS.getState();
        if (!window.RetroOS.ICON_PACKS[packId]) return;
        st.iconPack = packId;
        window.RetroOS.saveState();
        updateTrayPackBadge();
        renderQuickLaunch();
        renderStartMenu();
        window.RetroDesktop?.render();
        openWindows.forEach((entry) => {
            const cfg = window.RetroOS.getApp(entry.id);
            if (!cfg) return;
            const tIcon = entry.el.querySelector('.titlebar-icon');
            const tabIcon = entry.tab.querySelector('.taskbar-tab-icon');
            if (tIcon) tIcon.innerHTML = window.RetroOS.renderIconHtml(cfg.winIcon, cfg.kolibriIcon, 16);
            if (tabIcon) tabIcon.innerHTML = window.RetroOS.renderIconHtml(cfg.winIcon, cfg.kolibriIcon, 16);
        });
    }

    function applyTheme(themeId, autoSync = false) {
        const st = window.RetroOS.getState();
        const tDef = window.RetroOS.THEMES.find((t) => t.id === themeId) || window.RetroOS.THEMES[0];
        st.theme = tDef.id;
        document.body.classList.remove('theme-win98', 'theme-win95', 'theme-win31', 'theme-winxp', 'theme-kolibri');
        document.body.classList.add(`theme-${tDef.id}`);

        if (autoSync) {
            st.iconPack = tDef.iconPack;
            applyWallpaper(tDef.defaultWallpaper, tDef.wallpaperMode);
        }
        window.RetroOS.saveState();

        if (tDef.id === 'kolibri' && kolibriSkin) {
            const root = document.documentElement.style;
            root.setProperty('--win-face', kolibriSkin.dtp.work);
            root.setProperty('--win-light', kolibriSkin.dtp.workLight);
            root.setProperty('--win-dark', kolibriSkin.dtp.workDark);
            root.setProperty('--win-text', kolibriSkin.dtp.workText);
            root.setProperty('--win-btn', kolibriSkin.dtp.workButton);
            root.setProperty('--win-btn-text', kolibriSkin.dtp.workButtonText);
        } else {
            document.documentElement.removeAttribute('style');
        }

        openWindows.forEach((entry) => applyKolibriSkinToWindow(entry));
        if (autoSync) applyIconPack(st.iconPack);
        updateTrayPackBadge();
    }

    function applyKolibriSkinById(skinId) {
        const found = window.RetroOS.kolibriSkins.find((s) => s.id === skinId);
        if (!found) return false;
        kolibriSkin = found;
        window.RetroOS.getState().kolibriSkin = skinId;
        applyTheme('kolibri', false);
        return true;
    }

    function notify(title, message, iconIdx = 0) {
        const card = document.createElement('div');
        card.className = 'retro-notify window-bevel';
        card.innerHTML = `
            <span class="kos-notify-icon" style="background-position:0 -${iconIdx * 24}px;"></span>
            <div>
                <div class="retro-notify-title">${title}</div>
                <div class="retro-notify-msg">${message}</div>
            </div>
        `;
        notifyContainer.appendChild(card);
        setTimeout(() => {
            card.style.opacity = '0';
            card.style.transition = 'opacity 0.25s ease';
            setTimeout(() => card.remove(), 260);
        }, 3800);
    }

    // Reusable Win32 Modal Dialogs (Alert / Confirm / Prompt / About / Common Open & Save As)
    function showModal({ title, html, width = 380, setup }) {
        return new Promise((resolve) => {
            if (!modalLayer) return resolve(null);
            modalLayer.innerHTML = `
                <div class="os-window focused window-bevel win-modal-box" style="width:min(${width}px, 100%);position:relative;">
                    <div class="titlebar">
                        <div class="titlebar-left"><span class="titlebar-text">${title}</span></div>
                        <div class="titlebar-controls"><button class="btn-bevel" data-close="1" title="Close">${SVG_CLOSE}</button></div>
                    </div>
                    <div class="window-body win-modal-body">${html}</div>
                </div>
            `;
            modalLayer.classList.remove('hidden');
            const box = modalLayer.querySelector('.win-modal-box');
            const close = (val) => {
                window.removeEventListener('keydown', onEsc);
                modalLayer.classList.add('hidden');
                modalLayer.innerHTML = '';
                resolve(val);
            };
            const onEsc = (e) => { if (e.key === 'Escape') close(null); };
            window.addEventListener('keydown', onEsc);
            box.querySelector('[data-close]').addEventListener('click', () => close(null));
            setup(box, close);
        });
    }

    function alert({ title = 'Windows', message = '', icon = 'info' }) {
        if (icon === 'error') window.RetroKernel?.playErrorChord();
        else window.RetroKernel?.playExclaim();
        const iconKey = icon === 'error' ? 'shutdown' : icon === 'warning' ? 'keys' : 'help';
        return showModal({
            title,
            width: 370,
            html: `
                <div style="display:flex;gap:12px;align-items:flex-start;">
                    ${window.RetroOS.renderIconHtml(iconKey, 92, 32)}
                    <div style="flex:1;line-height:1.45;white-space:pre-wrap;">${String(message).replace(/</g, '&lt;')}</div>
                </div>
                <div class="win-modal-actions">
                    <button class="retro-btn default-btn" data-ok="1" style="min-width:74px;justify-content:center;">OK</button>
                </div>
            `,
            setup: (box, close) => {
                const ok = box.querySelector('[data-ok]');
                ok.addEventListener('click', () => close(true));
                setTimeout(() => ok.focus(), 20);
            },
        });
    }

    function confirm({ title = 'Confirm', message = '', buttons = ['Yes', 'No'] }) {
        window.RetroKernel?.playExclaim();
        return showModal({
            title,
            width: 380,
            html: `
                <div style="display:flex;gap:12px;align-items:flex-start;">
                    ${window.RetroOS.renderIconHtml('help', 92, 32)}
                    <div style="flex:1;line-height:1.45;">${String(message).replace(/</g, '&lt;')}</div>
                </div>
                <div class="win-modal-actions">
                    ${buttons.map((b, i) => `<button class="retro-btn ${i === 0 ? 'default-btn' : ''}" data-b="${b}" style="min-width:72px;justify-content:center;">${b}</button>`).join('')}
                </div>
            `,
            setup: (box, close) => {
                box.querySelectorAll('[data-b]').forEach((btn) => btn.addEventListener('click', () => close(btn.dataset.b)));
            },
        });
    }

    function promptDialog({ title = 'Input', label = 'Value:', value = '' }) {
        return showModal({
            title,
            width: 360,
            html: `
                <label style="display:block;margin-bottom:6px;">${label}</label>
                <input id="md-inp" class="retro-input" value="${String(value).replace(/"/g, '&quot;')}" />
                <div class="win-modal-actions">
                    <button class="retro-btn default-btn" data-ok="1" style="min-width:72px;justify-content:center;">OK</button>
                    <button class="retro-btn" data-cancel="1" style="min-width:72px;justify-content:center;">Cancel</button>
                </div>
            `,
            setup: (box, close) => {
                const inp = box.querySelector('#md-inp');
                box.querySelector('[data-ok]').addEventListener('click', () => close(inp.value));
                box.querySelector('[data-cancel]').addEventListener('click', () => close(null));
                inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') close(inp.value); });
                setTimeout(() => { inp.focus(); inp.select(); }, 25);
            },
        });
    }

    function showAbout(appName, detail = '32-Bit Windows Application') {
        return showModal({
            title: `About ${appName}`,
            width: 390,
            html: `
                <div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:10px;">
                    <img src="assets/icons/win98/windows.png" width="40" height="40" alt="" style="image-rendering:pixelated;" />
                    <div>
                        <div style="font-weight:bold;font-size:13px;">${appName}</div>
                        <div style="margin-top:2px;">Microsoft(R) Windows 98 / NostalgiaOS Workstation</div>
                        <div style="margin-top:2px;color:#444;">${detail}</div>
                    </div>
                </div>
                <div style="height:1px;background:var(--win-dark);border-bottom:1px solid var(--win-hi);margin:8px 0;"></div>
                <div style="line-height:1.5;">
                    <div>This product is licensed to: <strong>${window.RetroKernel.getUser()}</strong></div>
                    <div>Physical memory available to Windows: <strong>65,536 KB</strong></div>
                    <div>System Resources: <strong>88% Free</strong></div>
                </div>
                <div class="win-modal-actions">
                    <button class="retro-btn default-btn" data-ok="1" style="min-width:74px;justify-content:center;">OK</button>
                </div>
            `,
            setup: (box, close) => {
                box.querySelector('[data-ok]').addEventListener('click', () => close(true));
            },
        });
    }

    function openFileDialog(initialDir = 'C:/MY DOCUMENTS') {
        return fileCommonDialog({ mode: 'open', initialDir, defaultName: '' });
    }

    function saveFileDialog(initialDir = 'C:/MY DOCUMENTS', defaultName = 'UNTITLED.TXT') {
        return fileCommonDialog({ mode: 'save', initialDir, defaultName });
    }

    function fileCommonDialog({ mode, initialDir, defaultName }) {
        let cwd = initialDir;
        let selectedName = defaultName;
        return showModal({
            title: mode === 'save' ? 'Save As' : 'Open',
            width: 450,
            html: `
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;">
                    <label style="white-space:nowrap;">${mode === 'save' ? 'Save in:' : 'Look in:'}</label>
                    <select id="fd-dir" class="retro-select" style="flex:1;"></select>
                    <button id="fd-up" class="retro-btn" type="button">↑ Up</button>
                </div>
                <div id="fd-list" class="inset-bevel" style="background:#fff;height:155px;overflow-y:auto;padding:4px;margin-bottom:10px;"></div>
                <div style="display:grid;grid-template-columns:80px 1fr auto;gap:6px;align-items:center;">
                    <label>File name:</label>
                    <input id="fd-name" class="retro-input" value="${selectedName}" />
                    <button id="fd-ok" class="retro-btn default-btn" style="min-width:74px;justify-content:center;">${mode === 'save' ? 'Save' : 'Open'}</button>
                    <label>Files of type:</label>
                    <select class="retro-select"><option>All Documents (*.*)</option><option>Text Files (*.TXT)</option><option>Source Code (*.C, *.ASM, *.JS)</option></select>
                    <button id="fd-cancel" class="retro-btn" style="min-width:74px;justify-content:center;">Cancel</button>
                </div>
            `,
            setup: (box, close) => {
                const dirSel = box.querySelector('#fd-dir');
                const listEl = box.querySelector('#fd-list');
                const nameEl = box.querySelector('#fd-name');

                const DIRS = ['C:', 'C:/MY DOCUMENTS', 'C:/DEV', 'C:/WINDOWS', 'C:/GAMES', 'A:', 'D:'];
                function renderDir() {
                    const opts = DIRS.includes(cwd) ? DIRS : [cwd, ...DIRS];
                    dirSel.innerHTML = opts.map((d) => `<option value="${d}" ${d === cwd ? 'selected' : ''}>${window.KosVFS.toDosPath(d)}</option>`).join('');
                    const items = window.KosVFS.list(cwd);
                    listEl.innerHTML = items.length
                        ? items.map((it) => `<div data-path="${it.path}" data-dir="${it.isDir}" data-name="${it.name}" style="display:flex;align-items:center;gap:6px;padding:2px 4px;cursor:default;">
                            ${window.RetroOS.renderIconHtml(it.winIcon, 0, 16)}<span>${it.name}</span>
                        </div>`).join('')
                        : '<div style="color:#888;padding:8px;">(Empty directory)</div>';

                    listEl.querySelectorAll('[data-path]').forEach((row) => {
                        row.addEventListener('click', () => {
                            listEl.querySelectorAll('[data-path]').forEach((r) => { r.style.background = ''; r.style.color = ''; });
                            row.style.background = '#000080';
                            row.style.color = '#fff';
                            if (row.dataset.dir !== 'true') nameEl.value = row.dataset.name;
                        });
                        row.addEventListener('dblclick', () => {
                            if (row.dataset.dir === 'true') { cwd = row.dataset.path; renderDir(); }
                            else close(row.dataset.path);
                        });
                    });
                }

                dirSel.addEventListener('change', () => { cwd = dirSel.value; renderDir(); });
                box.querySelector('#fd-up').addEventListener('click', () => {
                    if (/^[A-Z]:$/.test(cwd)) return;
                    const parts = cwd.split('/'); parts.pop(); cwd = parts.join('/') || 'C:'; renderDir();
                });
                box.querySelector('#fd-ok').addEventListener('click', () => {
                    const n = nameEl.value.trim();
                    if (!n) return;
                    close(window.KosVFS.resolve(cwd, n));
                });
                box.querySelector('#fd-cancel').addEventListener('click', () => close(null));
                nameEl.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') { const n = nameEl.value.trim(); if (n) close(window.KosVFS.resolve(cwd, n)); }
                });
                renderDir();
            },
        });
    }

    function showFileProperties(item) {
        const typeDesc = item.isDir ? 'File Folder' : item.name.endsWith('.EXE') ? 'Application' : item.name.endsWith('.BAT') ? 'MS-DOS Batch File' : 'Document';
        return showModal({
            title: `${item.name} Properties`,
            width: 360,
            html: `
                <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
                    ${window.RetroOS.renderIconHtml(item.winIcon || 'file', 0, 32)}
                    <strong>${item.name}</strong>
                </div>
                <div style="height:1px;background:var(--win-dark);border-bottom:1px solid var(--win-hi);margin:8px 0;"></div>
                <div style="display:grid;grid-template-columns:92px 1fr;gap:5px;line-height:1.4;">
                    <span>Type:</span><span>${typeDesc}</span>
                    <span>Location:</span><span>${window.KosVFS.toDosPath(item.path)}</span>
                    <span>Size:</span><span>${item.isDir ? '--' : `${item.size} bytes`}</span>
                    <span>Modified:</span><span>${item.mtime || '05-11-98  09:42a'}</span>
                    <span>MS-DOS name:</span><span>${item.name.slice(0, 12)}</span>
                </div>
                <div style="height:1px;background:var(--win-dark);border-bottom:1px solid var(--win-hi);margin:10px 0;"></div>
                <div style="display:flex;gap:14px;">
                    <label><input type="checkbox" /> Read-only</label>
                    <label><input type="checkbox" checked /> Archive</label>
                    <label><input type="checkbox" /> Hidden</label>
                </div>
                <div class="win-modal-actions">
                    <button class="retro-btn default-btn" data-ok="1" style="min-width:74px;justify-content:center;">OK</button>
                </div>
            `,
            setup: (box, close) => {
                box.querySelector('[data-ok]').addEventListener('click', () => close(true));
            },
        });
    }

    // Reusable Classic Win32 App Menu Bar Builder
    function attachMenuBar(container, menus) {
        const bar = document.createElement('div');
        bar.className = 'win-menubar';

        const closeAll = () => bar.querySelectorAll('.win-menu-wrap.open').forEach((w) => w.classList.remove('open'));

        menus.forEach((m) => {
            const wrap = document.createElement('div');
            wrap.className = 'win-menu-wrap';
            const trig = document.createElement('button');
            trig.type = 'button';
            trig.className = 'win-menu-trigger';
            trig.textContent = m.label;

            const drop = document.createElement('div');
            drop.className = 'win-menu-dropdown';

            function renderItems() {
                drop.innerHTML = '';
                m.items.forEach((it) => {
                    if (it.sep) {
                        const sep = document.createElement('div');
                        sep.className = 'win-menu-sep';
                        drop.appendChild(sep);
                        return;
                    }
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'win-menu-item' + (it.disabled?.() ? ' disabled' : '');
                    const chk = it.checked?.() ? '✓ ' : '   ';
                    btn.innerHTML = `<span>${it.checked ? chk : ''}${it.label}</span>${it.shortcut ? `<span class="win-menu-shortcut">${it.shortcut}</span>` : ''}`;
                    btn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        closeAll();
                        window.RetroKernel?.playMenuClick();
                        it.action?.();
                    });
                    drop.appendChild(btn);
                });
            }

            trig.addEventListener('click', (e) => {
                e.stopPropagation();
                const wasOpen = wrap.classList.contains('open');
                closeAll();
                if (!wasOpen) {
                    renderItems();
                    wrap.classList.add('open');
                    window.RetroKernel?.playMenuClick();
                }
            });
            trig.addEventListener('mouseenter', () => {
                if (bar.querySelector('.win-menu-wrap.open') && !wrap.classList.contains('open')) {
                    closeAll();
                    renderItems();
                    wrap.classList.add('open');
                }
            });

            wrap.appendChild(trig);
            wrap.appendChild(drop);
            bar.appendChild(wrap);
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.win-menubar')) closeAll();
        });

        container.prepend(bar);
        return bar;
    }

    function renderQuickLaunch() {
        const QL = ['explorer', 'terminal', 'pinball', 'doom', 'notepad'];
        quickLaunch.innerHTML = '';
        QL.forEach((id) => {
            const cfg = window.RetroOS.getApp(id);
            if (!cfg) return;
            const btn = document.createElement('button');
            btn.className = 'ql-btn';
            btn.title = cfg.title;
            btn.innerHTML = window.RetroOS.renderIconHtml(cfg.winIcon, cfg.kolibriIcon, 16);
            btn.addEventListener('click', () => openApp(id));
            quickLaunch.appendChild(btn);
        });
    }

    function buildStartNodes(items) {
        const list = document.createElement('div');
        list.className = 'start-menu-list';
        items.forEach((it) => {
            if (it.sep) {
                const sep = document.createElement('div');
                sep.className = 'start-sep';
                list.appendChild(sep);
                return;
            }
            const row = document.createElement('button');
            row.className = 'start-item' + (it.dropUp ? ' drop-up' : '');
            const cfg = it.app ? window.RetroOS.getApp(it.app) : null;
            const iconHtml = window.RetroOS.renderIconHtml(it.winIcon || cfg?.winIcon || 'folder', it.kolibriIcon ?? cfg?.kolibriIcon ?? 0, 18);
            row.innerHTML = `
                <span class="start-item-icon">${iconHtml}</span>
                <span class="start-item-label">${it.label}</span>
                ${it.children ? '<span class="start-arrow">▶</span>' : ''}
            `;
            if (it.children) {
                const sub = document.createElement('div');
                sub.className = 'start-submenu window-bevel';
                sub.appendChild(buildStartNodes(it.children));
                row.appendChild(sub);
                row.addEventListener('click', (e) => {
                    e.stopPropagation();
                    row.parentElement.querySelectorAll(':scope > .start-item.open').forEach((sib) => { if (sib !== row) sib.classList.remove('open'); });
                    row.classList.toggle('open');
                });
            } else {
                row.addEventListener('click', () => {
                    hideStartMenu();
                    window.RetroKernel?.playMenuClick();
                    if (it.action) it.action();
                    else if (it.app) openApp(it.app, it.params);
                });
            }
            list.appendChild(row);
        });
        return list;
    }

    function renderStartMenu() {
        const user = window.RetroKernel?.getUser() || 'Developer';
        const recent = (window.RetroOS.getState().recentDocs || ['C:/README.TXT', 'C:/DEV/HELLO.C']).slice(0, 6);
        startUserBanner.innerHTML = `<span>Windows<b>98</b> • ${user}</span>`;
        const MENU = [
            {
                label: 'Programs',
                winIcon: 'folder',
                kolibriIcon: 0,
                children: [
                    {
                        label: 'Games',
                        winIcon: 'games',
                        kolibriIcon: 35,
                        children: [
                            { label: '3D Pinball Space Cadet', app: 'pinball' },
                            { label: 'DOOM (1993 WASM)', app: 'doom' },
                            { label: 'Wolfenstein 3D', app: 'wolf3d' },
                            { label: 'Solitaire', app: 'solitaire' },
                            { label: 'FreeCell', app: 'freecell' },
                            { label: 'Minesweeper', app: 'minesweeper' },
                            { label: 'Tetris', app: 'tetris' },
                            { label: 'Snake', app: 'snake' },
                            { label: 'All Games (31)...', app: 'games_explorer', winIcon: 'games' },
                        ],
                    },
                    {
                        label: 'Accessories',
                        winIcon: 'notepad',
                        kolibriIcon: 9,
                        children: [
                            { label: 'Notepad', app: 'notepad' },
                            { label: 'Paint', app: 'paint' },
                            { label: 'Calculator', app: 'calc' },
                            { label: 'Imaging Viewer', app: 'viewer' },
                            { label: 'Sound Synth', app: 'piano' },
                            { label: 'Calendar', app: 'calendar' },
                            { label: 'Demoscene & Screensavers', app: 'democenter' },
                        ],
                    },
                    {
                        label: 'Development',
                        winIcon: 'wordpad',
                        kolibriIcon: 58,
                        children: [
                            { label: 'MS-DOS Prompt', app: 'terminal' },
                            { label: 'Developer Studio (C / ASM)', app: 'devstudio' },
                            { label: 'Registry Editor', app: 'regedit' },
                            { label: 'Task Manager', app: 'taskmgr' },
                        ],
                    },
                    { label: 'Windows Explorer', app: 'explorer' },
                    { label: 'Internet Explorer', app: 'browser' },
                    { label: 'MS-DOS Prompt', app: 'terminal' },
                ],
            },
            {
                label: 'Documents',
                winIcon: 'folder',
                kolibriIcon: 45,
                children: recent.map((p) => ({
                    label: p.split('/').pop(),
                    winIcon: p.endsWith('.C') || p.endsWith('.ASM') ? 'wordpad' : p.endsWith('.BAT') ? 'msdos' : 'notepad',
                    action: () => {
                        if (p.endsWith('.C') || p.endsWith('.ASM') || p.endsWith('.JS')) openApp('devstudio', { file: p });
                        else openApp('notepad', { file: p });
                    },
                })),
            },
            {
                label: 'Settings',
                winIcon: 'control_panel',
                kolibriIcon: 6,
                dropUp: true,
                children: [
                    { label: 'Control Panel', app: 'control' },
                    { label: 'Display Properties', winIcon: 'themes', action: () => openApp('control', { tab: 'background' }) },
                    { label: 'Windows Icon Museum', app: 'icongallery' },
                    { label: 'System Properties', app: 'sysinfo' },
                ],
            },
            {
                label: 'Find',
                winIcon: 'search',
                kolibriIcon: 49,
                dropUp: true,
                children: [
                    { label: 'Files or Folders...', app: 'find', winIcon: 'search' },
                ],
            },
            { label: 'Help', app: 'browser', winIcon: 'help', kolibriIcon: 92 },
            { label: 'Run...', app: 'run', winIcon: 'run', kolibriIcon: 53 },
            { sep: true },
            { label: `Log Off ${user}...`, winIcon: 'keys', kolibriIcon: 79, action: () => window.RetroKernel.logoff() },
            { label: 'Shut Down...', winIcon: 'shutdown', kolibriIcon: 76, action: () => openShutdownDialog() },
        ];
        startItemsEl.innerHTML = '';
        startItemsEl.appendChild(buildStartNodes(MENU));
    }

    function hideStartMenu() {
        startMenu.classList.add('hidden');
        startBtn.classList.remove('active');
        startMenu.querySelectorAll('.start-item.open').forEach((r) => r.classList.remove('open'));
    }

    function hideAllPopups() {
        hideStartMenu();
        volPopup?.classList.add('hidden');
        tbCtxMenu?.classList.add('hidden');
        window.RetroDesktop?.hideContextMenu();
    }

    function openShutdownDialog() {
        hideStartMenu();
        openApp('shutdown_dialog');
    }

    function focusWindow(appId) {
        focusedId = appId;
        openWindows.forEach((entry, id) => {
            const isTarget = id === appId;
            entry.el.classList.toggle('focused', isTarget);
            entry.tab.classList.toggle('focused', isTarget);
            if (isTarget) {
                entry.el.classList.remove('minimized');
                entry.el.style.zIndex = ++zCounter;
            }
            applyKolibriSkinToWindow(entry);
        });
    }

    function closeWindow(appId) {
        const entry = openWindows.get(appId);
        if (!entry) return;
        entry.cleanupFns.forEach((fn) => { try { fn(); } catch {} });
        entry.el.remove();
        entry.tab.remove();
        openWindows.delete(appId);
        if (focusedId === appId) {
            const keys = Array.from(openWindows.keys());
            focusedId = keys.length ? keys[keys.length - 1] : null;
            if (focusedId) focusWindow(focusedId);
        }
    }

    function closeAllWindows() {
        Array.from(openWindows.keys()).forEach((id) => closeWindow(id));
    }

    function cascadeWindows() {
        let i = 0;
        openWindows.forEach((entry) => {
            if (entry.maximized) toggleMaximize(entry);
            entry.el.classList.remove('minimized');
            entry.el.style.left = `${28 + i * 26}px`;
            entry.el.style.top = `${24 + i * 26}px`;
            entry.el.style.zIndex = ++zCounter;
            i++;
        });
    }

    function tileWindows(mode = 'horizontal') {
        const list = Array.from(openWindows.values()).filter((e) => !e.el.classList.contains('minimized'));
        if (!list.length) return;
        const W = windowsLayer.clientWidth;
        const H = windowsLayer.clientHeight;
        list.forEach((entry, i) => {
            if (entry.maximized) toggleMaximize(entry);
            if (mode === 'vertical') {
                const w = Math.floor(W / list.length);
                entry.el.style.left = `${i * w}px`;
                entry.el.style.top = '0px';
                entry.el.style.width = `${w}px`;
                entry.el.style.height = `${H}px`;
            } else {
                const h = Math.floor(H / list.length);
                entry.el.style.left = '0px';
                entry.el.style.top = `${i * h}px`;
                entry.el.style.width = `${W}px`;
                entry.el.style.height = `${h}px`;
            }
        });
    }

    function openApp(appId, params) {
        hideAllPopups();
        const cfg = window.RetroOS.getApp(appId);
        if (!cfg) return;

        window.RetroKernel?.setBusy(appId === 'doom' || appId === 'pinball' ? 650 : 220);

        if (params?.file) {
            window.RetroOS.addRecentDoc(params.file);
            renderStartMenu();
        }

        if (openWindows.has(appId) && !params) {
            focusWindow(appId);
            return;
        }
        if (openWindows.has(appId) && params) closeWindow(appId);

        const win = document.createElement('div');
        win.className = 'os-window window-bevel';
        const maxW = Math.max(280, windowsLayer.clientWidth - 20);
        const maxH = Math.max(200, windowsLayer.clientHeight - 20);
        const w = Math.min(cfg.width || 560, maxW);
        const h = Math.min(cfg.height || 420, maxH);
        const offsetCascade = (openWindows.size % 6) * 20;
        const defaultX = (cfg.x ?? 180) + offsetCascade;
        const defaultY = (cfg.y ?? 48) + offsetCascade;
        const left = Math.min(defaultX, Math.max(8, windowsLayer.clientWidth - w - 8));
        const top = Math.min(defaultY, Math.max(8, windowsLayer.clientHeight - h - 8));

        win.style.width = `${w}px`;
        win.style.height = `${h}px`;
        win.style.left = `${left}px`;
        win.style.top = `${top}px`;

        const surfaceCls = cfg.surface === 'dark' ? 'dark-surface' : cfg.surface === 'flush' ? 'flush-surface' : '';

        win.innerHTML = `
            <div class="titlebar">
                <div class="titlebar-left">
                    <span class="titlebar-icon">${window.RetroOS.renderIconHtml(cfg.winIcon, cfg.kolibriIcon, 16)}</span>
                    <span class="titlebar-text">${cfg.title}</span>
                </div>
                <div class="titlebar-controls">
                    <button class="btn-bevel" data-act="min" title="Minimize">${SVG_MIN}</button>
                    <button class="btn-bevel" data-act="max" title="Maximize">${SVG_MAX}</button>
                    <button class="btn-bevel" data-act="close" title="Close">${SVG_CLOSE}</button>
                </div>
            </div>
            <div class="window-body ${surfaceCls}"></div>
            <div class="resize-handle resize-e" data-dir="e"></div>
            <div class="resize-handle resize-s" data-dir="s"></div>
            <div class="resize-handle resize-se" data-dir="se"></div>
            <div class="resize-handle resize-w" data-dir="w"></div>
            <div class="resize-handle resize-sw" data-dir="sw"></div>
        `;

        const tab = document.createElement('button');
        tab.className = 'btn-bevel taskbar-tab';
        tab.innerHTML = `
            <span class="taskbar-tab-icon">${window.RetroOS.renderIconHtml(cfg.winIcon, cfg.kolibriIcon, 16)}</span>
            <span class="taskbar-tab-label">${cfg.title.split('—')[0].trim()}</span>
        `;

        const entry = { id: appId, title: cfg.title, el: win, tab, cleanupFns: [], maximized: false, prevRect: null };
        const winCtx = {
            id: appId,
            close: () => closeWindow(appId),
            isFocused: () => focusedId === appId && !win.classList.contains('minimized'),
            onClose: (fn) => entry.cleanupFns.push(fn),
            setTitle: (newTitle) => {
                entry.title = newTitle;
                win.querySelector('.titlebar-text').textContent = newTitle;
                tab.querySelector('.taskbar-tab-label').textContent = newTitle.split('—')[0].trim();
            },
            wm: window.RetroWM,
        };

        cfg.render(win.querySelector('.window-body'), winCtx, params);

        tab.addEventListener('click', () => {
            if (win.classList.contains('minimized') || !win.classList.contains('focused')) focusWindow(appId);
            else {
                window.RetroKernel?.playMinMax();
                win.classList.add('minimized');
                win.classList.remove('focused');
                tab.classList.remove('focused');
                applyKolibriSkinToWindow(entry);
            }
        });

        const titlebar = win.querySelector('.titlebar');
        titlebar.addEventListener('mousedown', (e) => {
            if (e.button !== 0 || e.target.closest('button') || entry.maximized) return;
            activeDrag = { win, offsetX: e.clientX - win.offsetLeft, offsetY: e.clientY - win.offsetTop };
            document.body.classList.add('is-dragging');
            focusWindow(appId);
        });
        titlebar.addEventListener('dblclick', (e) => {
            if (!e.target.closest('button')) toggleMaximize(entry);
        });

        win.querySelectorAll('.resize-handle').forEach((handle) => {
            handle.addEventListener('mousedown', (e) => {
                if (e.button !== 0 || entry.maximized) return;
                e.stopPropagation();
                focusWindow(appId);
                document.body.classList.add('is-dragging');
                activeResize = {
                    win,
                    dir: handle.dataset.dir,
                    startX: e.clientX,
                    startY: e.clientY,
                    startW: win.offsetWidth,
                    startH: win.offsetHeight,
                    startL: win.offsetLeft,
                    startT: win.offsetTop,
                };
            });
        });

        win.addEventListener('mousedown', () => focusWindow(appId));
        win.querySelector('[data-act="min"]').addEventListener('click', (e) => {
            e.stopPropagation();
            window.RetroKernel?.playMinMax();
            win.classList.add('minimized');
            win.classList.remove('focused');
            tab.classList.remove('focused');
            applyKolibriSkinToWindow(entry);
        });
        win.querySelector('[data-act="max"]').addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMaximize(entry);
        });
        win.querySelector('[data-act="close"]').addEventListener('click', (e) => {
            e.stopPropagation();
            closeWindow(appId);
        });

        windowsLayer.appendChild(win);
        taskbarApps.appendChild(tab);
        openWindows.set(appId, entry);
        focusWindow(appId);
    }

    function toggleMaximize(entry) {
        const { el } = entry;
        const maxBtn = el.querySelector('[data-act="max"]');
        window.RetroKernel?.playMinMax();
        if (!entry.maximized) {
            entry.prevRect = { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height };
            el.style.left = '0px';
            el.style.top = '0px';
            el.style.width = '100%';
            el.style.height = '100%';
            entry.maximized = true;
            if (maxBtn) maxBtn.innerHTML = SVG_RESTORE;
        } else if (entry.prevRect) {
            Object.assign(el.style, entry.prevRect);
            entry.maximized = false;
            if (maxBtn) maxBtn.innerHTML = SVG_MAX;
        }
    }

    window.addEventListener('mousemove', (e) => {
        if (activeDrag) {
            const { win, offsetX, offsetY } = activeDrag;
            const maxX = Math.max(0, windowsLayer.clientWidth - 80);
            const maxY = Math.max(0, windowsLayer.clientHeight - 28);
            win.style.left = `${Math.max(0, Math.min(maxX, e.clientX - offsetX))}px`;
            win.style.top = `${Math.max(0, Math.min(maxY, e.clientY - offsetY))}px`;
        } else if (activeResize) {
            const r = activeResize;
            const dx = e.clientX - r.startX;
            const dy = e.clientY - r.startY;
            if (r.dir.includes('e')) r.win.style.width = `${Math.max(240, r.startW + dx)}px`;
            if (r.dir.includes('s')) r.win.style.height = `${Math.max(150, r.startH + dy)}px`;
            if (r.dir.includes('w')) {
                const nw = Math.max(240, r.startW - dx);
                r.win.style.width = `${nw}px`;
                r.win.style.left = `${r.startL + (r.startW - nw)}px`;
            }
        }
    });

    const clearOps = () => {
        activeDrag = null;
        activeResize = null;
        document.body.classList.remove('is-dragging');
    };
    window.addEventListener('mouseup', clearOps);
    window.addEventListener('blur', clearOps);

    startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = startMenu.classList.contains('hidden');
        hideAllPopups();
        if (willOpen) {
            window.RetroKernel?.playMenuClick();
            startMenu.classList.remove('hidden');
            startBtn.classList.add('active');
        }
    });

    taskbar.addEventListener('contextmenu', (e) => {
        if (e.target.closest('#start-btn')) return;
        e.preventDefault();
        hideAllPopups();
        if (!tbCtxMenu) return;
        const ITEMS = [
            { label: 'Cascade Windows', action: cascadeWindows },
            { label: 'Tile Windows Horizontally', action: () => tileWindows('horizontal') },
            { label: 'Tile Windows Vertically', action: () => tileWindows('vertical') },
            { sep: true },
            { label: 'Minimize All Windows', action: () => openWindows.forEach((en) => en.el.classList.add('minimized')) },
            { label: 'Task Manager', action: () => openApp('taskmgr') },
        ];
        tbCtxMenu.innerHTML = '';
        ITEMS.forEach((it) => {
            if (it.sep) {
                const sep = document.createElement('div'); sep.className = 'start-sep'; tbCtxMenu.appendChild(sep);
                return;
            }
            const b = document.createElement('button');
            b.className = 'start-item';
            b.textContent = it.label;
            b.addEventListener('click', () => { hideAllPopups(); it.action(); });
            tbCtxMenu.appendChild(b);
        });
        tbCtxMenu.style.left = `${Math.min(e.clientX, desktop.clientWidth - 205)}px`;
        tbCtxMenu.style.bottom = `${taskbar.offsetHeight + 2}px`;
        tbCtxMenu.style.top = 'auto';
        tbCtxMenu.classList.remove('hidden');
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#start-menu') && !e.target.closest('#start-btn') && !e.target.closest('#tray-volume-popup') && !e.target.closest('#tray-sound') && !e.target.closest('#taskbar-context-menu')) {
            hideStartMenu();
            volPopup?.classList.add('hidden');
            tbCtxMenu?.classList.add('hidden');
        }
    });

    function updateTrayPackBadge() {
        const pack = window.RetroOS.getState().iconPack;
        const labels = { win98: 'W98', win95: 'W95', winxp: 'WXP', kolibri: 'KOS' };
        trayPackBtn.textContent = labels[pack] || 'W98';
    }

    function updateSoundIcon() {
        const st = window.RetroOS.getState();
        traySoundBtn.innerHTML = st.soundEnabled && (st.volume ?? 0.75) > 0.01 ? SVG_SPEAKER : SVG_MUTE;
    }

    trayPackBtn.addEventListener('click', () => {
        const order = ['win98', 'win95', 'winxp', 'kolibri'];
        const cur = window.RetroOS.getState().iconPack;
        const next = order[(order.indexOf(cur) + 1) % order.length];
        applyIconPack(next);
        notify('Icon Set Changed', `Switched desktop icons to ${window.RetroOS.ICON_PACKS[next].label}.`, 0);
    });

    traySoundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!volPopup) {
            const st = window.RetroOS.getState();
            st.soundEnabled = !st.soundEnabled;
            window.RetroOS.saveState();
            updateSoundIcon();
            return;
        }
        const willOpen = volPopup.classList.contains('hidden');
        hideAllPopups();
        if (!willOpen) return;
        const st = window.RetroOS.getState();
        volPopup.innerHTML = `
            <div style="font-weight:bold;margin-bottom:6px;">Volume</div>
            <input id="vol-slider" type="range" min="0" max="100" value="${Math.round((st.volume ?? 0.75) * 100)}" style="width:90px;accent-color:#000080;" />
            <label style="display:flex;align-items:center;justify-content:center;gap:4px;margin-top:6px;">
                <input id="vol-mute" type="checkbox" ${!st.soundEnabled ? 'checked' : ''} /> Mute
            </label>
        `;
        volPopup.classList.remove('hidden');
        volPopup.querySelector('#vol-slider').addEventListener('input', (ev) => {
            st.volume = Number(ev.target.value) / 100;
            if (st.volume > 0) st.soundEnabled = true;
            volPopup.querySelector('#vol-mute').checked = !st.soundEnabled;
            window.RetroOS.saveState();
            updateSoundIcon();
        });
        volPopup.querySelector('#vol-mute').addEventListener('change', (ev) => {
            st.soundEnabled = !ev.target.checked;
            window.RetroOS.saveState();
            updateSoundIcon();
            if (st.soundEnabled) window.RetroKernel?.playBeep();
        });
    });

    trayCpuBtn.addEventListener('click', () => openApp('taskmgr'));
    clockEl.addEventListener('click', () => openApp('calendar'));

    window.addEventListener('keydown', (e) => {
        if (window.RetroKernel?.getMode() !== 'desktop') return;
        if (e.altKey && e.key === 'F4' && focusedId) { e.preventDefault(); closeWindow(focusedId); }
        else if (e.ctrlKey && e.altKey && e.key === 'Delete') { e.preventDefault(); openApp('taskmgr'); }
        else if ((e.metaKey || e.altKey) && e.key.toLowerCase() === 'r') { e.preventDefault(); openApp('run'); }
        else if ((e.metaKey || e.altKey) && e.key.toLowerCase() === 'd') {
            e.preventDefault();
            openWindows.forEach((entry) => entry.el.classList.add('minimized'));
        }
    });

    function updateTray() {
        const now = new Date();
        clockEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
        clockEl.title = now.toDateString();
        const load = Math.min(95, Math.max(10, 14 + openWindows.size * 8 + Math.round((Math.random() - 0.5) * 14)));
        cpuBarFill.style.height = `${load}%`;
    }
    setInterval(updateTray, 1500);

    async function init() {
        try {
            const res = await fetch('assets/skins/skins.json');
            if (res.ok) {
                const loaded = await res.json();
                if (Array.isArray(loaded) && loaded.length) {
                    window.RetroOS.kolibriSkins.push(...loaded);
                    const st = window.RetroOS.getState();
                    kolibriSkin = loaded.find((s) => s.id === st.kolibriSkin) || loaded[0];
                }
            }
        } catch {}

        const st = window.RetroOS.getState();
        window.RetroKernel?.applyCRT(st.crtMode);
        updateSoundIcon();
        applyTheme(st.theme, false);
        applyWallpaper(st.wallpaper, st.wallpaperMode);
        updateTrayPackBadge();
        renderQuickLaunch();
        renderStartMenu();
        updateTray();
    }

    window.RetroWM = {
        init,
        openApp,
        closeWindow,
        closeAllWindows,
        focusWindow,
        cascadeWindows,
        tileWindows,
        attachMenuBar,
        alert,
        confirm,
        promptDialog,
        showAbout,
        openFileDialog,
        saveFileDialog,
        showFileProperties,
        getOpenWindows: () => Array.from(openWindows.values()).map((e) => ({ id: e.id, title: e.title, minimized: e.el.classList.contains('minimized') })),
        applyTheme,
        applyIconPack,
        applyWallpaper,
        applyKolibriSkinById,
        getKolibriSkin: () => kolibriSkin,
        notify,
        refreshShellLabels: () => renderStartMenu(),
    };
})();
