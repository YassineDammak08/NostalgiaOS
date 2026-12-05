(() => {
    window.RetroOS.registerApp('memory', {
        title: 'Memory Blocks',
        winIcon: 'games',
        kolibriIcon: 80,
        surface: 'flush',
        width: 290,
        height: 340,
        x: 270,
        y: 80,
        render(body) {
            const ICONS = [0, 1, 3, 4, 14, 32, 47, 49];
            let cards, flipped, matched, moves;
            function reset() {
                cards = [...ICONS, ...ICONS].sort(() => Math.random() - 0.5);
                flipped = []; matched = new Set(); moves = 0; draw();
            }
            function draw() {
                body.innerHTML = `
                    <div class="app-toolbar">
                        <strong>Moves: ${moves} • Pairs: ${matched.size / 2}/8</strong>
                        <button class="retro-btn" id="mb-rst" style="margin-left:auto;">Restart</button>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(4,54px);gap:8px;width:fit-content;margin:14px auto;">
                        ${cards.map((ico, i) => {
                            const open = flipped.includes(i) || matched.has(i);
                            return `<button class="retro-btn" data-i="${i}" style="width:54px;height:54px;justify-content:center;padding:0;font-weight:bold;${open ? 'background:var(--win-light);' : ''}">
                                ${open ? `<span class="kos-icon32" style="background-position:0 -${ico * 32}px;"></span>` : '?'}
                            </button>`;
                        }).join('')}
                    </div>
                `;
                body.querySelector('#mb-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => {
                    const i = Number(b.dataset.i);
                    if (flipped.length === 2 || flipped.includes(i) || matched.has(i)) return;
                    flipped.push(i);
                    if (flipped.length === 2) {
                        moves++;
                        const [a, c] = flipped;
                        if (cards[a] === cards[c]) { matched.add(a); matched.add(c); flipped = []; }
                        else setTimeout(() => { flipped = []; draw(); }, 550);
                    }
                    draw();
                }));
            }
            reset();
        },
    });
})();
