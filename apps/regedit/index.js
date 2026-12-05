(() => {
    window.RetroOS.registerApp('regedit', {
        title: 'Registry Editor',
        winIcon: 'regedit',
        kolibriIcon: 80,
        surface: 'flush',
        width: 560,
        height: 400,
        x: 205,
        y: 80,
        render(body) {
            const st = window.RetroOS.getState();
            const KEYS = [
                { path: 'HKCU\\Control Panel\\Desktop', data: () => ({ Wallpaper: st.wallpaper, WallpaperMode: st.wallpaperMode, IconPack: st.iconPack, SingleClick: String(st.singleClickIcons) }) },
                { path: 'HKCU\\Control Panel\\Appearance', data: () => ({ Theme: st.theme, KolibriSkin: st.kolibriSkin, SoundEnabled: String(st.soundEnabled) }) },
                { path: 'HKLM\\SOFTWARE\\RetroOS\\CurrentVersion', data: () => ({ ProductName: 'RetroOS 98', Version: '4.10.1998', RegisteredOwner: st.lastUser }) },
                { path: 'HKLM\\SYSTEM\\Environment', data: () => st.env },
            ];
            let sel = 0;
            body.innerHTML = `
                <div class="explorer-split">
                    <div class="explorer-tree" id="rg-tree" style="width:225px;"></div>
                    <div style="flex:1;background:#fff;padding:6px;overflow:auto;">
                        <table style="width:100%;border-collapse:collapse;font-size:12px;">
                            <thead><tr style="background:#dfdfdf;text-align:left;"><th style="padding:4px 6px;">Name</th><th style="padding:4px 6px;">Data</th></tr></thead>
                            <tbody id="rg-vals"></tbody>
                        </table>
                    </div>
                </div>
                <div class="app-statusbar"><span id="rg-cur"></span></div>
            `;
            const tree = body.querySelector('#rg-tree'), vals = body.querySelector('#rg-vals'), curEl = body.querySelector('#rg-cur');
            function draw() {
                tree.innerHTML = '';
                KEYS.forEach((k, i) => {
                    const b = document.createElement('button');
                    b.className = 'explorer-node' + (i === sel ? ' active' : '');
                    b.textContent = k.path;
                    b.addEventListener('click', () => { sel = i; draw(); });
                    tree.appendChild(b);
                });
                const cur = KEYS[sel];
                curEl.textContent = cur.path;
                vals.innerHTML = Object.entries(cur.data()).map(([k, v]) => `<tr style="border-top:1px solid #eee;"><td style="padding:4px 6px;font-weight:bold;">${k}</td><td style="padding:4px 6px;font-family:'DroidSansMono',monospace;">${v}</td></tr>`).join('');
            }
            draw();
        },
    });
})();
