(() => {
    window.RetroOS.registerApp('explorer', {
        title: 'My Computer',
        winIcon: 'my_computer',
        kolibriIcon: 7,
        surface: 'flush',
        width: 680,
        height: 465,
        x: 150,
        y: 48,
        render(body, winCtx, params) {
            let cwd = params?.path || 'MY_COMPUTER';
            const hist = [cwd];
            let histIdx = 0;
            let selectedPath = null;
            let viewMode = 'icons'; // 'icons' | 'details'
            let clipBoard = null; // { op: 'copy' | 'cut', path }

            body.innerHTML = `
                <div id="ex-menu-host"></div>
                <div class="app-toolbar">
                    <button class="retro-btn" id="ex-back">← Back</button>
                    <button class="retro-btn" id="ex-up">↑ Up</button>
                    <span style="margin:0 2px;border-left:1px solid var(--win-dark);height:18px;"></span>
                    <button class="retro-btn" id="ex-new">+ New File</button>
                    <button class="retro-btn" id="ex-mkdir">+ Folder</button>
                    <button class="retro-btn" id="ex-view">View: Icons</button>
                    <button class="retro-btn" id="ex-props" style="margin-left:auto;">Properties</button>
                </div>
                <div class="app-toolbar" style="padding:2px 6px;">
                    <span style="opacity:0.8;">Address:</span>
                    <input class="retro-input" id="ex-addr" style="flex:1;" readonly />
                    <button class="retro-btn" id="ex-ref">Refresh</button>
                </div>
                <div class="explorer-split">
                    <div class="explorer-tree" id="ex-tree"></div>
                    <div class="explorer-grid" id="ex-grid"></div>
                </div>
                <div class="app-statusbar">
                    <span id="ex-status">Ready</span>
                    <span id="ex-space">My Computer</span>
                </div>
            `;

            const addrEl = body.querySelector('#ex-addr');
            const treeEl = body.querySelector('#ex-tree');
            const gridEl = body.querySelector('#ex-grid');
            const statusEl = body.querySelector('#ex-status');
            const spaceEl = body.querySelector('#ex-space');
            const viewBtn = body.querySelector('#ex-view');
            const ctxMenu = document.getElementById('file-context-menu');

            const NODES = [
                { label: 'My Computer', path: 'MY_COMPUTER', winIcon: 'my_computer', kIcon: 7 },
                { label: '3½ Floppy (A:)', path: 'A:', winIcon: 'floppy', kIcon: 3 },
                { label: 'Local Disk (C:)', path: 'C:', winIcon: 'disk_c', kIcon: 50 },
                { label: '  My Documents', path: 'C:/MY DOCUMENTS', winIcon: 'folder', kIcon: 45 },
                { label: '  Windows', path: 'C:/WINDOWS', winIcon: 'windows', kIcon: 0 },
                { label: '  Dev Projects', path: 'C:/DEV', winIcon: 'wordpad', kIcon: 58 },
                { label: '  Games Folder', path: 'C:/GAMES', winIcon: 'games', kIcon: 35 },
                { label: 'CD-ROM (D:)', path: 'D:', winIcon: 'cdrom', kIcon: 51 },
                { label: 'Recycle Bin', path: 'RECYCLE', winIcon: 'recycle_empty', kIcon: 8 },
            ];

            function navigate(nextPath, pushHist = true) {
                if (nextPath === 'A:') window.RetroKernel?.playFloppySeek();
                cwd = nextPath;
                selectedPath = null;
                if (pushHist) {
                    hist.splice(histIdx + 1);
                    hist.push(cwd);
                    histIdx = hist.length - 1;
                }
                render();
            }

            async function createNewFile() {
                if (cwd === 'RECYCLE' || cwd === 'MY_COMPUTER') cwd = 'C:/MY DOCUMENTS';
                const name = await winCtx.wm.promptDialog({ title: 'New Text Document', label: 'File name:', value: `DOC_${Date.now().toString().slice(-4)}.TXT` });
                if (!name) return;
                window.KosVFS.write(window.KosVFS.resolve(cwd, name), '');
                render();
            }

            async function createNewFolder() {
                if (cwd === 'RECYCLE' || cwd === 'MY_COMPUTER') cwd = 'C:/MY DOCUMENTS';
                const name = await winCtx.wm.promptDialog({ title: 'New Folder', label: 'Folder name:', value: 'New Folder' });
                if (!name) return;
                window.KosVFS.mkdir(window.KosVFS.resolve(cwd, name));
                render();
            }

            function openItem(it) {
                if (it.app) winCtx.wm.openApp(it.app, it.params);
                else if (it.isDir) navigate(it.path);
                else if (it.name.endsWith('.C') || it.name.endsWith('.ASM') || it.name.endsWith('.JS')) {
                    winCtx.wm.openApp('devstudio', { file: it.path });
                } else winCtx.wm.openApp('notepad', { file: it.path });
            }

            function showFileContextMenu(e, it) {
                e.preventDefault();
                e.stopPropagation();
                if (!ctxMenu) return;
                const actions = [
                    { label: 'Open', bold: true, action: () => openItem(it) },
                    ...(!it.isDir && !it.app ? [{ label: 'Edit in Notepad', action: () => winCtx.wm.openApp('notepad', { file: it.path }) }] : []),
                    { sep: true },
                    { label: 'Cut', action: () => { clipBoard = { op: 'cut', path: it.path, name: it.name }; } },
                    { label: 'Copy', action: () => { clipBoard = { op: 'copy', path: it.path, name: it.name }; } },
                    ...(clipBoard ? [{
                        label: `Paste (${clipBoard.name})`,
                        action: async () => {
                            if (cwd === 'MY_COMPUTER' || cwd === 'RECYCLE') return;
                            const txt = await window.KosVFS.read(clipBoard.path);
                            if (txt !== null) {
                                const dst = window.KosVFS.resolve(cwd, clipBoard.name);
                                window.KosVFS.write(dst, txt);
                                if (clipBoard.op === 'cut') window.KosVFS.remove(clipBoard.path, true);
                                clipBoard = null;
                                render();
                            }
                        },
                    }] : []),
                    { sep: true },
                    {
                        label: 'Rename',
                        action: async () => {
                            const nextName = await winCtx.wm.promptDialog({ title: 'Rename', label: 'New name:', value: it.name });
                            if (!nextName || nextName === it.name) return;
                            const content = await window.KosVFS.read(it.path);
                            const parent = it.path.split('/').slice(0, -1).join('/') || 'C:';
                            if (content !== null) {
                                window.KosVFS.write(window.KosVFS.resolve(parent, nextName), content);
                                window.KosVFS.remove(it.path, true);
                                render();
                            }
                        },
                    },
                    {
                        label: 'Delete',
                        action: async () => {
                            const ans = await winCtx.wm.confirm({ title: 'Confirm File Delete', message: `Are you sure you want to send '${it.name}' to the Recycle Bin?` });
                            if (ans === 'Yes') {
                                window.KosVFS.remove(it.path);
                                window.RetroDesktop?.render();
                                render();
                            }
                        },
                    },
                    { sep: true },
                    { label: 'Properties', action: () => winCtx.wm.showFileProperties(it) },
                ];
                ctxMenu.innerHTML = '';
                actions.forEach((a) => {
                    if (a.sep) {
                        const s = document.createElement('div'); s.className = 'start-sep'; ctxMenu.appendChild(s); return;
                    }
                    const b = document.createElement('button');
                    b.className = 'start-item';
                    if (a.bold) b.style.fontWeight = 'bold';
                    b.textContent = a.label;
                    b.addEventListener('click', () => { ctxMenu.classList.add('hidden'); a.action(); });
                    ctxMenu.appendChild(b);
                });
                ctxMenu.style.left = `${Math.min(e.clientX, window.innerWidth - 205)}px`;
                ctxMenu.style.top = `${Math.min(e.clientY, window.innerHeight - 250)}px`;
                ctxMenu.classList.remove('hidden');
            }

            winCtx.wm.attachMenuBar(body.querySelector('#ex-menu-host'), [
                {
                    label: 'File',
                    items: [
                        { label: 'New Text Document', action: createNewFile },
                        { label: 'New Folder', action: createNewFolder },
                        { sep: true },
                        { label: 'Close', action: () => winCtx.close() },
                    ],
                },
                {
                    label: 'View',
                    items: [
                        { label: 'Large Icons', checked: () => viewMode === 'icons', action: () => { viewMode = 'icons'; render(); } },
                        { label: 'Details', checked: () => viewMode === 'details', action: () => { viewMode = 'details'; render(); } },
                        { sep: true },
                        { label: 'Refresh', shortcut: 'F5', action: render },
                    ],
                },
                {
                    label: 'Tools',
                    items: [
                        { label: 'Find Files or Folders...', action: () => winCtx.wm.openApp('find') },
                        { label: 'Open MS-DOS Prompt', action: () => winCtx.wm.openApp('terminal') },
                    ],
                },
                {
                    label: 'Help',
                    items: [
                        { label: 'About Windows 98', action: () => winCtx.wm.showAbout('Windows Explorer', 'My Computer Shell 4.72') },
                    ],
                },
            ]);

            function render() {
                window.RetroKernel?.blinkDisk();
                const displayPath = cwd === 'MY_COMPUTER' ? 'My Computer' : cwd === 'RECYCLE' ? 'Recycle Bin' : window.KosVFS.toDosPath(cwd);
                addrEl.value = displayPath;
                winCtx.setTitle(displayPath);
                viewBtn.textContent = viewMode === 'icons' ? 'View: Icons' : 'View: Details';
                spaceEl.textContent = cwd.startsWith('C:') ? '1.21 GB free (Local Disk)' : cwd === 'A:' ? '1.38 MB free (3½ Floppy)' : 'System';

                treeEl.innerHTML = '';
                NODES.forEach((n) => {
                    const b = document.createElement('button');
                    b.className = 'explorer-node' + (cwd === n.path ? ' active' : '');
                    b.innerHTML = `${window.RetroOS.renderIconHtml(n.winIcon, n.kIcon, 16)} <span style="white-space:pre;">${n.label}</span>`;
                    b.addEventListener('click', () => navigate(n.path));
                    treeEl.appendChild(b);
                });

                gridEl.innerHTML = '';
                gridEl.className = 'explorer-grid' + (viewMode === 'details' ? ' details-view' : '');

                if (cwd === 'MY_COMPUTER') {
                    const roots = [
                        { name: '3½ Floppy (A:)', path: 'A:', isDir: true, winIcon: 'floppy', kIcon: 3 },
                        { name: 'Local Disk (C:)', path: 'C:', isDir: true, winIcon: 'disk_c', kIcon: 50 },
                        { name: 'Retro CD (D:)', path: 'D:', isDir: true, winIcon: 'cdrom', kIcon: 51 },
                        { name: 'Control Panel', app: 'control', winIcon: 'control_panel', kIcon: 6 },
                        { name: 'Printers & Dial-Up', app: 'sysinfo', winIcon: 'network', kIcon: 33 },
                        { name: 'Recycle Bin', path: 'RECYCLE', isDir: true, winIcon: 'recycle_empty', kIcon: 8 },
                    ];
                    statusEl.textContent = `${roots.length} object(s)`;
                    roots.forEach((it) => {
                        const b = document.createElement('button');
                        b.className = 'explorer-item' + (selectedPath === (it.path || it.app) ? ' selected' : '');
                        b.innerHTML = `${window.RetroOS.renderIconHtml(it.winIcon, it.kIcon, 32)}<span>${it.name}</span>`;
                        b.addEventListener('click', () => { selectedPath = it.path || it.app; render(); });
                        b.addEventListener('dblclick', () => openItem(it));
                        gridEl.appendChild(b);
                    });
                    return;
                }

                if (cwd === 'RECYCLE') {
                    const bin = window.KosVFS.getRecycleBin();
                    statusEl.textContent = `${bin.length} deleted item(s)`;
                    if (!bin.length) {
                        gridEl.innerHTML = '<div style="grid-column:1/-1;padding:16px;color:#666;">Recycle Bin is empty.</div>';
                        return;
                    }
                    bin.forEach((item, idx) => {
                        const b = document.createElement('button');
                        b.className = 'explorer-item';
                        b.innerHTML = `${window.RetroOS.renderIconHtml('file', 95, 32)}<span>${item.path}<br/><small>(Dbl-click restore)</small></span>`;
                        b.addEventListener('dblclick', () => { window.KosVFS.restoreRecycled(idx); render(); window.RetroDesktop?.render(); });
                        gridEl.appendChild(b);
                    });
                    return;
                }

                const items = window.KosVFS.list(cwd);
                statusEl.textContent = `${items.length} object(s)`;
                if (!items.length) {
                    gridEl.innerHTML = '<div style="grid-column:1/-1;padding:16px;color:#666;">Folder is empty.</div>';
                    return;
                }

                if (viewMode === 'details') {
                    const tbl = document.createElement('table');
                    tbl.className = 'explorer-details-table';
                    tbl.innerHTML = `<thead><tr><th>Name</th><th>Size</th><th>Type</th><th>Modified</th></tr></thead><tbody></tbody>`;
                    const tb = tbl.querySelector('tbody');
                    items.forEach((it) => {
                        const tr = document.createElement('tr');
                        if (selectedPath === it.path) tr.className = 'selected';
                        tr.innerHTML = `
                            <td style="display:flex;align-items:center;gap:6px;">${window.RetroOS.renderIconHtml(it.winIcon, 0, 16)} ${it.name}</td>
                            <td>${it.isDir ? '' : `${it.size} B`}</td>
                            <td>${it.isDir ? 'File Folder' : 'File'}</td>
                            <td>${it.mtime}</td>
                        `;
                        tr.addEventListener('click', () => { selectedPath = it.path; render(); });
                        tr.addEventListener('dblclick', () => openItem(it));
                        tr.addEventListener('contextmenu', (e) => showFileContextMenu(e, it));
                        tb.appendChild(tr);
                    });
                    gridEl.appendChild(tbl);
                } else {
                    items.forEach((it) => {
                        const b = document.createElement('button');
                        b.className = 'explorer-item' + (selectedPath === it.path ? ' selected' : '');
                        b.innerHTML = `${window.RetroOS.renderIconHtml(it.winIcon, 0, 32)}<span style="word-break:break-word;">${it.name}</span>`;
                        b.addEventListener('click', () => {
                            selectedPath = it.path;
                            gridEl.querySelectorAll('.explorer-item').forEach((x) => x.classList.remove('selected'));
                            b.classList.add('selected');
                        });
                        b.addEventListener('dblclick', () => openItem(it));
                        b.addEventListener('contextmenu', (e) => showFileContextMenu(e, it));
                        gridEl.appendChild(b);
                    });
                }
            }

            const onDocClick = (e) => { if (!e.target.closest('#file-context-menu')) ctxMenu?.classList.add('hidden'); };
            document.addEventListener('click', onDocClick);
            winCtx.onClose(() => document.removeEventListener('click', onDocClick));

            body.querySelector('#ex-back').addEventListener('click', () => {
                if (histIdx > 0) { histIdx--; navigate(hist[histIdx], false); }
            });
            body.querySelector('#ex-up').addEventListener('click', () => {
                if (cwd === 'MY_COMPUTER') return;
                if (cwd === 'RECYCLE' || /^[A-Z]:$/.test(cwd)) navigate('MY_COMPUTER');
                else { const p = cwd.split('/'); p.pop(); navigate(p.join('/') || 'C:'); }
            });
            body.querySelector('#ex-ref').addEventListener('click', render);
            body.querySelector('#ex-new').addEventListener('click', createNewFile);
            body.querySelector('#ex-mkdir').addEventListener('click', createNewFolder);
            body.querySelector('#ex-view').addEventListener('click', () => { viewMode = viewMode === 'icons' ? 'details' : 'icons'; render(); });
            body.querySelector('#ex-props').addEventListener('click', () => {
                if (selectedPath) {
                    const it = window.KosVFS.list(cwd).find((x) => x.path === selectedPath);
                    if (it) return winCtx.wm.showFileProperties(it);
                }
                winCtx.wm.openApp('sysinfo');
            });

            render();
        },
    });
})();
