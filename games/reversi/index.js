(() => {
    window.RetroOS.registerApp('reversi', {
        title: 'Reversi',
        winIcon: 'games',
        kolibriIcon: 103,
        surface: 'flush',
        width: 310,
        height: 360,
        x: 270,
        y: 75,
        render(body) {
            const N = 8;
            let board, turn, msg;
            function reset() {
                board = Array.from({ length: N }, () => Array(N).fill(0));
                board[3][3] = 2; board[3][4] = 1; board[4][3] = 1; board[4][4] = 2;
                turn = 1; msg = 'Black (You) to move'; draw();
            }
            function flips(r, c, p) {
                if (board[r][c]) return [];
                const res = [];
                for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                    if (!dr && !dc) continue;
                    const line = [];
                    let nr = r + dr, nc = c + dc;
                    while (nr >= 0 && nr < N && nc >= 0 && nc < N && board[nr][nc] === 3 - p) {
                        line.push([nr, nc]); nr += dr; nc += dc;
                    }
                    if (line.length && board[nr]?.[nc] === p) res.push(...line);
                }
                return res;
            }
            function play(r, c, p) {
                const fl = flips(r, c, p);
                if (!fl.length) return false;
                board[r][c] = p;
                fl.forEach(([fr, fc]) => (board[fr][fc] = p));
                return true;
            }
            function aiMove() {
                const moves = [];
                for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
                    const fl = flips(r, c, 2);
                    if (fl.length) moves.push({ r, c, count: fl.length });
                }
                if (moves.length) {
                    moves.sort((a, b) => b.count - a.count);
                    play(moves[0].r, moves[0].c, 2);
                }
                turn = 1;
                const pMoves = [];
                for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (flips(r, c, 1).length) pMoves.push([r, c]);
                msg = pMoves.length ? 'Black (You) to move' : 'Game Over';
                draw();
            }
            function draw() {
                const bCnt = board.flat().filter((v) => v === 1).length;
                const wCnt = board.flat().filter((v) => v === 2).length;
                body.innerHTML = `
                    <div class="app-toolbar">
                        <strong>B:${bCnt} W:${wCnt} — ${msg}</strong>
                        <button class="retro-btn" id="rv-rst" style="margin-left:auto;">Reset</button>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(${N},32px);gap:1px;background:#111;padding:2px;width:fit-content;margin:10px auto;">
                        ${board.map((row, r) => row.map((v, c) => {
                            const valid = turn === 1 && flips(r, c, 1).length > 0;
                            return `<button data-rc="${r},${c}" style="width:32px;height:32px;border:none;background:#166534;display:flex;align-items:center;justify-content:center;">
                                ${v ? `<span style="width:22px;height:22px;border-radius:50%;background:${v===1?'#111':'#f8fafc'};display:block;"></span>` : valid ? `<span style="width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,0.45);"></span>` : ''}
                            </button>`;
                        }).join('')).join('')}
                    </div>
                `;
                body.querySelector('#rv-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => {
                    if (turn !== 1) return;
                    const [r, c] = b.dataset.rc.split(',').map(Number);
                    if (play(r, c, 1)) { turn = 2; msg = 'White thinking...'; draw(); setTimeout(aiMove, 260); }
                }));
            }
            reset();
        },
    });
})();
