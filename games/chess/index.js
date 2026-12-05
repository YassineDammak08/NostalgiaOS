(() => {
    window.RetroOS.registerApp('chess', {
        title: 'Chess',
        winIcon: 'games',
        kolibriIcon: 82,
        surface: 'flush',
        width: 320,
        height: 365,
        x: 265,
        y: 75,
        render(body) {
            const PIECES = { r:'♜', n:'♞', b:'♝', q:'♛', k:'♚', p:'♟', R:'♖', N:'♘', B:'♗', Q:'♕', K:'♔', P:'♙' };
            let board, sel, turn, msg;
            function reset() {
                board = [
                    ['r','n','b','q','k','b','n','r'], ['p','p','p','p','p','p','p','p'],
                    ['','','','','','','',''], ['','','','','','','',''],
                    ['','','','','','','',''], ['','','','','','','',''],
                    ['P','P','P','P','P','P','P','P'], ['R','N','B','Q','K','B','N','R'],
                ];
                sel = null; turn = 'W'; msg = 'White to move'; draw();
            }
            function isWhite(p) { return p && p === p.toUpperCase(); }
            function draw() {
                body.innerHTML = `
                    <div class="app-toolbar"><strong>${msg}</strong><button class="retro-btn" id="ch-rst" style="margin-left:auto;">Reset</button></div>
                    <div style="display:grid;grid-template-columns:repeat(8,34px);width:fit-content;margin:10px auto;border:2px solid #222;">
                        ${board.map((row, r) => row.map((p, c) => {
                            const dark = (r + c) % 2 === 1, isSel = sel && sel[0] === r && sel[1] === c;
                            return `<button data-rc="${r},${c}" style="width:34px;height:34px;border:none;background:${isSel?'#fde047':dark?'#b58863':'#f0d9b5'};font-size:22px;line-height:1;color:#111;">${PIECES[p] || ''}</button>`;
                        }).join('')).join('')}
                    </div>
                `;
                body.querySelector('#ch-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => {
                    const [r, c] = b.dataset.rc.split(',').map(Number);
                    const p = board[r][c];
                    if (sel) {
                        const [sr, sc] = sel, sp = board[sr][sc];
                        if ((sr !== r || sc !== c) && (!p || isWhite(p) !== isWhite(sp))) {
                            board[r][c] = sp; board[sr][sc] = '';
                            turn = turn === 'W' ? 'B' : 'W';
                            msg = turn === 'W' ? 'White to move' : 'Black to move';
                        }
                        sel = null; draw();
                    } else if (p && ((turn === 'W') === isWhite(p))) { sel = [r, c]; draw(); }
                }));
            }
            reset();
        },
    });
})();
