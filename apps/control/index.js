(() => {
    window.RetroOS.registerApp('control', {
        title: 'Display Properties',
        winIcon: 'control_panel',
        kolibriIcon: 6,
        surface: 'flush',
        width: 520,
        height: 470,
        x: 195,
        y: 50,
        render(body, winCtx, params) {
            const st = window.RetroOS.getState();
            let activeTab = params?.tab === 'themes' ? 'appearance' : params?.tab || 'appearance';

            function renderMonitorSvg(wpFile, mode) {
                const url = `/assets/wallpapers/${encodeURIComponent(wpFile)}`;
                const bgSize = mode === 'tile' ? '36px 36px' : mode === 'stretch' ? '100% 100%' : mode === 'center' ? 'auto' : 'cover';
                const bgRep = mode === 'tile' ? 'repeat' : 'no-repeat';
                return `
                    <div style="display:flex;flex-direction:column;align-items:center;margin-bottom:10px;">
                        <div style="width:184px;height:132px;background:#b8b6ad;border:2px solid #808080;box-shadow:inset 1px 1px #fff, inset -1px -1px #404040;border-radius:4px;padding:12px 14px;display:flex;flex-direction:column;align-items:center;">
                            <div style="width:100%;flex:1;background-color:#008080;background-image:url('${url}');background-size:${bgSize};background-repeat:${bgRep};background-position:center;border:2px solid #202020;position:relative;overflow:hidden;">
                                <div style="position:absolute;left:12px;top:12px;width:90px;height:56px;background:var(--win-face);box-shadow:inset -1px -1px #000,inset 1px 1px #fff;">
                                    <div style="height:11px;background:linear-gradient(90deg,var(--win-title-a),var(--win-title-b));color:#fff;font-size:8px;padding:1px 3px;">Active Window</div>
                                    <div style="margin:6px;background:#fff;height:28px;border:1px solid #808080;font-size:8px;padding:2px;color:#000;">Window Text</div>
                                </div>
                            </div>
                            <div style="width:20px;height:4px;background:#3a7a3a;margin-top:5px;align-self:flex-end;"></div>
                        </div>
                        <div style="width:68px;height:14px;background:#9e9c94;border:1px solid #555;"></div>
                        <div style="width:106px;height:7px;background:#8c8a82;border:1px solid #444;"></div>
                    </div>
                `;
            }

            function draw() {
                const cur = window.RetroOS.getState();
                body.innerHTML = `
                    <div class="win-tabs">
                        <button type="button" class="win-tab ${activeTab === 'background' ? 'active' : ''}" data-t="background">Background</button>
                        <button type="button" class="win-tab ${activeTab === 'screensaver' ? 'active' : ''}" data-t="screensaver">Screen Saver</button>
                        <button type="button" class="win-tab ${activeTab === 'appearance' ? 'active' : ''}" data-t="appearance">Appearance &amp; Icons</button>
                        <button type="button" class="win-tab ${activeTab === 'settings' ? 'active' : ''}" data-t="settings">Settings &amp; Monitor</button>
                    </div>

                    <div class="win-tab-body">
                        ${renderMonitorSvg(cur.wallpaper, cur.wallpaperMode)}

                        ${activeTab === 'background' ? `
                            <fieldset class="win-groupbox">
                                <legend>Wallpaper</legend>
                                <div style="display:flex;gap:8px;align-items:flex-end;">
                                    <div style="flex:1;">
                                        <div style="margin-bottom:4px;">Select an HTML Document or a picture:</div>
                                        <select id="cp-wp" class="retro-select" size="5" style="height:88px;">
                                            ${window.RetroOS.WALLPAPERS.map((w) => `<option value="${w.file}" ${w.file === cur.wallpaper ? 'selected' : ''}>${w.label}</option>`).join('')}
                                        </select>
                                    </div>
                                    <div style="width:115px;display:flex;flex-direction:column;gap:6px;">
                                        <label>Display:</label>
                                        <select id="cp-wpmode" class="retro-select">
                                            ${['cover', 'tile', 'center', 'stretch'].map((m) => `<option value="${m}" ${m === cur.wallpaperMode ? 'selected' : ''}>${m}</option>`).join('')}
                                        </select>
                                        <button class="retro-btn" id="cp-wp-apply" style="justify-content:center;">Apply</button>
                                    </div>
                                </div>
                            </fieldset>
                        ` : activeTab === 'screensaver' ? `
                            <fieldset class="win-groupbox">
                                <legend>Screen Saver</legend>
                                <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;">
                                    <select id="cp-ss" class="retro-select" style="flex:1;">
                                        <option value="none" ${cur.screenSaver === 'none' ? 'selected' : ''}>(None)</option>
                                        <option value="mystify" ${cur.screenSaver === 'mystify' ? 'selected' : ''}>Mystify Your Mind</option>
                                        <option value="starfield" ${cur.screenSaver === 'starfield' ? 'selected' : ''}>Starfield Simulation</option>
                                        <option value="marquee" ${cur.screenSaver === 'marquee' ? 'selected' : ''}>Scrolling Marquee</option>
                                    </select>
                                    <button class="retro-btn" id="cp-ss-prev">Preview</button>
                                </div>
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <label>Wait:</label>
                                    <input id="cp-ss-min" type="number" min="0" max="60" value="${cur.screenSaverMinutes ?? 5}" class="retro-input" style="width:58px;" />
                                    <span>minutes (0 = off)</span>
                                </div>
                            </fieldset>
                        ` : activeTab === 'appearance' ? `
                            <fieldset class="win-groupbox">
                                <legend>Windows &amp; OS Theme Scheme</legend>
                                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                                    ${window.RetroOS.THEMES.map((t) => `<button class="retro-btn" style="font-weight:${cur.theme === t.id ? 'bold' : 'normal'};" data-theme="${t.id}">${t.name}</button>`).join('')}
                                </div>
                            </fieldset>
                            <fieldset class="win-groupbox">
                                <legend>Desktop Icon Version</legend>
                                <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
                                    ${Object.entries(window.RetroOS.ICON_PACKS).map(([id, info]) => `<button class="retro-btn" style="font-weight:${cur.iconPack === id ? 'bold' : 'normal'};" data-pack="${id}">${info.label}</button>`).join('')}
                                    <button class="retro-btn" id="cp-museum" style="margin-left:auto;">Icon Museum...</button>
                                </div>
                            </fieldset>
                            ${cur.theme === 'kolibri' && window.RetroOS.kolibriSkins.length ? `
                            <fieldset class="win-groupbox">
                                <legend>KolibriOS Skin Frame</legend>
                                <select id="cp-kskin" class="retro-select">
                                    ${window.RetroOS.kolibriSkins.map((s) => `<option value="${s.id}" ${s.id === cur.kolibriSkin ? 'selected' : ''}>${s.name} (${s.author})</option>`).join('')}
                                </select>
                            </fieldset>` : ''}
                        ` : `
                            <fieldset class="win-groupbox">
                                <legend>Display &amp; Workstation Hardware</legend>
                                <div style="margin-bottom:8px;">Display: <strong>3dfx Voodoo3 3000 AGP</strong> • ${window.innerWidth}×${window.innerHeight} True Color (32-bit)</div>
                                <label style="display:flex;align-items:center;gap:6px;margin-bottom:6px;"><input type="checkbox" id="cp-crt" ${cur.crtMode ? 'checked' : ''} /> Enable subtle CRT monitor scanlines</label>
                                <label style="display:flex;align-items:center;gap:6px;margin-bottom:6px;"><input type="checkbox" id="cp-snd" ${cur.soundEnabled ? 'checked' : ''} /> Play Windows 98 system sound scheme</label>
                                <label style="display:flex;align-items:center;gap:6px;margin-bottom:6px;"><input type="checkbox" id="cp-sgl" ${cur.singleClickIcons ? 'checked' : ''} /> Single-click to open desktop items (Web style)</label>
                                <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" id="cp-boot" ${cur.skipBoot ? 'checked' : ''} /> Skip Award BIOS POST on startup</label>
                            </fieldset>
                        `}
                    </div>

                    <div style="display:flex;justify-content:flex-end;gap:6px;padding:0 8px 8px 8px;">
                        <button class="retro-btn default-btn" id="cp-ok" style="min-width:74px;justify-content:center;">OK</button>
                        <button class="retro-btn" id="cp-cancel" style="min-width:74px;justify-content:center;">Cancel</button>
                    </div>
                `;

                body.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { activeTab = b.dataset.t; draw(); }));
                body.querySelectorAll('[data-theme]').forEach((b) => b.addEventListener('click', () => { winCtx.wm.applyTheme(b.dataset.theme, true); draw(); }));
                body.querySelectorAll('[data-pack]').forEach((b) => b.addEventListener('click', () => { winCtx.wm.applyIconPack(b.dataset.pack); draw(); }));
                body.querySelector('#cp-kskin')?.addEventListener('change', (e) => winCtx.wm.applyKolibriSkinById(e.target.value));
                body.querySelector('#cp-museum')?.addEventListener('click', () => winCtx.wm.openApp('icongallery'));
                body.querySelector('#cp-wp-apply')?.addEventListener('click', () => {
                    winCtx.wm.applyWallpaper(body.querySelector('#cp-wp').value, body.querySelector('#cp-wpmode').value);
                    draw();
                });
                body.querySelector('#cp-wp')?.addEventListener('change', (e) => {
                    winCtx.wm.applyWallpaper(e.target.value, body.querySelector('#cp-wpmode').value);
                    draw();
                });
                body.querySelector('#cp-ss')?.addEventListener('change', (e) => { st.screenSaver = e.target.value; window.RetroOS.saveState(); });
                body.querySelector('#cp-ss-min')?.addEventListener('change', (e) => { st.screenSaverMinutes = Math.max(0, Number(e.target.value) || 0); window.RetroOS.saveState(); });
                body.querySelector('#cp-ss-prev')?.addEventListener('click', () => { window.RetroKernel.startScreenSaver(body.querySelector('#cp-ss').value); });
                body.querySelector('#cp-crt')?.addEventListener('change', (e) => { window.RetroKernel.applyCRT(e.target.checked); });
                body.querySelector('#cp-snd')?.addEventListener('change', (e) => { st.soundEnabled = e.target.checked; window.RetroOS.saveState(); });
                body.querySelector('#cp-sgl')?.addEventListener('change', (e) => { st.singleClickIcons = e.target.checked; window.RetroOS.saveState(); window.RetroDesktop?.render(); });
                body.querySelector('#cp-boot')?.addEventListener('change', (e) => { st.skipBoot = e.target.checked; window.RetroOS.saveState(); });
                body.querySelector('#cp-ok').addEventListener('click', () => winCtx.close());
                body.querySelector('#cp-cancel').addEventListener('click', () => winCtx.close());
            }
            draw();
        },
    });
})();
