(() => {
    window.RetroOS.registerApp('connect4', {
        title: 'Connect 4',
        winIcon: 'games',
        kolibriIcon: 100,
        surface: 'flush',
        width: 310,
        height: 330,
        x: 280,
        y: 80,
        render(body) {
            const R = 6, C = 7;
            let board, turn, msg;
            function reset() { board = Array.from({ length: R }, () => Array(C).fill(0)); turn = 1; msg = 'Your turn (Red)'; draw(); }
            function checkWin(p) {
                for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
                    if (board[r][c] !== p) continue;
                    for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
                        let ok = true;
                        for (let k = 1; k < 4; k++) if (board[r + dr * k]?.[c + dc * k] !== p) ok = false;
                        if (ok) return true;
                    }
                }
                return false;
            }
            function drop(col, p) {
                for (let r = R - 1; r >= 0; r--) if (!board[r][col]) { board[r][col] = p; return true; }
                return false;
            }
            function aiMove() {
                const valid = Array.from({ length: C }, (_, c) => c).filter((c) => !board[0][c]);
                if (!valid.length) return;
                const pick = valid[Math.floor(Math.random() * valid.length)];
                drop(pick, 2);
                if (checkWin(2)) { msg = 'CPU (Yellow) Wins!'; turn = 0; }
                else { msg = 'Your turn (Red)'; turn = 1; }
                draw();
            }
            function draw() {
                body.innerHTML = `
                    <div class="app-toolbar">
                        <strong>${msg}</strong>
                        <button class="retro-btn" id="c4-rst" style="margin-left:auto;">Restart</button>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(${C},34px);gap:4px;background:#1d4ed8;padding:8px;width:fit-content;margin:12px auto;border-radius:6px;">
                        ${board.map((row) => row.map((v, c) => `<button data-c="${c}" style="width:34px;height:34px;border-radius:50%;border:2px solid #1e3a8a;background:${v===1?'#ef4444':v===2?'#facc15':'#e5e7eb'};"></button>`).join('')).join('')}
                    </div>
                `;
                body.querySelector('#c4-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
                    if (turn !== 1) return;
                    if (drop(Number(b.dataset.c), 1)) {
                        if (checkWin(1)) { msg = 'You Win!'; turn = 0; draw(); }
                        else { turn = 2; msg = 'CPU thinking...'; draw(); setTimeout(aiMove, 260); }
                    }
                }));
            }
            reset();
        },
    });
})();
