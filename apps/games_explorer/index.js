(() => {
    const GROUPS = [
        {
            title: '3D Classics & Pinball',
            items: [
                { id: 'pinball', label: '3D Pinball Space Cadet', winIcon: 'pinball', k: 49 },
                { id: 'doom', label: 'DOOM (1993 WASM)', winIcon: 'games', k: 43 },
                { id: 'wolf3d', label: 'Wolfenstein 3D', winIcon: 'games', k: 126 },
            ],
        },
        {
            title: 'Classic Windows Cards & Mines',
            items: [
                { id: 'solitaire', label: 'Solitaire', winIcon: 'solitaire', k: 68 },
                { id: 'freecell', label: 'FreeCell', winIcon: 'freecell', k: 68 },
                { id: 'minesweeper', label: 'Minesweeper', winIcon: 'minesweeper', k: 14 },
            ],
        },
        {
            title: 'Arcade & Action',
            items: [
                { id: 'snake', label: 'Snake', winIcon: 'games', k: 32 },
                { id: 'tetris', label: 'Tetris', winIcon: 'games', k: 47 },
                { id: 'flappy', label: 'Floppy-Bird', winIcon: 'games', k: 49 },
                { id: 'dino', label: 'Dino Runner', winIcon: 'games', k: 129 },
                { id: 'invaders', label: 'Space Invaders', winIcon: 'games', k: 111 },
                { id: 'tanks', label: 'Battle Tanks', winIcon: 'games', k: 67 },
                { id: 'pong', label: 'Pong', winIcon: 'games', k: 101 },
                { id: 'arkanoid', label: 'Arkanoid / Arcanii', winIcon: 'games', k: 12 },
                { id: 'xonix', label: 'Xonix', winIcon: 'games', k: 21 },
                { id: 'redsquare', label: 'RedSquare', winIcon: 'games', k: 115 },
                { id: 'seawar', label: 'Sea War', winIcon: 'games', k: 66 },
            ],
        },
        {
            title: 'Puzzle & Strategy',
            items: [
                { id: 'g2048', label: '2048', winIcon: 'games', k: 53 },
                { id: 'sudoku', label: 'Sudoku', winIcon: 'games', k: 25 },
                { id: 'puzzle15', label: '15 Puzzle', winIcon: 'games', k: 34 },
                { id: 'floodit', label: 'Flood-It', winIcon: 'games', k: 59 },
                { id: 'lights', label: 'Lights Out', winIcon: 'games', k: 106 },
                { id: 'clicks', label: 'Clicks', winIcon: 'games', k: 18 },
                { id: 'pipes', label: 'Pipes', winIcon: 'games', k: 26 },
                { id: 'lines', label: 'Color Lines', winIcon: 'games', k: 116 },
                { id: 'memory', label: 'Memory Icons', winIcon: 'themes', k: 80 },
                { id: 'connect4', label: 'Connect 4', winIcon: 'games', k: 100 },
                { id: 'reversi', label: 'Reversi / Othello', winIcon: 'games', k: 103 },
                { id: 'gomoku', label: 'Gomoku', winIcon: 'games', k: 24 },
                { id: 'checkers', label: 'Checkers', winIcon: 'games', k: 20 },
                { id: 'chess', label: 'Chess', winIcon: 'games', k: 82 },
            ],
        },
    ];

    window.RetroOS.registerApp('games_explorer', {
        title: 'C:\\GAMES — Games Explorer (31 Titles)',
        winIcon: 'games',
        kolibriIcon: 35,
        width: 650,
        height: 495,
        x: 185,
        y: 48,
        render(body, winCtx) {
            body.innerHTML = GROUPS.map((g) => `
                <div style="margin-bottom:12px;">
                    <div style="font-weight:bold;border-bottom:1px solid #808080;padding-bottom:3px;margin-bottom:8px;">${g.title}</div>
                    <div class="icon-grid">
                        ${g.items.map((it) => `
                            <button class="icon-tile" data-game="${it.id}">
                                ${window.RetroOS.renderIconHtml(it.winIcon, it.k, 32)}
                                <span>${it.label}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
            `).join('');
            body.querySelectorAll('[data-game]').forEach((b) => b.addEventListener('click', () => winCtx.wm.openApp(b.dataset.game)));
        },
    });
})();
