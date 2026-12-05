(() => {
    window.RetroOS.registerApp('puzzle15', {
        title: '15 Puzzle',
        winIcon: 'games',
        kolibriIcon: 34,
        surface: 'flush',
        width: 280,
        height: 330,
        x: 270,
        y: 80,
        render(body) {
            let tiles = [], moves = 0;
            function reset() {
                tiles = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,0];
                for (let i = 0; i < 160; i++) {
                    const z = tiles.indexOf(0), zr = Math.floor(z / 4), zc = z % 4;
                    const nb = [[zr-1,zc],[zr+1,zc],[zr,zc-1],[zr,zc+1]].filter(([r,c]) => r>=0&&r<4&&c>=0&&c<4);
                    const [nr, nc] = nb[Math.floor(Math.random() * nb.length)];
                    const ni = nr * 4 + nc;
                    [tiles[z], tiles[ni]] = [tiles[ni], tiles[z]];
                }
                moves = 0; draw();
            }
            function draw() {
                const won = tiles.slice(0, 15).every((v, i) => v === i + 1);
                body.innerHTML = `
                    <div class="app-toolbar">
                        <strong>Moves: ${moves} ${won ? '• SOLVED!' : ''}</strong>
                        <button class="retro-btn" id="p15-rst" style="margin-left:auto;">Shuffle</button>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(4,56px);gap:4px;width:fit-content;margin:14px auto;">
                        ${tiles.map((v, i) => `<button class="retro-btn" style="height:56px;justify-content:center;font-size:18px;font-weight:bold;${v ? '' : 'opacity:0.25;'}" data-i="${i}">${v || ''}</button>`).join('')}
                    </div>
                `;
                body.querySelector('#p15-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-i]').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const idx = Number(btn.dataset.i), z = tiles.indexOf(0);
                        if (Math.abs(Math.floor(idx/4)-Math.floor(z/4)) + Math.abs((idx%4)-(z%4)) === 1) {
                            [tiles[idx], tiles[z]] = [tiles[z], tiles[idx]];
                            moves++; draw();
                        }
                    });
                });
            }
            reset();
        },
    });
})();
