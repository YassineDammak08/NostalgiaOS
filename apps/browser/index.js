(() => {
    window.RetroOS.registerApp('browser', {
        title: 'Microsoft Internet Explorer',
        winIcon: 'ie',
        kolibriIcon: 125,
        surface: 'flush',
        width: 650,
        height: 480,
        x: 185,
        y: 52,
        render(body, winCtx) {
            body.innerHTML = `
                <div class="app-toolbar">
                    <button class="retro-btn" id="ie-home">Home</button>
                    <button class="retro-btn" id="ie-wel">KolibriOS Welcome</button>
                    <button class="retro-btn" id="ie-docs">System Docs</button>
                    <input class="retro-input" id="ie-url" value="http://home.retro98.lan/" style="flex:1;min-width:160px;" />
                    <button class="retro-btn" id="ie-go">Go</button>
                </div>
                <div id="ie-view" style="flex:1;background:#fff;color:#000;overflow:auto;padding:16px;"></div>
                <div class="app-statusbar"><span id="ie-st">Done</span><span>Internet zone</span></div>
            `;
            const view = body.querySelector('#ie-view'), urlEl = body.querySelector('#ie-url'), stEl = body.querySelector('#ie-st');

            function showHome() {
                urlEl.value = 'http://home.retro98.lan/';
                stEl.textContent = 'Done';
                view.innerHTML = `
                    <div style="border-bottom:2px solid #000080;padding-bottom:8px;margin-bottom:12px;display:flex;align-items:center;gap:10px;">
                        <img src="/assets/icons/kolibri.png" width="36" height="36" alt="" />
                        <div>
                            <h2 style="margin:0;color:#000080;">NostalgiaOS — Intranet &amp; Help Portal</h2>
                            <div style="font-size:11px;color:#555;">Best viewed at 800×600 • Offline Classic Computing Suite</div>
                        </div>
                    </div>
                    <p>Welcome! Launch retro applications, classic 90s games, or read documentation below:</p>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0;">
                        <button class="retro-btn" data-app="pinball">Play 3D Pinball Space Cadet</button>
                        <button class="retro-btn" data-app="doom">Play DOOM (1993)</button>
                        <button class="retro-btn" data-app="solitaire">Play Solitaire</button>
                        <button class="retro-btn" data-app="terminal">Open MS-DOS Prompt</button>
                        <button class="retro-btn" data-app="control">Themes &amp; Icons</button>
                    </div>
                    <h3>Documentation</h3>
                    <ul>
                        <li><a href="#welcome" id="lnk-wel">KolibriOS Welcome Notes &amp; Contributors</a></li>
                        <li><a href="#hotkeys" id="lnk-hk">Keyboard Shortcuts (HOT_KEYS.TXT)</a></li>
                        <li><a href="#readme" id="lnk-rm">NostalgiaOS README.TXT</a></li>
                    </ul>
                `;
                view.querySelectorAll('[data-app]').forEach((b) => b.addEventListener('click', () => winCtx.wm.openApp(b.dataset.app)));
                view.querySelector('#lnk-wel').addEventListener('click', (e) => { e.preventDefault(); showWelcome(); });
                view.querySelector('#lnk-hk').addEventListener('click', (e) => { e.preventDefault(); showDoc('C:/WINDOWS/DOCS/HOT_KEYS.TXT', 'Hotkeys'); });
                view.querySelector('#lnk-rm').addEventListener('click', (e) => { e.preventDefault(); showDoc('C:/README.TXT', 'README.TXT'); });
            }

            async function showDoc(path, label) {
                urlEl.value = window.KosVFS.toDosPath(path);
                const txt = await window.KosVFS.read(path);
                view.innerHTML = `<h3>${label}</h3><pre style="white-space:pre-wrap;font-family:'DroidSansMono',monospace;font-size:12px;">${(txt || '').replace(/</g, '&lt;')}</pre>`;
            }

            async function showWelcome() {
                urlEl.value = 'C:\\WINDOWS\\WELCOME.HTM';
                const raw = await window.KosVFS.read('C:/WINDOWS/WELCOME.HTM');
                const doc = new DOMParser().parseFromString(raw || '', 'text/html');
                doc.querySelectorAll('kosicon').forEach((el) => {
                    const idx = Math.max(0, parseInt(el.getAttribute('n') || '0', 10));
                    const span = doc.createElement('span');
                    span.className = 'kos-icon32-sm';
                    span.style.cssText = `background-position:0 -${idx * 16}px;vertical-align:text-bottom;margin-right:5px;`;
                    el.replaceWith(span);
                });
                doc.querySelectorAll('img').forEach((img) => {
                    if ((img.getAttribute('src') || '').includes('signs.png')) {
                        img.setAttribute('src', '/assets/icons/signs.png');
                        img.style.cssText = 'display:block;max-width:100%;height:auto;border:1px solid #888;margin-top:10px;';
                    }
                });
                doc.querySelectorAll('a').forEach((a) => { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noreferrer'); });
                const pre = doc.querySelector('pre');
                view.innerHTML = `<h2 style="color:#1bb71a;margin-top:0;">Welcome to KolibriOS</h2><div style="white-space:pre-wrap;font-size:12px;">${pre ? pre.innerHTML : doc.body.innerHTML}</div>`;
            }

            body.querySelector('#ie-home').addEventListener('click', showHome);
            body.querySelector('#ie-wel').addEventListener('click', showWelcome);
            body.querySelector('#ie-docs').addEventListener('click', () => showDoc('C:/WINDOWS/DOCS/CREDITS.TXT', 'KolibriOS Credits'));
            body.querySelector('#ie-go').addEventListener('click', showHome);
            showHome();
        },
    });
})();
