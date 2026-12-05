(() => {
    window.RetroOS.registerApp('pinball', {
        title: '3D Pinball for Windows — Space Cadet',
        winIcon: 'pinball',
        kolibriIcon: 49,
        surface: 'flush',
        width: 650,
        height: 515,
        x: 175,
        y: 32,
        render(body) {
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>3D Pinball — Space Cadet</strong>
                    <button class="retro-btn" id="pb-reload" style="margin-left:auto;">Reload Table</button>
                </div>
                <div style="flex:1;min-height:0;background:#000;position:relative;">
                    <iframe id="pb-frame" src="/games/pinball/3DPinballSpaceCadet.htm" style="width:100%;height:100%;border:none;display:block;" title="3D Pinball Space Cadet"></iframe>
                </div>
                <div class="app-statusbar">
                    <span>Click Start inside game • Z: Left Flipper • C / /: Right Flipper • Space: Launch Ball • X: Tilt • R: Restart • T: Sound</span>
                </div>
            `;
            const frame = body.querySelector('#pb-frame');
            frame.addEventListener('load', () => {
                try { frame.contentWindow?.focus(); } catch {}
            });
            body.querySelector('#pb-reload').addEventListener('click', () => {
                frame.src = '/games/pinball/3DPinballSpaceCadet.htm';
            });
        },
    });
})();
