(() => {
    window.RetroOS.registerApp('pipes', {
        title: 'Pipes',
        winIcon: 'games',
        kolibriIcon: 26,
        surface: 'flush',
        width: 290,
        height: 345,
        x: 270,
        y: 80,
        render(body) {
            const N = 5;
            const TYPES = { 0:'─', 1:'│', 2:'┌', 3:'┐', 4:'┘', 5:'└', 6:'┼' };
            let grid, moves;
            function reset() {
                grid = Array.from({ length: N }, () => Array.from({ length: N }, () => Math.floor(Math.random() * 7)));
                grid[0][0] = 0; grid[N-1][N-1] = 0; moves = 0; draw();
            }
            function rotateTile(r, c) {
                const v = grid[r][c];
                if (v === 0) grid[r][c] = 1;
                else if (v === 1) grid[r][c] = 0;
                else if (v >= 2 && v <= 5) grid[r][c] = 2 + ((v - 2 + 1) % 4);
                moves++; draw();
            }
            function draw() {
                body.innerHTML = `
                    <div class="app-toolbar"><strong>Moves: ${moves}</strong><button class="retro-btn" id="pp-rst" style="margin-left:auto;">Shuffle</button></div>
                    <div style="display:grid;grid-template-columns:repeat(${N},46px);gap:3px;width:fit-content;margin:14px auto;">
                        ${grid.map((row,r)=>row.map((v,c)=>`<button class="retro-btn" data-rc="${r},${c}" style="height:46px;justify-content:center;padding:0;font-size:22px;color:${(r===0&&c===0)||(r===N-1&&c===N-1)?'#0284c7':'inherit'};">${TYPES[v]}</button>`).join('')).join('')}
                    </div>
                    <div style="text-align:center;font-size:11px;opacity:0.8;">Click pipes to rotate and connect top-left to bottom-right!</div>
                `;
                body.querySelector('#pp-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => rotateTile(...b.dataset.rc.split(',').map(Number))));
            }
            reset();
        },
    });
})();
