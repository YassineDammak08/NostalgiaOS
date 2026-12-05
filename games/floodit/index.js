(() => {
    window.RetroOS.registerApp('floodit', {
        title: 'Flood It',
        winIcon: 'games',
        kolibriIcon: 59,
        surface: 'flush',
        width: 300,
        height: 360,
        x: 290,
        y: 80,
        render(body) {
            const N = 12, MAX_MOVES = 22, COLS = ['#ef4444','#3b82f6','#22c55e','#facc15','#a855f7','#f97316'];
            let board, moves;
            function reset() {
                board = Array.from({ length: N * N }, () => Math.floor(Math.random() * COLS.length));
                moves = 0; draw();
            }
            function flood(newCol) {
                const old = board[0];
                if (old === newCol || moves >= MAX_MOVES) return;
                moves++;
                const q = [0], vis = new Set([0]);
                while (q.length) {
                    const idx = q.pop();
                    board[idx] = newCol;
                    const r = Math.floor(idx / N), c = idx % N;
                    [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([nr, nc]) => {
                        if (nr>=0 && nr<N && nc>=0 && nc<N) {
                            const ni = nr * N + nc;
                            if (!vis.has(ni) && board[ni] === old) { vis.add(ni); q.push(ni); }
                        }
                    });
                }
                draw();
            }
            function draw() {
                const won = board.every((v) => v === board[0]);
                body.innerHTML = `
                    <div class="app-toolbar">
                        <strong>Moves: ${moves}/${MAX_MOVES} ${won ? '• WON!' : moves >= MAX_MOVES ? '• LOST' : ''}</strong>
                        <button class="retro-btn" id="fl-rst" style="margin-left:auto;">Reset</button>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(${N},20px);width:fit-content;margin:10px auto;border:2px solid #222;">
                        ${board.map((c) => `<div style="width:20px;height:20px;background:${COLS[c]};"></div>`).join('')}
                    </div>
                    <div style="display:flex;justify-content:center;gap:8px;margin-top:8px;">
                        ${COLS.map((c, i) => `<button data-c="${i}" style="width:28px;height:28px;background:${c};border:2px solid #222;"></button>`).join('')}
                    </div>
                `;
                body.querySelector('#fl-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => flood(Number(b.dataset.c))));
            }
            reset();
        },
    });
})();
