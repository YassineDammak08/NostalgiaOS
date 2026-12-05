(() => {
    window.RetroOS.registerApp('shutdown_dialog', {
        title: 'Shut Down Windows',
        winIcon: 'shutdown',
        kolibriIcon: 76,
        width: 390,
        height: 235,
        x: 260,
        y: 140,
        render(body, winCtx) {
            body.innerHTML = `
                <div style="display:flex;gap:14px;align-items:flex-start;">
                    ${window.RetroOS.renderIconHtml('shutdown', 76, 32)}
                    <div style="flex:1;">
                        <p style="margin:0 0 10px 0;">What do you want the computer to do?</p>
                        <label style="display:block;margin-bottom:5px;"><input type="radio" name="sd" value="shutdown" checked /> Shut down</label>
                        <label style="display:block;margin-bottom:5px;"><input type="radio" name="sd" value="restart" /> Restart</label>
                        <label style="display:block;margin-bottom:5px;"><input type="radio" name="sd" value="dos" /> Restart in MS-DOS mode</label>
                        <label style="display:block;margin-bottom:10px;"><input type="radio" name="sd" value="logoff" /> Log off ${window.RetroKernel.getUser()}</label>
                    </div>
                </div>
                <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;">
                    <button class="retro-btn" id="sd-ok" style="font-weight:bold;min-width:70px;justify-content:center;">OK</button>
                    <button class="retro-btn" id="sd-cancel" style="min-width:70px;justify-content:center;">Cancel</button>
                </div>
            `;
            body.querySelector('#sd-cancel').addEventListener('click', () => winCtx.close());
            body.querySelector('#sd-ok').addEventListener('click', () => {
                const choice = body.querySelector('input[name="sd"]:checked')?.value || 'shutdown';
                winCtx.close();
                if (choice === 'logoff') window.RetroKernel.logoff();
                else window.RetroKernel.shutdown(choice);
            });
        },
    });
})();
