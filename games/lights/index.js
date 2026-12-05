(() => {
    window.RetroOS.registerApp('lights', {
        title: 'Lights Out',
        winIcon: 'games',
        kolibriIcon: 106,
        surface: 'flush',
        width: 280,
        height: 330,
        x: 280,
        y: 85,
        render(body) {
            let grid = Array(25).fill(false), moves = 0;
            function toggle(idx) {
                const r = Math.floor(idx / 5), c = idx % 5;
                [[r,c],[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([nr, nc]) => {
                    if (nr>=0 && nr<5 && nc>=0 && nc<5) grid[nr * 5 + nc] = !grid[nr * 5 + nc];
                });
            }
            function reset() {
                grid.fill(false); moves = 0;
                for (let i = 0; i < 12; i++) toggle(Math.floor(Math.random() * 25));
                draw();
            }
            function draw() {
                const won = grid.every((v) => !v);
                body.innerHTML = `
                    <div class="app-toolbar">
                        <strong>Moves: ${moves} ${won ? '• ALL OFF!' : ''}</strong>
                        <button class="retro-btn" id="lt-rst" style="margin-left:auto;">New Puzzle</button>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(5,44px);gap:5px;width:fit-content;margin:14px auto;">
                        ${grid.map((on, i) => `<button data-i="${i}" style="width:44px;height:44px;border:2px solid #333;background:${on ? '#facc15' : '#26303d'};"></button>`).join('')}
                    </div>
                `;
                body.querySelector('#lt-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { toggle(Number(b.dataset.i)); moves++; draw(); }));
            }
            reset();
        },
    });
})();
