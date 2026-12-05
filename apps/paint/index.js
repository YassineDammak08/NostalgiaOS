(() => {
    window.RetroOS.registerApp('paint', {
        title: 'untitled - Paint',
        winIcon: 'paint',
        kolibriIcon: 15,
        surface: 'flush',
        width: 620,
        height: 465,
        x: 195,
        y: 55,
        render(body, winCtx) {
            const PALETTE = [
                '#000000','#808080','#800000','#808000','#008000','#008080','#000080','#800080','#808040','#004040','#0080ff','#004080','#8000ff','#804000',
                '#ffffff','#c0c0c0','#ff0000','#ffff00','#00ff00','#00ffff','#0000ff','#ff00ff','#ffff80','#00ff80','#80ffff','#8080ff','#ff0080','#ff8040',
            ];
            let fgColor = '#000000', bgColor = '#ffffff', tool = 'pen', size = 2, drawing = false, startX = 0, startY = 0, snap = null;

            body.innerHTML = `
                <div id="pt-menu-host"></div>
                <div style="flex:1;min-height:0;display:flex;background:#808080;">
                    <div style="width:54px;background:var(--win-face);padding:4px;display:grid;grid-template-columns:1fr 1fr;gap:2px;align-content:start;border-right:1px solid var(--win-dark);">
                        ${[
                            ['pen', '✎', 'Pencil'], ['brush', '🖌', 'Brush'], ['fill', '🪣', 'Fill'], ['spray', '💨', 'Airbrush'],
                            ['line', '╱', 'Line'], ['rect', '□', 'Rectangle'], ['circle', '◯', 'Ellipse'], ['ers', '⌫', 'Eraser'],
                        ].map(([id, icon, lbl]) => `<button class="retro-btn" data-tool="${id}" title="${lbl}" style="height:24px;padding:0;justify-content:center;font-size:12px;">${icon}</button>`).join('')}
                        <div style="grid-column:1/-1;margin-top:8px;padding:4px 2px;text-align:center;" class="inset-bevel">
                            <div style="font-size:10px;margin-bottom:3px;">Size</div>
                            <select id="pt-sz" class="retro-select" style="padding:1px;">
                                <option value="1">1px</option>
                                <option value="2" selected>2px</option>
                                <option value="5">5px</option>
                                <option value="9">9px</option>
                            </select>
                        </div>
                    </div>
                    <div style="flex:1;min-height:0;overflow:auto;padding:8px;">
                        <canvas width="480" height="320" style="background:#fff;box-shadow:2px 2px 0 #404040;cursor:crosshair;display:block;"></canvas>
                    </div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;padding:4px 6px;background:var(--win-face);border-top:1px solid var(--win-dark);">
                    <div class="inset-bevel" style="width:28px;height:28px;padding:0;position:relative;flex-shrink:0;">
                        <div id="pt-bg-sw" style="width:14px;height:14px;background:#ffffff;border:1px solid #000;position:absolute;right:3px;bottom:3px;"></div>
                        <div id="pt-fg-sw" style="width:14px;height:14px;background:#000000;border:1px solid #000;position:absolute;left:3px;top:3px;"></div>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(14,16px);gap:1px;">
                        ${PALETTE.map((c) => `<button data-c="${c}" style="width:16px;height:14px;border:1px solid #404040;background:${c};padding:0;"></button>`).join('')}
                    </div>
                </div>
                <div class="app-statusbar">
                    <span id="pt-hint">Pencil tool • Right-click swatch changes background</span>
                    <span id="pt-coords">0, 0px</span>
                </div>
            `;

            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d');
            const fgSw = body.querySelector('#pt-fg-sw'), bgSw = body.querySelector('#pt-bg-sw');
            const coordsEl = body.querySelector('#pt-coords');
            ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);

            function floodFill(sx, sy, hexCol) {
                const x0 = Math.floor(sx), y0 = Math.floor(sy);
                if (x0 < 0 || y0 < 0 || x0 >= canvas.width || y0 >= canvas.height) return;
                const img = ctx.getImageData(0, 0, canvas.width, canvas.height), d = img.data;
                const off = (y0 * canvas.width + x0) * 4;
                const sr = d[off], sg = d[off + 1], sb = d[off + 2];
                const tr = parseInt(hexCol.slice(1, 3), 16), tg = parseInt(hexCol.slice(3, 5), 16), tb = parseInt(hexCol.slice(5, 7), 16);
                if (sr === tr && sg === tg && sb === tb) return;
                const stack = [[x0, y0]];
                while (stack.length) {
                    const [x, y] = stack.pop();
                    if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) continue;
                    const i = (y * canvas.width + x) * 4;
                    if (Math.abs(d[i] - sr) > 12 || Math.abs(d[i + 1] - sg) > 12 || Math.abs(d[i + 2] - sb) > 12) continue;
                    d[i] = tr; d[i + 1] = tg; d[i + 2] = tb; d[i + 3] = 255;
                    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
                }
                ctx.putImageData(img, 0, 0);
            }

            winCtx.wm.attachMenuBar(body.querySelector('#pt-menu-host'), [
                {
                    label: 'File',
                    items: [
                        { label: 'New', action: () => { ctx.fillStyle = bgColor; ctx.fillRect(0, 0, canvas.width, canvas.height); } },
                        { label: 'Save PNG Download...', action: () => { const a = document.createElement('a'); a.download = 'painting.png'; a.href = canvas.toDataURL(); a.click(); } },
                        { sep: true },
                        { label: 'Exit', action: () => winCtx.close() },
                    ],
                },
                {
                    label: 'Image',
                    items: [
                        { label: 'Clear Image', action: () => { ctx.fillStyle = bgColor; ctx.fillRect(0, 0, canvas.width, canvas.height); } },
                        { label: 'Invert Colors', action: () => {
                            const img = ctx.getImageData(0, 0, canvas.width, canvas.height), d = img.data;
                            for (let i = 0; i < d.length; i += 4) { d[i] = 255 - d[i]; d[i+1] = 255 - d[i+1]; d[i+2] = 255 - d[i+2]; }
                            ctx.putImageData(img, 0, 0);
                        } },
                    ],
                },
                {
                    label: 'Help',
                    items: [{ label: 'About Paint', action: () => winCtx.wm.showAbout('Paint', 'Windows 98 Bitmap Editor') }],
                },
            ]);

            function pos(e) {
                const r = canvas.getBoundingClientRect();
                return [Math.round(((e.clientX - r.left) / r.width) * canvas.width), Math.round(((e.clientY - r.top) / r.height) * canvas.height)];
            }
            function markTools() {
                body.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
            }
            markTools();

            canvas.addEventListener('mousedown', (e) => {
                [startX, startY] = pos(e);
                if (tool === 'fill') { floodFill(startX, startY, fgColor); return; }
                drawing = true;
                snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
                if (tool === 'pen' || tool === 'brush' || tool === 'ers') { ctx.beginPath(); ctx.moveTo(startX, startY); }
            });
            canvas.addEventListener('mousemove', (e) => {
                const [x, y] = pos(e);
                coordsEl.textContent = `${x}, ${y}px`;
                if (!drawing) return;
                if (tool === 'spray') {
                    ctx.fillStyle = fgColor;
                    for (let i = 0; i < 16; i++) ctx.fillRect(x + (Math.random() - 0.5) * 18, y + (Math.random() - 0.5) * 18, 1.5, 1.5);
                    return;
                }
                ctx.strokeStyle = tool === 'ers' ? bgColor : fgColor;
                ctx.lineWidth = tool === 'ers' ? 14 : tool === 'brush' ? size + 4 : size;
                ctx.lineCap = 'round';
                if (tool === 'pen' || tool === 'brush' || tool === 'ers') { ctx.lineTo(x, y); ctx.stroke(); }
                else {
                    ctx.putImageData(snap, 0, 0);
                    if (tool === 'line') { ctx.beginPath(); ctx.moveTo(startX, startY); ctx.lineTo(x, y); ctx.stroke(); }
                    else if (tool === 'rect') ctx.strokeRect(startX, startY, x - startX, y - startY);
                    else if (tool === 'circle') {
                        ctx.beginPath();
                        ctx.ellipse((startX + x) / 2, (startY + y) / 2, Math.abs(x - startX) / 2, Math.abs(y - startY) / 2, 0, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                }
            });
            window.addEventListener('mouseup', () => { drawing = false; });
            body.querySelector('#pt-sz').addEventListener('change', (e) => { size = Number(e.target.value); });
            body.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => { tool = b.dataset.tool; markTools(); }));
            body.querySelectorAll('[data-c]').forEach((b) => {
                b.addEventListener('click', () => { fgColor = b.dataset.c; fgSw.style.background = fgColor; if (tool === 'ers') { tool = 'pen'; markTools(); } });
                b.addEventListener('contextmenu', (e) => { e.preventDefault(); bgColor = b.dataset.c; bgSw.style.background = bgColor; });
            });
        },
    });
})();
