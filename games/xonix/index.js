(() => {
    window.RetroOS.registerApp('xonix', {
        title: 'Xonix',
        winIcon: 'games',
        kolibriIcon: 21,
        surface: 'flush',
        width: 480,
        height: 415,
        x: 225,
        y: 75,
        render(body, winCtx) {
            const COLS = 44, ROWS = 32, CELL = 10;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>Captured: <span id="xn-pct">0</span>%</strong>
                    <button class="retro-btn" id="xn-rst" style="margin-left:auto;">Restart</button>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;padding:8px;gap:6px;">
                    <canvas width="${COLS * CELL}" height="${ROWS * CELL}" style="border:1px solid var(--win-dark);background:#000;"></canvas>
                    <div style="font-size:11px;opacity:0.8;">Arrow keys to carve territory (reach 75% to win!)</div>
                </div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d'), pctEl = body.querySelector('#xn-pct');
            let grid, px, py, dx, dy, balls, alive, won;

            function reset() {
                grid = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => (r < 2 || r >= ROWS - 2 || c < 2 || c >= COLS - 2 ? 1 : 0)));
                px = 0; py = 0; dx = 0; dy = 0; alive = true; won = false;
                balls = [{ x: 18, y: 12, vx: 0.45, vy: 0.38 }, { x: 26, y: 20, vx: -0.4, vy: 0.45 }];
                pctEl.textContent = '0';
            }
            function flood(r, c, vis) {
                const q = [[r, c]];
                while (q.length) {
                    const [cr, cc] = q.pop();
                    if (cr < 0 || cr >= ROWS || cc < 0 || cc >= COLS || vis[cr][cc] || grid[cr][cc] !== 0) continue;
                    vis[cr][cc] = 1;
                    q.push([cr+1,cc],[cr-1,cc],[cr,cc+1],[cr,cc-1]);
                }
            }
            function commitTrail() {
                for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] === 2) grid[r][c] = 1;
                const vis = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
                balls.forEach((b) => flood(Math.floor(b.y), Math.floor(b.x), vis));
                let filled = 0, inner = 0;
                for (let r = 2; r < ROWS - 2; r++) for (let c = 2; c < COLS - 2; c++) {
                    inner++;
                    if (!vis[r][c]) grid[r][c] = 1;
                    if (grid[r][c] === 1) filled++;
                }
                const pct = Math.round((filled / inner) * 100);
                pctEl.textContent = pct;
                if (pct >= 75) won = true;
            }
            function step() {
                if (!alive || won || !document.body.contains(canvas)) return;
                const nx = Math.max(0, Math.min(COLS - 1, px + dx));
                const ny = Math.max(0, Math.min(ROWS - 1, py + dy));
                if (grid[ny][nx] === 2 && (dx !== 0 || dy !== 0)) alive = false;
                px = nx; py = ny;
                if (grid[py][px] === 0) grid[py][px] = 2;
                else if (grid[py][px] === 1 && grid.some((row) => row.includes(2))) { dx = 0; dy = 0; commitTrail(); }

                for (const b of balls) {
                    const bx = b.x + b.vx, by = b.y + b.vy;
                    const gr = Math.floor(by), gc = Math.floor(bx);
                    if (grid[gr]?.[gc] === 2) alive = false;
                    if (grid[Math.floor(b.y)]?.[Math.floor(bx)] === 1) b.vx = -b.vx; else b.x = bx;
                    if (grid[Math.floor(by)]?.[Math.floor(b.x)] === 1) b.vy = -b.vy; else b.y = by;
                }
                draw();
            }
            function draw() {
                ctx.fillStyle = '#070b14'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
                    if (grid[r][c] === 1) { ctx.fillStyle = '#14b8a6'; ctx.fillRect(c * CELL, r * CELL, CELL, CELL); }
                    else if (grid[r][c] === 2) { ctx.fillStyle = '#f43f5e'; ctx.fillRect(c * CELL, r * CELL, CELL, CELL); }
                }
                ctx.fillStyle = '#facc15'; ctx.fillRect(px * CELL, py * CELL, CELL, CELL);
                ctx.fillStyle = '#fff'; balls.forEach((b) => { ctx.beginPath(); ctx.arc(b.x * CELL, b.y * CELL, 4, 0, Math.PI * 2); ctx.fill(); });
                if (!alive || won) {
                    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText(won ? 'AREA CLEARED!' : 'GAME OVER', canvas.width / 2, canvas.height / 2);
                }
            }
            const onKey = (e) => {
                if (!winCtx.isFocused()) return;
                if (e.key === 'ArrowLeft') { e.preventDefault(); dx = -1; dy = 0; }
                if (e.key === 'ArrowRight') { e.preventDefault(); dx = 1; dy = 0; }
                if (e.key === 'ArrowUp') { e.preventDefault(); dx = 0; dy = -1; }
                if (e.key === 'ArrowDown') { e.preventDefault(); dx = 0; dy = 1; }
            };
            body.querySelector('#xn-rst').addEventListener('click', reset);
            window.addEventListener('keydown', onKey);
            const timer = setInterval(step, 55);
            winCtx.onClose(() => { clearInterval(timer); window.removeEventListener('keydown', onKey); });
            reset(); draw();
        },
    });
})();
