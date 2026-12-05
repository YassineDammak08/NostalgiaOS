(() => {
    window.RetroOS.registerApp('clicks', {
        title: 'Clickomania',
        winIcon: 'games',
        kolibriIcon: 18,
        surface: 'flush',
        width: 340,
        height: 330,
        x: 260,
        y: 80,
        render(body) {
            const R = 10, C = 12, COLS = ['', '#ef4444', '#3b82f6', '#22c55e', '#facc15', '#ec4899'];
            let board, score;
            function reset() {
                board = Array.from({ length: R }, () => Array.from({ length: C }, () => 1 + Math.floor(Math.random() * 5)));
                score = 0; draw();
            }
            function popGroup(sr, sc) {
                const target = board[sr][sc];
                if (!target) return;
                const q = [[sr, sc]], group = [], vis = new Set([`${sr},${sc}`]);
                while (q.length) {
                    const [r, c] = q.pop();
                    group.push([r, c]);
                    [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([nr, nc]) => {
                        if (nr>=0 && nr<R && nc>=0 && nc<C && !vis.has(`${nr},${nc}`) && board[nr][nc] === target) {
                            vis.add(`${nr},${nc}`); q.push([nr, nc]);
                        }
                    });
                }
                if (group.length < 2) return;
                group.forEach(([r, c]) => (board[r][c] = 0));
                score += group.length * (group.length - 1);
                for (let c = 0; c < C; c++) {
                    const col = [];
                    for (let r = R - 1; r >= 0; r--) if (board[r][c]) col.push(board[r][c]);
                    for (let r = R - 1; r >= 0; r--) board[r][c] = col[R - 1 - r] || 0;
                }
                draw();
            }
            function draw() {
                body.innerHTML = `
                    <div class="app-toolbar">
                        <strong>Score: ${score}</strong>
                        <button class="retro-btn" id="cl-rst" style="margin-left:auto;">New Board</button>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(${C},24px);gap:1px;width:fit-content;margin:10px auto;background:#222;padding:2px;">
                        ${board.map((row, r) => row.map((v, c) => `<button data-rc="${r},${c}" style="width:24px;height:24px;border:none;background:${v ? COLS[v] : '#111'};"></button>`).join('')).join('')}
                    </div>
                `;
                body.querySelector('#cl-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => popGroup(...b.dataset.rc.split(',').map(Number))));
            }
            reset();
        },
    });
})();
