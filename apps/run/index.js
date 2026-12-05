(() => {
    window.RetroOS.registerApp('run', {
        title: 'Run',
        winIcon: 'run',
        kolibriIcon: 53,
        width: 390,
        height: 195,
        x: 240,
        y: 150,
        render(body, winCtx) {
            body.innerHTML = `
                <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;">
                    ${window.RetroOS.renderIconHtml('run', 53, 32)}
                    <span>Type the name of a program, folder, or game, and RetroOS will open it for you.</span>
                </div>
                <div style="display:flex;gap:6px;margin-bottom:10px;">
                    <input id="run-cmd" class="retro-input" placeholder="pinball, doom, cmd, notepad, control, solitaire..." />
                    <button class="retro-btn" id="run-ok">OK</button>
                </div>
                <div style="font-size:11px;color:#444;">Aliases: <code>cmd</code>, <code>dos</code>, <code>pinball</code>, <code>doom</code>, <code>sol</code>, <code>winmine</code>, <code>regedit</code></div>
            `;
            const inp = body.querySelector('#run-cmd');
            const ALIAS = { cmd: 'terminal', dos: 'terminal', command: 'terminal', sol: 'solitaire', winmine: 'minesweeper', mspaint: 'paint', ie: 'browser', winver: 'sysinfo' };
            function go() {
                const raw = inp.value.trim().toLowerCase();
                if (!raw) return;
                const id = ALIAS[raw] || raw;
                if (window.RetroOS.getApp(id)) {
                    winCtx.wm.openApp(id);
                    winCtx.close();
                } else {
                    winCtx.wm.alert({ title: 'Run', message: `Cannot find the file '${raw}' (or one of its components).\nMake sure the path and filename are correct.`, icon: 'error' });
                }
            }
            body.querySelector('#run-ok').addEventListener('click', go);
            inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
            setTimeout(() => inp.focus(), 40);
        },
    });
})();
