(() => {
    window.RetroOS.registerApp('gomoku', {
        title: 'Gomoku',
        winIcon: 'games',
        kolibriIcon: 24,
        surface: 'flush',
        width: 340,
        height: 380,
        x: 260,
        y: 70,
        render(body) {
            const N = 13;
            let board, msg, over;
            function reset() { board = Array.from({ length: N }, () => Array(N).fill(0)); msg = 'Your turn (X)'; over = false; draw(); }
            function win(p) {
                for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (board[r][c] === p) {
                    for (const [dr, dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
                        let ok = true;
                        for (let k = 1; k < 5; k++) if (board[r + dr * k]?.[c + dc * k] !== p) ok = false;
                        if (ok) return true;
                    }
                }
                return false;
            }
            function draw() {
                body.innerHTML = `
                    <div class="app-toolbar"><strong>${msg}</strong><button class="retro-btn" id="gm-rst" style="margin-left:auto;">Reset</button></div>
                    <div style="display:grid;grid-template-columns:repeat(${N},22px);gap:1px;background:#854d0e;padding:2px;width:fit-content;margin:8px auto;">
                        ${board.map((row, r) => row.map((v, c) => `<button data-rc="${r},${c}" style="width:22px;height:22px;border:none;background:#fef3c7;font-weight:bold;color:${v===1?'#dc2626':'#2563eb'};">${v===1?'X':v===2?'O':''}</button>`).join('')).join('')}
                    </div>
                `;
                body.querySelector('#gm-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => {
                    if (over) return;
                    const [r, c] = b.dataset.rc.split(',').map(Number);
                    if (board[r][c]) return;
                    board[r][c] = 1;
                    if (win(1)) { msg = 'X Wins!'; over = true; draw(); return; }
                    const empty = [];
                    for (let rr=0;rr<N;rr++) for (let cc=0;cc<N;cc++) if (!board[rr][cc]) empty.push([rr,cc]);
                    if (empty.length) {
                        const [ar, ac] = empty[Math.floor(Math.random() * empty.length)];
                        board[ar][ac] = 2;
                        if (win(2)) { msg = 'O Wins!'; over = true; }
                    }
                    draw();
                }));
            }
            reset();
        },
    });
})();
