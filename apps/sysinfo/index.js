(() => {
    window.RetroOS.registerApp('sysinfo', {
        title: 'System Properties',
        winIcon: 'windows',
        kolibriIcon: 49,
        surface: 'flush',
        width: 470,
        height: 410,
        x: 205,
        y: 55,
        render(body, winCtx) {
            const st = window.RetroOS.getState();
            const user = window.RetroKernel.getUser();
            let activeTab = 'general';

            const DEVICES = [
                { cat: 'Computer', items: ['GenuineIntel Pentium(r) II Processor (333 MHz)'] },
                { cat: 'Disk drives', items: ['GENERIC IDE DISK TYPE47 (1.6 GB)', 'GENERIC NEC FLOPPY DISK'] },
                { cat: 'Display adapters', items: ['3dfx Voodoo3 3000 AGP (16 MB)'] },
                { cat: 'Network adapters', items: ['3Com EtherLink III ISA (3C509b)'] },
                { cat: 'Sound, video and game controllers', items: ['Creative Sound Blaster 16 Plug and Play'] },
            ];

            function draw() {
                body.innerHTML = `
                    <div class="win-tabs">
                        <button type="button" class="win-tab ${activeTab === 'general' ? 'active' : ''}" data-t="general">General</button>
                        <button type="button" class="win-tab ${activeTab === 'devices' ? 'active' : ''}" data-t="devices">Device Manager</button>
                        <button type="button" class="win-tab ${activeTab === 'profiles' ? 'active' : ''}" data-t="profiles">Hardware Profiles</button>
                        <button type="button" class="win-tab ${activeTab === 'perf' ? 'active' : ''}" data-t="perf">Performance</button>
                    </div>
                    <div class="win-tab-body" style="display:flex;flex-direction:column;">
                        ${activeTab === 'general' ? `
                            <div style="display:flex;gap:18px;align-items:flex-start;margin-bottom:10px;">
                                <div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:6px;">
                                    ${window.RetroOS.renderIconHtml('my_computer', 7, 48)}
                                    <span style="font-size:10px;color:#444;">Pentium II</span>
                                </div>
                                <div style="flex:1;line-height:1.5;">
                                    <div style="font-weight:bold;">System:</div>
                                    <div style="padding-left:10px;margin-bottom:6px;">Microsoft Windows 98 / NostalgiaOS<br/>Second Edition<br/>4.10.2222 A</div>
                                    <div style="font-weight:bold;">Registered to:</div>
                                    <div style="padding-left:10px;margin-bottom:6px;">${user}<br/>${st.env.COMPUTERNAME} Workstation</div>
                                    <div style="font-weight:bold;">Computer:</div>
                                    <div style="padding-left:10px;">GenuineIntel Pentium(r) II<br/>64.0MB RAM • Theme: ${st.theme} (${st.iconPack})</div>
                                </div>
                            </div>
                            <fieldset class="win-groupbox" style="margin-top:auto;">
                                <legend>Workstation Quick Launch</legend>
                                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                                    <button class="retro-btn" data-app="pinball">3D Pinball</button>
                                    <button class="retro-btn" data-app="doom">DOOM (1993)</button>
                                    <button class="retro-btn" data-app="solitaire">Solitaire</button>
                                    <button class="retro-btn" data-app="terminal">MS-DOS Prompt</button>
                                    <button class="retro-btn" data-app="control">Display Properties</button>
                                    <button class="retro-btn" data-app="icongallery">Icon Museum</button>
                                    <button class="retro-btn" data-app="games_explorer">All Games (31)</button>
                                </div>
                            </fieldset>
                        ` : activeTab === 'devices' ? `
                            <div style="margin-bottom:6px;">View devices by type:</div>
                            <div class="inset-bevel" style="flex:1;background:#fff;overflow:auto;padding:6px 8px;line-height:1.55;">
                                <div><strong>[+] ${st.env.COMPUTERNAME}</strong></div>
                                ${DEVICES.map((d) => `
                                    <div style="padding-left:14px;">
                                        <div>[-] <strong>${d.cat}</strong></div>
                                        ${d.items.map((it) => `<div style="padding-left:18px;color:#000080;">• ${it}</div>`).join('')}
                                    </div>
                                `).join('')}
                            </div>
                        ` : activeTab === 'profiles' ? `
                            <p style="margin-top:0;">You can copy your hardware configuration and disable unneeded devices:</p>
                            <div class="inset-bevel" style="background:#fff;padding:6px 8px;height:130px;">
                                <div style="background:#000080;color:#fff;padding:2px 4px;">Original Configuration (Current)</div>
                            </div>
                        ` : `
                            <fieldset class="win-groupbox">
                                <legend>Performance status</legend>
                                <div style="display:grid;grid-template-columns:130px 1fr;gap:4px;line-height:1.5;">
                                    <span>Memory:</span><span><strong>64.0 MB of RAM</strong></span>
                                    <span>System Resources:</span><span><strong>88% free</strong></span>
                                    <span>File System:</span><span><strong>32-bit (KosVFS)</strong></span>
                                    <span>Virtual Memory:</span><span><strong>32-bit</strong></span>
                                    <span>PC Cards (PCMCIA):</span><span>No PCMCIA sockets are installed.</span>
                                </div>
                            </fieldset>
                            <div id="si-host" style="font-size:11px;color:#333;">Your system is configured for optimal performance.</div>
                        `}
                    </div>
                    <div style="display:flex;justify-content:flex-end;gap:6px;padding:0 8px 8px 8px;">
                        <button class="retro-btn default-btn" id="si-ok" style="min-width:74px;justify-content:center;">OK</button>
                        <button class="retro-btn" id="si-cancel" style="min-width:74px;justify-content:center;">Cancel</button>
                    </div>
                `;

                body.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => { activeTab = b.dataset.t; draw(); }));
                body.querySelectorAll('[data-app]').forEach((b) => b.addEventListener('click', () => winCtx.wm.openApp(b.dataset.app)));
                body.querySelector('#si-ok').addEventListener('click', () => winCtx.close());
                body.querySelector('#si-cancel').addEventListener('click', () => winCtx.close());

                if (activeTab === 'perf') {
                    window.RetroOS.fetchSystemInfo().then((j) => {
                        const el = body.querySelector('#si-host');
                        if (!el || !j) return;
                        el.textContent = j.staticHost
                            ? `Static Hosting: ${j.os} (${j.host}) — Zero server required`
                            : `Host Bridge: Node ${j.node} (${j.platform}), Server Uptime ${j.uptimeSec}s`;
                    }).catch(() => {});
                }
            }
            draw();
        },
    });
})();
