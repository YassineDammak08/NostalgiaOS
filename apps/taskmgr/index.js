(() => {
    window.RetroOS.registerApp('taskmgr', {
        title: 'Close Program / Task Manager',
        winIcon: 'taskmgr',
        kolibriIcon: 37,
        surface: 'flush',
        width: 510,
        height: 415,
        x: 225,
        y: 75,
        render(body, winCtx) {
            let tab = 'apps';
            const samples = Array(45).fill(14);

            body.innerHTML = `
                <div class="win-tabs">
                    <button type="button" class="win-tab active" data-t="apps">Applications</button>
                    <button type="button" class="win-tab" data-t="perf">Performance</button>
                </div>
                <div class="win-tab-body" style="display:flex;flex-direction:column;">
                    <div id="tm-apps-pane" style="flex:1;display:flex;flex-direction:column;gap:8px;min-height:0;">
                        <div class="inset-bevel" style="flex:1;background:#fff;overflow:auto;padding:0;">
                            <table style="width:100%;border-collapse:collapse;font-size:11px;">
                                <thead><tr style="background:var(--win-face);text-align:left;border-bottom:1px solid var(--win-dark);"><th style="padding:4px 8px;">PID</th><th style="padding:4px 8px;">Task</th><th style="padding:4px 8px;">Status</th><th style="padding:4px 8px;text-align:right;">Action</th></tr></thead>
                                <tbody id="tm-rows"></tbody>
                            </table>
                        </div>
                        <div style="display:flex;justify-content:space-between;align-items:center;">
                            <span style="color:#444;">Hint: Ending Explorer triggers a simulated VxD exception (BSOD).</span>
                            <button class="retro-btn" id="tm-bsod" style="color:#900;">Test VxD Fault</button>
                        </div>
                    </div>
                    <div id="tm-perf-pane" class="hidden" style="flex:1;display:flex;flex-direction:column;gap:10px;">
                        <fieldset class="win-groupbox">
                            <legend>CPU Usage History</legend>
                            <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
                                <span>CPU Usage: <strong id="tm-pct">12%</strong></span>
                                <span>RAM: <strong>65,536 KB</strong></span>
                            </div>
                            <canvas id="tm-graph" width="430" height="120" style="width:100%;height:120px;background:#000;border:1px solid #808080;display:block;"></canvas>
                        </fieldset>
                    </div>
                </div>
            `;

            const appsPane = body.querySelector('#tm-apps-pane');
            const perfPane = body.querySelector('#tm-perf-pane');
            const canvas = body.querySelector('#tm-graph'), ctx = canvas.getContext('2d');
            const pctEl = body.querySelector('#tm-pct'), rowsEl = body.querySelector('#tm-rows');

            body.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
                tab = b.dataset.t;
                body.querySelectorAll('[data-t]').forEach((x) => x.classList.toggle('active', x.dataset.t === tab));
                appsPane.classList.toggle('hidden', tab !== 'apps');
                perfPane.classList.toggle('hidden', tab !== 'perf');
            }));

            function refresh() {
                if (!document.body.contains(body)) return;
                const wins = winCtx.wm.getOpenWindows();
                const load = Math.min(96, Math.max(8, 10 + wins.length * 7 + Math.round((Math.random() - 0.4) * 12)));
                samples.push(load); if (samples.length > 45) samples.shift();
                pctEl.textContent = `${load}%`;
                ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.strokeStyle = '#004400';
                for (let y = 20; y < canvas.height; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
                ctx.strokeStyle = '#00ff44'; ctx.lineWidth = 2; ctx.beginPath();
                samples.forEach((v, i) => { const x = (i / (samples.length - 1)) * canvas.width, y = canvas.height - (v / 100) * (canvas.height - 6) - 3; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
                ctx.stroke();

                rowsEl.innerHTML = `<tr style="border-top:1px solid #e5e5e5;"><td style="padding:4px 8px;">0004</td><td style="padding:4px 8px;">KERNEL32.DLL</td><td style="padding:4px 8px;">System</td><td style="padding:4px 8px;text-align:right;color:#888;">Protected</td></tr>`
                    + `<tr style="border-top:1px solid #e5e5e5;"><td style="padding:4px 8px;">0008</td><td style="padding:4px 8px;">EXPLORER.EXE</td><td style="padding:4px 8px;">Running</td><td style="padding:4px 8px;text-align:right;"><button class="retro-btn" style="padding:1px 6px;" data-sysend="1">End Task</button></td></tr>`
                    + wins.map((w, i) => `<tr style="border-top:1px solid #e5e5e5;"><td style="padding:4px 8px;">${100 + i}</td><td style="padding:4px 8px;">${w.title}</td><td style="padding:4px 8px;">${w.minimized ? 'Minimized' : 'Running'}</td><td style="padding:4px 8px;text-align:right;"><button class="retro-btn" style="padding:1px 6px;" data-sw="${w.id}">Switch</button> <button class="retro-btn" style="padding:1px 6px;" data-end="${w.id}">End Task</button></td></tr>`).join('');
                rowsEl.querySelectorAll('[data-sw]').forEach((b) => b.addEventListener('click', () => winCtx.wm.focusWindow(b.dataset.sw)));
                rowsEl.querySelectorAll('[data-end]').forEach((b) => b.addEventListener('click', () => { winCtx.wm.closeWindow(b.dataset.end); refresh(); }));
                rowsEl.querySelector('[data-sysend]')?.addEventListener('click', () => {
                    window.RetroKernel.triggerBSOD('EXPLORER triggered a fatal exception 0E in module USER32.DLL at 017F:BFF711D0.');
                });
            }

            body.querySelector('#tm-bsod').addEventListener('click', () => window.RetroKernel.triggerBSOD());
            refresh();
            const t = setInterval(refresh, 1100);
            winCtx.onClose(() => clearInterval(t));
        },
    });
})();
