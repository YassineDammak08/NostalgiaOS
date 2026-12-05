(() => {
    window.RetroOS.registerApp('checkers', {
        title: 'Checkers',
        winIcon: 'games',
        kolibriIcon: 20,
        surface: 'flush',
        width: 310,
        height: 350,
        x: 270,
        y: 75,
        render(body) {
            const N = 8;
            let board, sel, turn, msg;
            function reset() {
                board = Array.from({ length: N }, (_, r) => Array.from({ length: N }, (_, c) => {
                    if ((r + c) % 2 === 1) { if (r < 3) return 2; if (r > 4) return 1; }
                    return 0;
                }));
                sel = null; turn = 1; msg = 'Your turn (Red)'; draw();
            }
            function tryMove(sr, sc, dr, dc, p) {
                const distR = dr - sr, distC = dc - sc;
                if (board[dr][dc] !== 0 || (dr + dc) % 2 === 0) return false;
                if (Math.abs(distR) === 1 && Math.abs(distC) === 1 && ((p === 1 && distR === -1) || (p === 2 && distR === 1))) {
                    board[dr][dc] = p; board[sr][sc] = 0; return true;
                }
                if (Math.abs(distR) === 2 && Math.abs(distC) === 2) {
                    const mr = (sr + dr) / 2, mc = (sc + dc) / 2;
                    if (board[mr][mc] === 3 - p) { board[dr][dc] = p; board[sr][sc] = 0; board[mr][mc] = 0; return true; }
                }
                return false;
            }
            function aiMove() {
                for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (board[r][c] === 2) {
                    for (const [dr, dc] of [[r+2,c-2],[r+2,c+2],[r+1,c-1],[r+1,c+1]]) {
                        if (dr>=0&&dr<N&&dc>=0&&dc<N && tryMove(r, c, dr, dc, 2)) { turn = 1; msg = 'Your turn (Red)'; draw(); return; }
                    }
                }
                turn = 1; msg = 'Your turn (Red)'; draw();
            }
            function draw() {
                body.innerHTML = `
                    <div class="app-toolbar"><strong>${msg}</strong><button class="retro-btn" id="ck-rst" style="margin-left:auto;">Reset</button></div>
                    <div style="display:grid;grid-template-columns:repeat(${N},32px);width:fit-content;margin:10px auto;border:2px solid #222;">
                        ${board.map((row, r) => row.map((v, c) => {
                            const dark = (r + c) % 2 === 1, isSel = sel && sel[0] === r && sel[1] === c;
                            return `<button data-rc="${r},${c}" style="width:32px;height:32px;border:none;background:${isSel?'#fde047':dark?'#78350f':'#fef3c7'};display:flex;align-items:center;justify-content:center;">
                                ${v ? `<span style="width:22px;height:22px;border-radius:50%;background:${v===1?'#dc2626':'#111827'};border:2px solid #fff;"></span>` : ''}
                            </button>`;
                        }).join('')).join('')}
                    </div>
                `;
                body.querySelector('#ck-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => {
                    if (turn !== 1) return;
                    const [r, c] = b.dataset.rc.split(',').map(Number);
                    if (board[r][c] === 1) { sel = [r, c]; draw(); }
                    else if (sel && tryMove(sel[0], sel[1], r, c, 1)) { sel = null; turn = 2; msg = 'CPU moving...'; draw(); setTimeout(aiMove, 250); }
                }));
            }
            reset();
        },
    });
})();
