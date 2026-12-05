(() => {
    window.RetroOS.registerApp('calc', {
        title: 'Calculator',
        winIcon: 'calc',
        kolibriIcon: 4,
        surface: 'flush',
        width: 270,
        height: 295,
        x: 310,
        y: 85,
        render(body, winCtx) {
            let expr = '0';
            let mem = 0;

            body.innerHTML = `
                <div id="cc-menu-host"></div>
                <div style="padding:8px;flex:1;display:flex;flex-direction:column;gap:8px;">
                    <div class="inset-bevel" style="background:#fff;padding:4px 8px;display:flex;justify-content:space-between;align-items:center;">
                        <span id="cc-m" style="font-size:10px;font-weight:bold;color:#800000;"></span>
                        <span id="c-disp" style="font-family:'DroidSansMono',monospace;font-size:17px;color:#000;overflow:hidden;">0</span>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;">
                        <button class="retro-btn" data-k="BACK" style="justify-content:center;color:#800000;">Backspace</button>
                        <button class="retro-btn" data-k="CE" style="justify-content:center;color:#800000;">CE</button>
                        <button class="retro-btn" data-k="C" style="justify-content:center;color:#800000;">C</button>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;flex:1;">
                        ${[
                            ['MC','#800000'], ['7','#000080'], ['8','#000080'], ['9','#000080'], ['/','#ff0000'],
                            ['MR','#800000'], ['4','#000080'], ['5','#000080'], ['6','#000080'], ['*','#ff0000'],
                            ['MS','#800000'], ['1','#000080'], ['2','#000080'], ['3','#000080'], ['-','#ff0000'],
                            ['M+','#800000'], ['0','#000080'], ['.','#000080'], ['+','#ff0000'], ['=','#ff0000'],
                        ].map(([k, col]) => `<button class="retro-btn" data-k="${k}" style="justify-content:center;padding:4px 0;font-weight:bold;color:${col};">${k}</button>`).join('')}
                    </div>
                </div>
            `;

            const disp = body.querySelector('#c-disp');
            const memInd = body.querySelector('#cc-m');

            winCtx.wm.attachMenuBar(body.querySelector('#cc-menu-host'), [
                { label: 'Edit', items: [{ label: 'Copy Result', shortcut: 'Ctrl+C', action: () => navigator.clipboard?.writeText(expr).catch(() => {}) }] },
                { label: 'Help', items: [{ label: 'About Calculator', action: () => winCtx.wm.showAbout('Calculator', 'Windows 98 Standard Calculator') }] },
            ]);

            function evalSafe(s) {
                if (!/^[0-9+\-*/().\s]+$/.test(s)) return 'Error';
                try { const v = Function('"use strict";return (' + s + ')')(); return Number.isFinite(v) ? String(Math.round(v * 1e9) / 1e9) : 'Error'; } catch { return 'Error'; }
            }

            function press(k) {
                if (k === 'C' || k === 'CE') expr = '0';
                else if (k === 'BACK') expr = expr.length > 1 ? expr.slice(0, -1) : '0';
                else if (k === 'MC') mem = 0;
                else if (k === 'MR') expr = String(mem);
                else if (k === 'MS') { const v = Number(evalSafe(expr)); if (!Number.isNaN(v)) mem = v; }
                else if (k === 'M+') { const v = Number(evalSafe(expr)); if (!Number.isNaN(v)) mem += v; }
                else if (k === '=') expr = evalSafe(expr);
                else expr = expr === '0' && /[0-9(]/.test(k) ? k : expr + k;
                disp.textContent = expr;
                memInd.textContent = mem !== 0 ? 'M' : '';
            }

            body.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => press(b.dataset.k)));
            const onKey = (e) => {
                if (!winCtx.isFocused()) return;
                if (/^[0-9+\-*/().]$/.test(e.key)) { e.preventDefault(); press(e.key); }
                else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); press('='); }
                else if (e.key === 'Backspace') { e.preventDefault(); press('BACK'); }
                else if (e.key === 'Escape') { e.preventDefault(); press('C'); }
            };
            window.addEventListener('keydown', onKey);
            winCtx.onClose(() => window.removeEventListener('keydown', onKey));
        },
    });
})();
