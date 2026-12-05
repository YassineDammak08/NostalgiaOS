(() => {
    window.RetroOS.registerApp('lines', {
        title: 'Color Lines',
        winIcon: 'games',
        kolibriIcon: 116,
        surface: 'flush',
        width: 300,
        height: 345,
        x: 270,
        y: 80,
        render(body) {
            const N = 8, COLS = ['','#ef4444','#3b82f6','#22c55e','#facc15','#a855f7'];
            let board, sel, score;
            function spawn(cnt) {
                const empty = [];
                for (let r=0;r<N;r++) for (let c=0;c<N;c++) if (!board[r][c]) empty.push([r,c]);
                for (let i=0;i<cnt && empty.length;i++) {
                    const idx = Math.floor(Math.random()*empty.length);
                    const [r,c] = empty.splice(idx,1)[0];
                    board[r][c] = 1 + Math.floor(Math.random()*5);
                }
            }
            function checkLines() {
                const rm = new Set();
                for (let r=0;r<N;r++) for (let c=0;c<N;c++) if (board[r][c]) {
                    for (const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]) {
                        const line = [[r,c]];
                        let k = 1;
                        while (board[r+dr*k]?.[c+dc*k] === board[r][c]) { line.push([r+dr*k,c+dc*k]); k++; }
                        if (line.length >= 4) line.forEach(([lr,lc]) => rm.add(`${lr},${lc}`));
                    }
                }
                if (rm.size) { rm.forEach((s) => { const [r,c]=s.split(',').map(Number); board[r][c]=0; }); score += rm.size * 10; }
                return rm.size > 0;
            }
            function reset() { board = Array.from({ length: N }, () => Array(N).fill(0)); sel = null; score = 0; spawn(6); draw(); }
            function draw() {
                body.innerHTML = `
                    <div class="app-toolbar"><strong>Score: ${score} (Match 4+)</strong><button class="retro-btn" id="ln-rst" style="margin-left:auto;">Reset</button></div>
                    <div style="display:grid;grid-template-columns:repeat(${N},30px);gap:2px;background:#666;padding:3px;width:fit-content;margin:10px auto;">
                        ${board.map((row,r)=>row.map((v,c)=>`<button data-rc="${r},${c}" style="width:30px;height:30px;border:none;background:${sel&&sel[0]===r&&sel[1]===c?'#cbd5e1':'#f1f5f9'};display:flex;align-items:center;justify-content:center;">${v?`<span style="width:20px;height:20px;border-radius:50%;background:${COLS[v]};display:block;"></span>`:''}</button>`).join('')).join('')}
                    </div>
                `;
                body.querySelector('#ln-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => {
                    const [r,c] = b.dataset.rc.split(',').map(Number);
                    if (board[r][c]) { sel = [r,c]; draw(); }
                    else if (sel) {
                        board[r][c] = board[sel[0]][sel[1]]; board[sel[0]][sel[1]] = 0; sel = null;
                        if (!checkLines()) spawn(3);
                        checkLines(); draw();
                    }
                }));
            }
            reset();
        },
    });
})();
