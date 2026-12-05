(() => {
    const ICON_KEYS = [
        'my_computer','network','recycle_empty','recycle_full','folder','explorer','msdos','notepad',
        'wordpad','paint','calc','ie','control_panel','regedit','taskmgr','solitaire','minesweeper',
        'freecell','pinball','games','help','calendar','search','themes','users','keys','shutdown',
        'windows','disk_c','floppy','cdrom','briefcase','desktop','file','music','viewer','run',
    ];

    window.RetroOS.registerApp('icongallery', {
        title: 'Windows Icon Museum (Win95 / Win98 / WinXP / KolibriOS)',
        winIcon: 'themes',
        kolibriIcon: 62,
        width: 630,
        height: 460,
        x: 195,
        y: 62,
        render(body, winCtx) {
            let viewPack = window.RetroOS.getState().iconPack;
            if (viewPack === 'kolibri') viewPack = 'win98';

            function draw() {
                body.innerHTML = `
                    <div class="retro-panel" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
                        <strong>Version:</strong>
                        ${['win95','win98','winxp'].map((p) => `<button class="retro-btn" style="font-weight:${viewPack===p?'bold':'normal'};" data-vp="${p}">${window.RetroOS.ICON_PACKS[p].label}</button>`).join('')}
                        <button class="retro-btn" id="im-apply" style="margin-left:auto;">Apply ${window.RetroOS.ICON_PACKS[viewPack].label} to Desktop</button>
                    </div>
                    <div class="icon-grid">
                        ${ICON_KEYS.map((k) => {
                            const url = viewPack === 'winxp' && !['my_computer','network','pinball','minesweeper','freecell','games','users','control_panel','themes','ie','viewer','music','folder'].includes(k)
                                ? null
                                : `/assets/icons/${viewPack}/${k}.png`;
                            if (!url) return '';
                            return `
                                <div class="icon-tile" style="background:#008080;color:#fff;" title="Click to inspect ${k}">
                                    <img src="${url}" width="32" height="32" alt="${k}" style="image-rendering:pixelated;" />
                                    <span>${k}</span>
                                </div>
                            `;
                        }).join('')}
                    </div>
                `;
                body.querySelectorAll('[data-vp]').forEach((b) => b.addEventListener('click', () => { viewPack = b.dataset.vp; draw(); }));
                body.querySelector('#im-apply').addEventListener('click', () => {
                    winCtx.wm.applyIconPack(viewPack);
                    winCtx.wm.notify('Icon Museum', `Desktop now uses ${window.RetroOS.ICON_PACKS[viewPack].label} icons.`, 0);
                });
            }
            draw();
        },
    });
})();
