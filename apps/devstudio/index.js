(() => {
    window.RetroOS.registerApp('devstudio', {
        title: 'Developer Studio 98 (C / FASM / JS / Hex)',
        winIcon: 'wordpad',
        kolibriIcon: 58,
        surface: 'flush',
        width: 640,
        height: 460,
        x: 185,
        y: 60,
        async render(body, winCtx, params) {
            const FILES = ['C:/DEV/HELLO.C', 'C:/DEV/EXAMPLE.ASM', 'C:/DEV/HELLO.JS', 'C:/DEV/BUILD.BAT'];
            let curFile = params?.file || 'C:/DEV/HELLO.C';
            body.innerHTML = `
                <div class="app-toolbar">
                    <select id="ds-sel" class="retro-input" style="width:200px;">
                        ${FILES.map((f) => `<option value="${f}">${window.KosVFS.toDosPath(f)}</option>`).join('')}
                    </select>
                    <button class="retro-btn" id="ds-save">Save</button>
                    <button class="retro-btn" id="ds-run">Build &amp; Run</button>
                    <button class="retro-btn" id="ds-hex">Hex Dump</button>
                </div>
                <textarea id="ds-src" spellcheck="false" style="flex:1;border:none;outline:none;resize:none;padding:8px 10px;font-family:'DroidSansMono',monospace;font-size:12.5px;background:#0a1526;color:#f5e98a;user-select:text;"></textarea>
                <pre id="ds-out" style="margin:0;height:96px;background:#000;color:#42f584;padding:8px;font-family:'DroidSansMono',monospace;font-size:12px;overflow:auto;border-top:2px solid #808080;">Ready.</pre>
            `;
            const sel = body.querySelector('#ds-sel'), srcEl = body.querySelector('#ds-src'), outEl = body.querySelector('#ds-out');
            if (!FILES.includes(curFile)) {
                const o = document.createElement('option'); o.value = curFile; o.textContent = window.KosVFS.toDosPath(curFile); sel.appendChild(o);
            }
            sel.value = curFile;
            async function load(p) {
                curFile = p;
                srcEl.value = (await window.KosVFS.read(p)) ?? '';
                outEl.textContent = `Loaded ${window.KosVFS.toDosPath(p)} (${srcEl.value.length} bytes).`;
            }
            sel.addEventListener('change', () => load(sel.value));
            body.querySelector('#ds-save').addEventListener('click', () => {
                window.KosVFS.write(curFile, srcEl.value);
                outEl.textContent = `Saved ${window.KosVFS.toDosPath(curFile)}.`;
            });
            body.querySelector('#ds-run').addEventListener('click', () => {
                window.KosVFS.write(curFile, srcEl.value);
                if (curFile.endsWith('.JS')) {
                    const logs = [];
                    try { new Function('console', srcEl.value)({ log: (...a) => logs.push(a.join(' ')) }); outEl.textContent = logs.join('\n') || 'Executed cleanly.'; }
                    catch (e) { outEl.textContent = 'Runtime Error: ' + e.message; }
                } else if (curFile.endsWith('.C')) {
                    const prints = [...srcEl.value.matchAll(/printf\s*\(\s*"([^"]*)"/g)].map((m) => m[1].replace(/\\n/g, ''));
                    outEl.textContent = `DJGPP GCC 2.8.1: 0 errors.\nOutput:\n${prints.join('\n') || '(ok)'}`;
                } else {
                    outEl.textContent = `FASM 1.73: Assembled ${srcEl.value.split('\n').length} lines -> ${srcEl.value.split('\n').length * 14} bytes binary.`;
                }
            });
            body.querySelector('#ds-hex').addEventListener('click', () => {
                const bytes = new TextEncoder().encode(srcEl.value.slice(0, 128));
                let dump = '';
                for (let off = 0; off < bytes.length; off += 16) {
                    const sl = bytes.slice(off, off + 16);
                    dump += `${off.toString(16).padStart(4,'0')}: ${Array.from(sl).map((b)=>b.toString(16).padStart(2,'0')).join(' ').padEnd(48)} ${Array.from(sl).map((b)=>b>=32&&b<127?String.fromCharCode(b):'.').join('')}\n`;
                }
                outEl.textContent = dump || '(empty)';
            });
            await load(curFile);
        },
    });
})();
