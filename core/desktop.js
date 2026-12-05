(() => {
    const desktop = document.getElementById('desktop');
    const iconsEl = document.getElementById('desktop-icons');
    const ctxMenu = document.getElementById('desktop-context-menu');
    const marqueeEl = document.getElementById('desktop-marquee');

    const DESKTOP_LIST = [
        { id: 'explorer', label: 'My Computer', winIcon: 'my_computer', kolibriIcon: 7 },
        { id: 'mydocs', label: 'My Documents', app: 'explorer', params: { path: 'C:/MY DOCUMENTS' }, winIcon: 'folder', kolibriIcon: 45 },
        { id: 'recycle', label: 'Recycle Bin', app: 'explorer', params: { path: 'RECYCLE' }, winIcon: 'recycle_empty', kolibriIcon: 8 },
        { id: 'terminal', label: 'MS-DOS Prompt', winIcon: 'msdos', kolibriIcon: 1 },
        { id: 'browser', label: 'Internet Explorer', winIcon: 'ie', kolibriIcon: 125 },
        { id: 'notepad', label: 'Notepad', winIcon: 'notepad', kolibriIcon: 9 },
        { id: 'paint', label: 'Paint', winIcon: 'paint', kolibriIcon: 15 },
        { id: 'devstudio', label: 'Dev Studio 98', winIcon: 'wordpad', kolibriIcon: 58 },
        { id: 'control', label: 'Control Panel', winIcon: 'control_panel', kolibriIcon: 6 },
        { id: 'icongallery', label: 'Icon Museum', winIcon: 'themes', kolibriIcon: 62 },
        { id: 'pinball', label: '3D Pinball', winIcon: 'pinball', kolibriIcon: 49 },
        { id: 'doom', label: 'DOOM (1993)', winIcon: 'games', kolibriIcon: 43 },
        { id: 'solitaire', label: 'Solitaire', winIcon: 'solitaire', kolibriIcon: 68 },
        { id: 'minesweeper', label: 'Minesweeper', winIcon: 'minesweeper', kolibriIcon: 14 },
        { id: 'freecell', label: 'FreeCell', winIcon: 'freecell', kolibriIcon: 68 },
        { id: 'games_explorer', label: 'All Games', winIcon: 'games', kolibriIcon: 35 },
    ];

    const selectedSet = new Set();
    let dragIcon = null;
    let marqueeDrag = null;

    function getDefaultPos(idx) {
        const colH = Math.max(360, desktop.clientHeight - 60);
        const cellH = 82;
        const perCol = Math.max(4, Math.floor(colH / cellH));
        const col = Math.floor(idx / perCol);
        const row = idx % perCol;
        return { x: 14 + col * 86, y: 14 + row * cellH };
    }

    function launchItem(item) {
        window.RetroWM.openApp(item.app || item.id, item.params);
    }

    function syncSelectedClasses() {
        iconsEl.querySelectorAll('.desktop-icon').forEach((d) => {
            d.classList.toggle('selected', selectedSet.has(d.dataset.id));
        });
    }

    function render() {
        const st = window.RetroOS.getState();
        const recycledCount = window.KosVFS?.getRecycleBin().length || 0;
        iconsEl.innerHTML = '';

        DESKTOP_LIST.forEach((item, idx) => {
            const pos = st.desktopPositions[item.id] || getDefaultPos(idx);
            const iconKey = item.id === 'recycle' && recycledCount > 0 ? 'recycle_full' : item.winIcon;

            const btn = document.createElement('button');
            btn.className = 'desktop-icon' + (selectedSet.has(item.id) ? ' selected' : '');
            btn.style.left = `${pos.x}px`;
            btn.style.top = `${pos.y}px`;
            btn.dataset.id = item.id;
            btn.innerHTML = `
                <span class="desktop-icon-art">${window.RetroOS.renderIconHtml(iconKey, item.kolibriIcon, 32)}</span>
                <span class="icon-label">${item.label}</span>
            `;

            btn.addEventListener('mousedown', (e) => {
                if (e.button !== 0) return;
                e.stopPropagation();
                if (!e.ctrlKey && !e.shiftKey) selectedSet.clear();
                selectedSet.add(item.id);
                syncSelectedClasses();
                dragIcon = {
                    id: item.id,
                    el: btn,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: btn.offsetLeft,
                    origY: btn.offsetTop,
                    moved: false,
                };
            });

            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (dragIcon?.moved) return;
                if (st.singleClickIcons) launchItem(item);
            });

            btn.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                launchItem(item);
            });

            iconsEl.appendChild(btn);
        });
    }

    desktop.addEventListener('mousedown', (e) => {
        if (!e.target.closest('.desktop-icon') && !e.target.closest('.os-window') && !e.target.closest('#taskbar') && !e.target.closest('#start-menu')) {
            selectedSet.clear();
            syncSelectedClasses();
            if (e.button === 0 && !e.target.closest('#desktop-context-menu') && marqueeEl) {
                marqueeDrag = { x0: e.clientX, y0: e.clientY };
                marqueeEl.style.left = `${e.clientX}px`;
                marqueeEl.style.top = `${e.clientY}px`;
                marqueeEl.style.width = '0px';
                marqueeEl.style.height = '0px';
                marqueeEl.classList.remove('hidden');
            }
        }
        if (!e.target.closest('#desktop-context-menu')) hideContextMenu();
    });

    window.addEventListener('mousemove', (e) => {
        if (dragIcon) {
            const dx = e.clientX - dragIcon.startX;
            const dy = e.clientY - dragIcon.startY;
            if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragIcon.moved = true;
            if (dragIcon.moved) {
                const nx = Math.max(4, Math.min(desktop.clientWidth - 82, dragIcon.origX + dx));
                const ny = Math.max(4, Math.min(desktop.clientHeight - 108, dragIcon.origY + dy));
                dragIcon.el.style.left = `${nx}px`;
                dragIcon.el.style.top = `${ny}px`;
            }
        } else if (marqueeDrag && marqueeEl) {
            const x1 = Math.min(marqueeDrag.x0, e.clientX);
            const y1 = Math.min(marqueeDrag.y0, e.clientY);
            const x2 = Math.max(marqueeDrag.x0, e.clientX);
            const y2 = Math.max(marqueeDrag.y0, e.clientY);
            marqueeEl.style.left = `${x1}px`;
            marqueeEl.style.top = `${y1}px`;
            marqueeEl.style.width = `${x2 - x1}px`;
            marqueeEl.style.height = `${y2 - y1}px`;

            selectedSet.clear();
            iconsEl.querySelectorAll('.desktop-icon').forEach((d) => {
                const ix1 = d.offsetLeft, iy1 = d.offsetTop, ix2 = ix1 + d.offsetWidth, iy2 = iy1 + d.offsetHeight;
                if (x1 < ix2 && x2 > ix1 && y1 < iy2 && y2 > iy1) selectedSet.add(d.dataset.id);
            });
            syncSelectedClasses();
        }
    });

    window.addEventListener('mouseup', () => {
        if (dragIcon && dragIcon.moved) {
            const st = window.RetroOS.getState();
            st.desktopPositions[dragIcon.id] = {
                x: dragIcon.el.offsetLeft,
                y: dragIcon.el.offsetTop,
            };
            window.RetroOS.saveState();
        }
        setTimeout(() => { dragIcon = null; }, 0);
        if (marqueeDrag) {
            marqueeDrag = null;
            marqueeEl?.classList.add('hidden');
        }
    });

    window.addEventListener('keydown', (e) => {
        if (window.RetroKernel?.getMode() !== 'desktop') return;
        const onDesktop = e.target === document.body || e.target.closest('#desktop-icons');
        if (e.key === 'Enter' && selectedSet.size && onDesktop) {
            const firstId = Array.from(selectedSet)[0];
            const item = DESKTOP_LIST.find((d) => d.id === firstId);
            if (item) launchItem(item);
        }
    });

    function arrangeIcons(byName = false) {
        const st = window.RetroOS.getState();
        if (byName) {
            const sorted = [...DESKTOP_LIST].sort((a, b) => a.label.localeCompare(b.label));
            st.desktopPositions = {};
            sorted.forEach((it, idx) => { st.desktopPositions[it.id] = getDefaultPos(idx); });
        } else {
            st.desktopPositions = {};
        }
        window.RetroOS.saveState();
        render();
    }

    function hideContextMenu() {
        ctxMenu.classList.add('hidden');
    }

    desktop.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.os-window') || e.target.closest('#taskbar') || e.target.closest('#start-menu')) return;
        e.preventDefault();
        hideContextMenu();

        const targetBtn = e.target.closest('.desktop-icon');
        const targetItem = targetBtn ? DESKTOP_LIST.find((d) => d.id === targetBtn.dataset.id) : null;

        const items = targetItem
            ? [
                  { label: `Open ${targetItem.label}`, action: () => launchItem(targetItem), bold: true },
                  { sep: true },
                  ...(targetItem.id === 'recycle'
                      ? [{
                            label: 'Empty Recycle Bin',
                            action: () => {
                                window.KosVFS?.emptyRecycleBin();
                                window.RetroKernel?.playExclaim();
                                render();
                            },
                        }]
                      : []),
                  { label: 'Icon Museum (Change Version)', action: () => window.RetroWM.openApp('icongallery') },
                  { label: 'Properties', action: () => window.RetroWM.openApp('control', { tab: 'appearance' }) },
              ]
            : [
                  { label: 'Arrange Icons (Default)', action: () => arrangeIcons(false) },
                  { label: 'Arrange Icons by Name', action: () => arrangeIcons(true) },
                  { label: 'Refresh', action: render },
                  { sep: true },
                  { label: 'Use Windows 98 Icons', action: () => window.RetroWM.applyIconPack('win98') },
                  { label: 'Use Windows 95 Icons', action: () => window.RetroWM.applyIconPack('win95') },
                  { label: 'Use Windows XP Icons', action: () => window.RetroWM.applyIconPack('winxp') },
                  { label: 'Use KolibriOS Icons', action: () => window.RetroWM.applyIconPack('kolibri') },
                  { sep: true },
                  {
                      label: 'New Text Document',
                      action: () => {
                          const p = `C:/MY DOCUMENTS/NEW_${Date.now().toString().slice(-4)}.TXT`;
                          window.KosVFS.write(p, '');
                          window.RetroWM.openApp('notepad', { file: p });
                      },
                  },
                  {
                      label: 'New Batch Script (.BAT)',
                      action: () => {
                          const p = `C:/DEV/SCRIPT_${Date.now().toString().slice(-4)}.BAT`;
                          window.KosVFS.write(p, '@ECHO OFF\nECHO Hello RetroOS!\nVER\n');
                          window.RetroWM.openApp('notepad', { file: p });
                      },
                  },
                  { label: 'Open MS-DOS Prompt', action: () => window.RetroWM.openApp('terminal') },
                  { sep: true },
                  { label: 'Properties (Display)', action: () => window.RetroWM.openApp('control', { tab: 'background' }) },
              ];

        ctxMenu.innerHTML = '';
        items.forEach((it) => {
            if (it.sep) {
                const sep = document.createElement('div');
                sep.className = 'start-sep';
                ctxMenu.appendChild(sep);
                return;
            }
            const b = document.createElement('button');
            b.className = 'start-item';
            if (it.bold) b.style.fontWeight = 'bold';
            b.textContent = it.label;
            b.addEventListener('click', () => {
                hideContextMenu();
                window.RetroKernel?.playMenuClick();
                it.action();
            });
            ctxMenu.appendChild(b);
        });

        ctxMenu.style.left = `${Math.min(e.clientX, desktop.clientWidth - 205)}px`;
        ctxMenu.style.top = `${Math.min(e.clientY, desktop.clientHeight - 285)}px`;
        ctxMenu.classList.remove('hidden');
    });

    window.RetroDesktop = { render, arrangeIcons, hideContextMenu };
})();
