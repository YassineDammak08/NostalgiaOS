(() => {
    window.RetroOS.registerApp('tetris', {
        title: 'Tetris',
        winIcon: 'games',
        kolibriIcon: 47,
        width: 340,
        height: 430,
        x: 260,
        y: 65,
        render(body, winCtx) {
            const COLS = 10, ROWS = 20, CELL = 18;
            const SHAPES = [[[1,1,1,1]], [[1,1],[1,1]], [[0,1,0],[1,1,1]], [[1,0,0],[1,1,1]], [[0,0,1],[1,1,1]], [[0,1,1],[1,1,0]], [[1,1,0],[0,1,1]]];
            const COLORS = ['', '#00d8e6', '#f2cf24', '#a855f7', '#3b82f6', '#f97316', '#22c55e', '#ef4444'];
            body.innerHTML = `
                <div style="display:flex;gap:10px;align-items:flex-start;justify-content:center;padding:8px;">
                    <canvas width="${COLS * CELL}" height="${ROWS * CELL}" style="border:2px solid var(--win-dark);background:#0c1118;"></canvas>
                    <div style="display:flex;flex-direction:column;gap:8px;min-width:96px;">
                        <div class="retro-panel" style="padding:8px;">
                            <div style="font-size:11px;opacity:0.75;">SCORE</div>
                            <div id="tt-score" style="font-size:16px;font-weight:bold;">0</div>
                            <div style="font-size:11px;opacity:0.75;margin-top:6px;">LINES</div>
                            <div id="tt-lines" style="font-size:14px;font-weight:bold;">0</div>
                        </div>
                        <button class="retro-btn" id="tt-reset">Restart</button>
                        <div style="font-size:11px;line-height:1.4;opacity:0.8;">←/→ Move<br/>↑ Rotate<br/>↓ Drop<br/>Space Hard Drop</div>
                    </div>
                </div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d');
            const scoreEl = body.querySelector('#tt-score'), linesEl = body.querySelector('#tt-lines');
            let grid, piece, score, lines, over;

            function newPiece() {
                const id = Math.floor(Math.random() * SHAPES.length);
                const mat = SHAPES[id].map((r) => [...r]);
                return { mat, color: id + 1, x: Math.floor(COLS / 2) - Math.ceil(mat[0].length / 2), y: 0 };
            }
            function collides(mat, px, py) {
                for (let y = 0; y < mat.length; y++) for (let x = 0; x < mat[y].length; x++) {
                    if (!mat[y][x]) continue;
                    const nx = px + x, ny = py + y;
                    if (nx < 0 || nx >= COLS || ny >= ROWS || (ny >= 0 && grid[ny][nx])) return true;
                }
                return false;
            }
            function merge() {
                piece.mat.forEach((row, y) => row.forEach((v, x) => { if (v && piece.y + y >= 0) grid[piece.y + y][piece.x + x] = piece.color; }));
                let cleared = 0;
                for (let y = ROWS - 1; y >= 0; y--) {
                    if (grid[y].every((c) => c > 0)) { grid.splice(y, 1); grid.unshift(Array(COLS).fill(0)); cleared++; y++; }
                }
                if (cleared) { lines += cleared; score += [0, 100, 300, 500, 800][cleared] || 1000; scoreEl.textContent = score; linesEl.textContent = lines; }
                piece = newPiece();
                if (collides(piece.mat, piece.x, piece.y)) over = true;
            }
            function drop() { if (over) return; if (!collides(piece.mat, piece.x, piece.y + 1)) piece.y++; else merge(); draw(); }
            function draw() {
                ctx.fillStyle = '#0c1118'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                grid.forEach((row, y) => row.forEach((v, x) => { if (v) { ctx.fillStyle = COLORS[v]; ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2); } }));
                if (piece && !over) { ctx.fillStyle = COLORS[piece.color]; piece.mat.forEach((row, y) => row.forEach((v, x) => { if (v) ctx.fillRect((piece.x + x) * CELL + 1, (piece.y + y) * CELL + 1, CELL - 2, CELL - 2); })); }
                if (over) { ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2); }
            }
            function reset() { grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0)); score = 0; lines = 0; over = false; scoreEl.textContent = '0'; linesEl.textContent = '0'; piece = newPiece(); draw(); }
            const onKey = (e) => {
                if (!winCtx.isFocused() || over) return;
                if (e.key === 'ArrowLeft') { e.preventDefault(); if (!collides(piece.mat, piece.x - 1, piece.y)) piece.x--; }
                else if (e.key === 'ArrowRight') { e.preventDefault(); if (!collides(piece.mat, piece.x + 1, piece.y)) piece.x++; }
                else if (e.key === 'ArrowDown') { e.preventDefault(); drop(); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); const r = piece.mat[0].map((_, i) => piece.mat.map((row) => row[i]).reverse()); if (!collides(r, piece.x, piece.y)) piece.mat = r; }
                else if (e.key === ' ') { e.preventDefault(); while (!collides(piece.mat, piece.x, piece.y + 1)) piece.y++; merge(); }
                draw();
            };
            body.querySelector('#tt-reset').addEventListener('click', reset);
            window.addEventListener('keydown', onKey);
            const timer = setInterval(() => { if (document.body.contains(canvas)) drop(); }, 420);
            winCtx.onClose(() => { clearInterval(timer); window.removeEventListener('keydown', onKey); });
            reset();
        },
    });
})();
