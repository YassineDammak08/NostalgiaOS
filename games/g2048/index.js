(() => {
    window.RetroOS.registerApp('g2048', {
        title: '2048',
        winIcon: 'games',
        kolibriIcon: 53,
        surface: 'flush',
        width: 320,
        height: 390,
        x: 280,
        y: 80,
        render(body, winCtx) {
            let grid, score, over;
            const COLORS = { 0:'#cdc1b4', 2:'#eee4da', 4:'#ede0c8', 8:'#f2b179', 16:'#f59563', 32:'#f67c5f', 64:'#f65e3b', 128:'#edcf72', 256:'#edcc61', 512:'#edc850', 1024:'#edc53f', 2048:'#edc22e' };

            function addTile() {
                const empty = [];
                for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!grid[r][c]) empty.push([r, c]);
                if (empty.length) {
                    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
                    grid[r][c] = Math.random() < 0.9 ? 2 : 4;
                }
            }
            function slideRow(row) {
                const arr = row.filter((v) => v);
                for (let i = 0; i < arr.length - 1; i++) {
                    if (arr[i] === arr[i + 1]) { arr[i] *= 2; score += arr[i]; arr.splice(i + 1, 1); }
                }
                while (arr.length < 4) arr.push(0);
                return arr;
            }
            function move(dir) {
                if (over) return;
                const prev = JSON.stringify(grid);
                if (dir === 'left') grid = grid.map(slideRow);
                else if (dir === 'right') grid = grid.map((r) => slideRow([...r].reverse()).reverse());
                else {
                    for (let c = 0; c < 4; c++) {
                        const col = [grid[0][c], grid[1][c], grid[2][c], grid[3][c]];
                        const res = dir === 'up' ? slideRow(col) : slideRow([...col].reverse()).reverse();
                        for (let r = 0; r < 4; r++) grid[r][c] = res[r];
                    }
                }
                if (JSON.stringify(grid) !== prev) { addTile(); draw(); }
            }
            function reset() {
                grid = Array.from({ length: 4 }, () => [0,0,0,0]);
                score = 0; over = false;
                addTile(); addTile(); draw();
            }
            function draw() {
                body.innerHTML = `
                    <div class="app-toolbar">
                        <strong>Score: ${score}</strong>
                        <button class="retro-btn" id="g2048-rst" style="margin-left:auto;">New Game</button>
                    </div>
                    <div style="padding:10px;display:flex;flex-direction:column;align-items:center;gap:8px;flex:1;">
                        <div style="display:grid;grid-template-columns:repeat(4,62px);gap:6px;background:#bbada0;padding:6px;border-radius:4px;">
                            ${grid.flat().map((v) => `<div style="width:62px;height:62px;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:${v >= 1024 ? 17 : 22}px;background:${COLORS[v] || '#3c3a32'};color:${v <= 4 ? '#776e65' : '#fff'};border-radius:3px;">${v || ''}</div>`).join('')}
                        </div>
                        <div style="font-size:11px;opacity:0.8;">Use Arrow keys or WASD</div>
                    </div>
                `;
                body.querySelector('#g2048-rst').addEventListener('click', reset);
            }
            const onKey = (e) => {
                if (!winCtx.isFocused()) return;
                const m = { ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right', ArrowUp:'up', w:'up', ArrowDown:'down', s:'down' };
                if (m[e.key]) { e.preventDefault(); move(m[e.key]); }
            };
            window.addEventListener('keydown', onKey);
            winCtx.onClose(() => window.removeEventListener('keydown', onKey));
            reset();
        },
    });
})();
