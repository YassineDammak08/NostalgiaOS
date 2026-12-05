(() => {
    window.RetroOS.registerApp('notepad', {
        title: 'Untitled - Notepad',
        winIcon: 'notepad',
        kolibriIcon: 9,
        surface: 'flush',
        width: 590,
        height: 430,
        x: 195,
        y: 65,
        async render(body, winCtx, params) {
            let file = params?.file || 'C:/README.TXT';
            let dirty = false;
            let wordWrap = true;

            body.innerHTML = `
                <div id="np-menu-host"></div>
                <textarea id="np-area" spellcheck="false" style="flex:1;border:none;outline:none;resize:none;padding:6px 8px;font-family:'DroidSansMono','Courier New',monospace;font-size:13px;background:#ffffff;color:#000000;user-select:text;white-space:pre-wrap;"></textarea>
                <div class="app-statusbar">
                    <span id="np-path">${window.KosVFS.toDosPath(file)}</span>
                    <span id="np-stat">Ln 1, Col 1</span>
                </div>
            `;

            const area = body.querySelector('#np-area');
            const pathEl = body.querySelector('#np-path');
            const statEl = body.querySelector('#np-stat');

            function updateTitle() {
                const base = file ? file.split('/').pop() : 'Untitled';
                winCtx.setTitle(`${dirty ? '*' : ''}${base} - Notepad`);
            }

            function updateCursorPos() {
                const pos = area.selectionStart || 0;
                const slice = area.value.slice(0, pos).split('\n');
                const ln = slice.length;
                const col = slice[slice.length - 1].length + 1;
                statEl.textContent = `Ln ${ln}, Col ${col} • ${area.value.length} chars`;
            }

            async function load(p) {
                file = p;
                pathEl.textContent = p ? window.KosVFS.toDosPath(p) : 'Untitled';
                area.value = p ? ((await window.KosVFS.read(p)) ?? '') : '';
                dirty = false;
                updateTitle();
                updateCursorPos();
            }

            async function saveCurrent() {
                if (!file) return saveAs();
                window.RetroKernel?.blinkDisk();
                window.KosVFS.write(file, area.value);
                window.RetroOS.addRecentDoc(file);
                window.RetroWM.refreshShellLabels();
                dirty = false;
                updateTitle();
            }

            async function saveAs() {
                const chosen = await winCtx.wm.saveFileDialog('C:/MY DOCUMENTS', file ? file.split('/').pop() : 'NOTE.TXT');
                if (!chosen) return;
                file = chosen;
                pathEl.textContent = window.KosVFS.toDosPath(file);
                await saveCurrent();
            }

            async function checkDiscard() {
                if (!dirty) return true;
                const ans = await winCtx.wm.confirm({
                    title: 'Notepad',
                    message: `The text in the ${file || 'Untitled'} file has changed.\nDo you want to save the changes?`,
                    buttons: ['Yes', 'No', 'Cancel'],
                });
                if (ans === 'Yes') { await saveCurrent(); return true; }
                return ans === 'No';
            }

            winCtx.wm.attachMenuBar(body.querySelector('#np-menu-host'), [
                {
                    label: 'File',
                    items: [
                        { label: 'New', shortcut: 'Ctrl+N', action: async () => { if (await checkDiscard()) load(''); } },
                        { label: 'Open...', shortcut: 'Ctrl+O', action: async () => {
                            if (!(await checkDiscard())) return;
                            const chosen = await winCtx.wm.openFileDialog('C:/MY DOCUMENTS');
                            if (chosen) load(chosen);
                        } },
                        { label: 'Save', shortcut: 'Ctrl+S', action: saveCurrent },
                        { label: 'Save As...', action: saveAs },
                        { sep: true },
                        { label: 'Exit', action: async () => { if (await checkDiscard()) winCtx.close(); } },
                    ],
                },
                {
                    label: 'Edit',
                    items: [
                        { label: 'Select All', shortcut: 'Ctrl+A', action: () => { area.focus(); area.select(); } },
                        { label: 'Time/Date', shortcut: 'F5', action: () => { area.value += (area.value ? '\n' : '') + new Date().toLocaleString(); dirty = true; updateTitle(); updateCursorPos(); } },
                        { sep: true },
                        { label: 'Word Wrap', checked: () => wordWrap, action: () => { wordWrap = !wordWrap; area.style.whiteSpace = wordWrap ? 'pre-wrap' : 'pre'; } },
                    ],
                },
                {
                    label: 'Search',
                    items: [
                        {
                            label: 'Find...',
                            action: async () => {
                                const q = await winCtx.wm.promptDialog({ title: 'Find', label: 'Find what:', value: '' });
                                if (!q) return;
                                const idx = area.value.toLowerCase().indexOf(q.toLowerCase(), (area.selectionEnd || 0));
                                const hit = idx >= 0 ? idx : area.value.toLowerCase().indexOf(q.toLowerCase());
                                if (hit >= 0) { area.focus(); area.setSelectionRange(hit, hit + q.length); updateCursorPos(); }
                                else winCtx.wm.alert({ title: 'Notepad', message: `Cannot find "${q}"`, icon: 'info' });
                            },
                        },
                    ],
                },
                {
                    label: 'Help',
                    items: [
                        { label: 'About Notepad', action: () => winCtx.wm.showAbout('Notepad', 'Windows 98 Plain Text Editor') },
                    ],
                },
            ]);

            area.addEventListener('input', () => { dirty = true; updateTitle(); updateCursorPos(); });
            area.addEventListener('click', updateCursorPos);
            area.addEventListener('keyup', updateCursorPos);

            const onKey = (e) => {
                if (!winCtx.isFocused()) return;
                if (e.ctrlKey && e.key.toLowerCase() === 's') { e.preventDefault(); saveCurrent(); }
                else if (e.key === 'F5') { e.preventDefault(); area.value += new Date().toLocaleString(); dirty = true; updateTitle(); }
            };
            window.addEventListener('keydown', onKey);
            winCtx.onClose(() => window.removeEventListener('keydown', onKey));

            await load(file);
        },
    });
})();
