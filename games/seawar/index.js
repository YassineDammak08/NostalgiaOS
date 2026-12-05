(() => {
    window.RetroOS.registerApp('seawar', {
        title: 'Sea War',
        winIcon: 'games',
        kolibriIcon: 66,
        surface: 'flush',
        width: 410,
        height: 295,
        x: 230,
        y: 80,
        render(body) {
            const N = 8;
            let enemy, shots, aiShots, myShips, msg, over;
            function placeFleet() {
                const g = Array.from({ length: N }, () => Array(N).fill(0));
                for (const len of [4, 3, 2, 2]) {
                    let ok = false;
                    while (!ok) {
                        const horiz = Math.random() < 0.5, r = Math.floor(Math.random() * N), c = Math.floor(Math.random() * N);
                        if ((horiz ? c + len : r + len) <= N) {
                            ok = true;
                            for (let k = 0; k < len; k++) if (g[horiz ? r : r + k][horiz ? c + k : c]) ok = false;
                            if (ok) for (let k = 0; k < len; k++) g[horiz ? r : r + k][horiz ? c + k : c] = 1;
                        }
                    }
                }
                return g;
            }
            function reset() {
                enemy = placeFleet(); myShips = placeFleet();
                shots = Array.from({ length: N }, () => Array(N).fill(0));
                aiShots = Array.from({ length: N }, () => Array(N).fill(0));
                msg = 'Click enemy waters to fire!'; over = false; draw();
            }
            function draw() {
                body.innerHTML = `
                    <div class="app-toolbar"><strong>${msg}</strong><button class="retro-btn" id="sw-rst" style="margin-left:auto;">New Battle</button></div>
                    <div style="display:flex;gap:14px;justify-content:center;padding:10px;flex-wrap:wrap;">
                        <div>
                            <div style="font-size:11px;font-weight:bold;margin-bottom:4px;">Your Fleet</div>
                            <div style="display:grid;grid-template-columns:repeat(${N},20px);gap:1px;background:#1e3a8a;">
                                ${myShips.map((row, r) => row.map((v, c) => `<div style="width:20px;height:20px;background:${aiShots[r][c]&&v?'#ef4444':aiShots[r][c]?'#60a5fa':v?'#475569':'#0284c7'};"></div>`).join('')).join('')}
                            </div>
                        </div>
                        <div>
                            <div style="font-size:11px;font-weight:bold;margin-bottom:4px;">Enemy Waters</div>
                            <div style="display:grid;grid-template-columns:repeat(${N},22px);gap:1px;background:#1e3a8a;">
                                ${shots.map((row, r) => row.map((s, c) => `<button data-rc="${r},${c}" style="width:22px;height:22px;border:none;background:${s===2?'#ef4444':s===1?'#60a5fa':'#0284c7'};color:#fff;font-size:11px;">${s===2?'X':s===1?'•':''}</button>`).join('')).join('')}
                            </div>
                        </div>
                    </div>
                `;
                body.querySelector('#sw-rst').addEventListener('click', reset);
                body.querySelectorAll('[data-rc]').forEach((b) => b.addEventListener('click', () => {
                    if (over) return;
                    const [r, c] = b.dataset.rc.split(',').map(Number);
                    if (shots[r][c]) return;
                    shots[r][c] = enemy[r][c] ? 2 : 1;
                    const enemyLeft = enemy.flat().filter((v, i) => v === 1 && shots[Math.floor(i/N)][i%N] !== 2).length;
                    if (!enemyLeft) { msg = 'VICTORY! Enemy fleet sunk!'; over = true; draw(); return; }
                    let ar, ac;
                    do { ar = Math.floor(Math.random() * N); ac = Math.floor(Math.random() * N); } while (aiShots[ar][ac]);
                    aiShots[ar][ac] = 1;
                    const myLeft = myShips.flat().filter((v, i) => v === 1 && !aiShots[Math.floor(i/N)][i%N]).length;
                    if (!myLeft) { msg = 'DEFEAT! Fleet lost.'; over = true; }
                    else msg = shots[r][c] === 2 ? 'Direct Hit!' : 'Splash — missed!';
                    draw();
                }));
            }
            reset();
        },
    });
})();
