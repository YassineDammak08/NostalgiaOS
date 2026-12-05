(() => {
    window.RetroOS.registerApp('minesweeper', {
        title: 'Minesweeper',
        winIcon: 'minesweeper',
        kolibriIcon: 14,
        width: 310,
        height: 390,
        x: 290,
        y: 75,
        render(body, winCtx) {
            let SIZE = 9, MINES = 10, board = [], over = false, sec = 0, started = false, timerId = null;

            function startTimer() {
                if (started) return;
                started = true;
                timerId = setInterval(() => {
                    if (!document.body.contains(body)) { clearInterval(timerId); return; }
                    if (!over) { sec++; const t = body.querySelector('#mn-tm'); if (t) t.textContent = String(Math.min(999, sec)).padStart(3, '0'); }
                }, 1000);
            }

            function init(sz = SIZE, mn = MINES) {
                SIZE = sz; MINES = mn; over = false; sec = 0; started = false;
                clearInterval(timerId);
                board = Array.from({ length: SIZE * SIZE }, () => ({ mine: false, revealed: false, flagged: false, count: 0 }));
                let p = 0;
                while (p < MINES) {
                    const idx = Math.floor(Math.random() * board.length);
                    if (!board[idx].mine) { board[idx].mine = true; p++; }
                }
                for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
                    if (board[r * SIZE + c].mine) continue;
                    let n = 0;
                    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                        const nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && board[nr * SIZE + nc].mine) n++;
                    }
                    board[r * SIZE + c].count = n;
                }
                draw();
            }

            function reveal(r, c) {
                const cell = board[r * SIZE + c];
                if (over || cell.revealed || cell.flagged) return;
                startTimer();
                cell.revealed = true;
                if (cell.mine) { over = true; board.forEach((b) => { if (b.mine) b.revealed = true; }); return; }
                if (cell.count === 0) {
                    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                        const nr = r + dr, nc = c + dc;
                        if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) reveal(nr, nc);
                    }
                }
                if (board.every((b) => b.mine || b.revealed)) over = true;
            }

            function draw() {
                const flags = board.filter((b) => b.flagged).length;
                const won = over && board.every((b) => b.mine || b.revealed);
                const lost = over && !won;
                body.innerHTML = `
                    <div class="inset-bevel" style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;margin-bottom:8px;">
                        <span style="background:#000;color:#f22;font-family:'DroidSansMono',monospace;font-size:16px;padding:2px 6px;">${String(Math.max(0, MINES - flags)).padStart(3, '0')}</span>
                        <button class="retro-btn" id="mn-rst" style="font-size:16px;padding:2px 8px;">${won ? '😎' : lost ? '😵' : '🙂'}</button>
                        <span id="mn-tm" style="background:#000;color:#f22;font-family:'DroidSansMono',monospace;font-size:16px;padding:2px 6px;">${String(sec).padStart(3, '0')}</span>
                    </div>
                    <div class="mines-grid" style="grid-template-columns:repeat(${SIZE},26px);"></div>
                    <p style="text-align:center;font-size:11px;margin:6px 0 0 0;">Left-click: uncover • Right-click: flag</p>
                `;
                body.querySelector('#mn-rst').addEventListener('click', () => init());
                const grid = body.querySelector('.mines-grid');
                const COLS = ['', '#0000ff', '#008000', '#ff0000', '#000080', '#800000', '#008080', '#000', '#808080'];
                board.forEach((cell, idx) => {
                    const b = document.createElement('button');
                    b.className = 'mine-cell' + (cell.revealed ? ' revealed' : '');
                    if (cell.revealed) {
                        if (cell.mine) { b.textContent = '💣'; b.style.background = '#f88'; }
                        else if (cell.count > 0) { b.textContent = cell.count; b.style.color = COLS[cell.count]; }
                    } else if (cell.flagged) b.textContent = '🚩';
                    b.addEventListener('click', () => { reveal(Math.floor(idx / SIZE), idx % SIZE); draw(); });
                    b.addEventListener('contextmenu', (e) => {
                        e.preventDefault();
                        if (!over && !cell.revealed) { cell.flagged = !cell.flagged; draw(); }
                    });
                    grid.appendChild(b);
                });
            }

            winCtx.onClose(() => clearInterval(timerId));
            init();
        },
    });
})();
