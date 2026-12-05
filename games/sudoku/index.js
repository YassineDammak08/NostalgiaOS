(() => {
    window.RetroOS.registerApp('sudoku', {
        title: 'Sudoku',
        winIcon: 'games',
        kolibriIcon: 25,
        surface: 'flush',
        width: 310,
        height: 380,
        x: 270,
        y: 70,
        render(body) {
            const BASE = [
                [5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],
                [8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],
                [9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9],
            ];
            let puzzle, fixed, board, selected = null;
            function reset() {
                puzzle = BASE.map((r) => [...r]);
                fixed = Array.from({ length: 9 }, () => Array(9).fill(true));
                for (let i = 0; i < 44; i++) {
                    const r = Math.floor(Math.random() * 9), c = Math.floor(Math.random() * 9);
                    puzzle[r][c] = 0; fixed[r][c] = false;
                }
                board = puzzle.map((r) => [...r]);
                draw();
            }
            function draw() {
                const solved = board.every((row, r) => row.every((v, c) => v === BASE[r][c]));
                body.innerHTML = `
                    <div class="app-toolbar">
                        <strong>${solved ? 'SOLVED!' : 'Sudoku 9x9'}</strong>
                        <button class="retro-btn" id="sd-rst" style="margin-left:auto;">New Puzzle</button>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(9,28px);width:fit-content;margin:10px auto;border:2px solid #222;">
                        ${board.map((row, r) => row.map((v, c) => {
                            const isSel = selected && selected[0] === r && selected[1] === c;
                            const wrong = !fixed[r][c] && v && v !== BASE[r][c];
                            return `<button data-rc="${r},${c}" style="width:28px;height:28px;border:1px solid #aaa;border-right:${c%3===2?'2px solid #222':'1px solid #bbb'};border-bottom:${r%3===2?'2px solid #222':'1px solid #bbb'};background:${isSel?'#bae6fd':fixed[r][c]?'#e5e7eb':'#fff'};color:${wrong?'#dc2626':'#111'};font-weight:${fixed[r][c]?'bold':'normal'};">${v||''}</button>`;
                        }).join('')).join('')}
                    </div>
                    <div style="display:flex;justify-content:center;gap:4px;">
                        ${[1,2,3,4,5,6,7,8,9,0].map((n) => `<button class="retro-btn" data-n="${n}" style="padding:3px 7px;min-width:22px;justify-content:center;">${n || 'X'}</button>`).join('')}
                    </div>
                `;
                body.querySelector('#sd-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => { selected = b.dataset.rc.split(',').map(Number); draw(); }));
                body.querySelectorAll('[data-n]').forEach((b) => b.addEventListener('click', () => {
                    if (!selected) return;
                    const [r, c] = selected;
                    if (!fixed[r][c]) { board[r][c] = Number(b.dataset.n); draw(); }
                }));
            }
            reset();
        },
    });
})();
