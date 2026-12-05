(() => {
    window.RetroOS.registerApp('find', {
        title: 'Find: All Files',
        winIcon: 'search',
        kolibriIcon: 49,
        surface: 'flush',
        width: 560,
        height: 410,
        x: 205,
        y: 65,
        render(body, winCtx) {
            body.innerHTML = `
                <div style="padding:10px;border-bottom:1px solid var(--win-dark);">
                    <div style="display:grid;grid-template-columns:110px 1fr auto;gap:6px;align-items:center;">
                        <label>Named:</label>
                        <input id="fn-name" class="retro-input" placeholder="*.* or *.TXT, HELLO, PINBALL..." value="*.TXT" />
                        <button id="fn-go" class="retro-btn default-btn" style="min-width:86px;justify-content:center;">Find Now</button>

                        <label>Containing text:</label>
                        <input id="fn-txt" class="retro-input" placeholder="(optional text inside file)" />
                        <button id="fn-clr" class="retro-btn" style="min-width:86px;justify-content:center;">New Search</button>

                        <label>Look in:</label>
                        <select id="fn-root" class="retro-select">
                            <option value="C:">Local Disk (C:)</option>
                            <option value="C:/DEV">C:\\DEV</option>
                            <option value="C:/WINDOWS">C:\\WINDOWS</option>
                            <option value="C:/GAMES">C:\\GAMES</option>
                            <option value="C:/MY DOCUMENTS">C:\\MY DOCUMENTS</option>
                        </select>
                        <span></span>
                    </div>
                </div>
                <div class="inset-bevel" style="flex:1;margin:8px;background:#fff;overflow:auto;padding:0;">
                    <table class="explorer-details-table">
                        <thead><tr><th>Name</th><th>In Folder</th><th>Size</th><th>Type</th></tr></thead>
                        <tbody id="fn-rows"></tbody>
                    </table>
                </div>
                <div class="app-statusbar"><span id="fn-stat">Ready</span><span>Double-click any result to open</span></div>
            `;

            const nameEl = body.querySelector('#fn-name');
            const txtEl = body.querySelector('#fn-txt');
            const rootEl = body.querySelector('#fn-root');
            const rowsEl = body.querySelector('#fn-rows');
            const statEl = body.querySelector('#fn-stat');

            async function search() {
                window.RetroKernel?.setBusy(240);
                const rawPat = nameEl.value.trim().toLowerCase() || '*';
                const textQ = txtEl.value.trim().toLowerCase();
                const regex = new RegExp('^' + rawPat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
                const exactOrSub = rawPat.includes('*') || rawPat.includes('?') ? (n) => regex.test(n) : (n) => n.toLowerCase().includes(rawPat);

                const matches = [];
                function walk(dir) {
                    window.KosVFS.list(dir).forEach((it) => {
                        if (it.isDir) walk(it.path);
                        else if (exactOrSub(it.name)) matches.push(it);
                    });
                }
                walk(rootEl.value);

                const finalHits = [];
                for (const m of matches) {
                    if (textQ) {
                        const content = await window.KosVFS.read(m.path);
                        if (!content || !content.toLowerCase().includes(textQ)) continue;
                    }
                    finalHits.push(m);
                }

                statEl.textContent = `${finalHits.length} file(s) found`;
                rowsEl.innerHTML = finalHits.length
                    ? ''
                    : '<tr><td colspan="4" style="padding:12px;color:#666;">There are no items to show in this view.</td></tr>';

                finalHits.forEach((it) => {
                    const tr = document.createElement('tr');
                    const folder = it.path.split('/').slice(0, -1).join('/') || 'C:';
                    tr.innerHTML = `
                        <td style="display:flex;align-items:center;gap:5px;">${window.RetroOS.renderIconHtml(it.winIcon, 0, 16)} ${it.name}</td>
                        <td>${window.KosVFS.toDosPath(folder)}</td>
                        <td>${it.size} B</td>
                        <td>${it.app ? 'Application' : 'Document'}</td>
                    `;
                    tr.addEventListener('dblclick', () => {
                        if (it.app) winCtx.wm.openApp(it.app);
                        else if (it.name.endsWith('.C') || it.name.endsWith('.ASM') || it.name.endsWith('.JS')) winCtx.wm.openApp('devstudio', { file: it.path });
                        else winCtx.wm.openApp('notepad', { file: it.path });
                    });
                    rowsEl.appendChild(tr);
                });
            }

            body.querySelector('#fn-go').addEventListener('click', search);
            body.querySelector('#fn-clr').addEventListener('click', () => { nameEl.value = '*'; txtEl.value = ''; rowsEl.innerHTML = ''; statEl.textContent = 'Ready'; });
            nameEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') search(); });
            txtEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') search(); });
            search();
        },
    });
})();
