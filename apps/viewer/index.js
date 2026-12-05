(() => {
    window.RetroOS.registerApp('viewer', {
        title: 'Imaging — Wallpaper Viewer',
        winIcon: 'viewer',
        kolibriIcon: 70,
        surface: 'flush',
        width: 620,
        height: 455,
        x: 195,
        y: 65,
        render(body, winCtx) {
            const st = window.RetroOS.getState();
            let sel = window.RetroOS.WALLPAPERS.find((w) => w.file === st.wallpaper) || window.RetroOS.WALLPAPERS[0];
            let mode = st.wallpaperMode || 'cover';

            body.innerHTML = `
                <div class="app-toolbar">
                    <strong id="vw-lbl">${sel.label}</strong>
                    <select id="vw-mode" class="retro-input" style="width:105px;margin-left:auto;">
                        ${['cover','tile','center','stretch'].map((m) => `<option value="${m}" ${m===mode?'selected':''}>${m}</option>`).join('')}
                    </select>
                    <button class="retro-btn" id="vw-set">Set Wallpaper</button>
                </div>
                <div style="flex:1;background:#111;display:flex;align-items:center;justify-content:center;padding:8px;overflow:hidden;">
                    <img id="vw-img" src="/assets/wallpapers/${encodeURIComponent(sel.file)}" alt="" style="max-width:100%;max-height:100%;object-fit:contain;" />
                </div>
                <div style="display:flex;gap:6px;overflow-x:auto;padding:6px;background:var(--win-face);border-top:1px solid #808080;" id="vw-thumbs"></div>
            `;
            const thumbs = body.querySelector('#vw-thumbs'), img = body.querySelector('#vw-img'), lbl = body.querySelector('#vw-lbl'), modeEl = body.querySelector('#vw-mode');
            window.RetroOS.WALLPAPERS.forEach((w) => {
                const b = document.createElement('button');
                b.className = 'retro-btn';
                b.style.flexDirection = 'column';
                b.style.padding = '3px';
                b.innerHTML = `<img src="/assets/wallpapers/${encodeURIComponent(w.file)}" width="58" height="34" style="object-fit:cover;" alt=""/><span style="font-size:10px;">${w.label}</span>`;
                b.addEventListener('click', () => {
                    sel = w; mode = w.mode;
                    lbl.textContent = `${w.label} (${w.author})`;
                    img.src = `/assets/wallpapers/${encodeURIComponent(w.file)}`;
                    modeEl.value = mode;
                });
                thumbs.appendChild(b);
            });
            modeEl.addEventListener('change', () => (mode = modeEl.value));
            body.querySelector('#vw-set').addEventListener('click', () => {
                winCtx.wm.applyWallpaper(sel.file, mode);
                winCtx.wm.notify('Display', `Wallpaper set to ${sel.label}`, 2);
            });
        },
    });
})();
