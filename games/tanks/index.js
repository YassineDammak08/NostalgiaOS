(() => {
    window.RetroOS.registerApp('tanks', {
        title: 'Tank Arena',
        winIcon: 'games',
        kolibriIcon: 67,
        surface: 'flush',
        width: 420,
        height: 415,
        x: 245,
        y: 70,
        render(body, winCtx) {
            const W = 380, H = 320;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>Kills: <span id="tk-sc">0</span></strong>
                    <button class="retro-btn" id="tk-rst" style="margin-left:auto;">Restart</button>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;padding:8px;gap:6px;">
                    <canvas width="${W}" height="${H}" style="border:1px solid var(--win-dark);background:#1b2218;"></canvas>
                    <div style="font-size:11px;opacity:0.8;">Arrow keys to drive • Space to fire</div>
                </div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d'), scEl = body.querySelector('#tk-sc');
            let player, enemies, bullets, kills, alive, tick = 0, rafId = 0;
            const keys = new Set();

            function spawnEnemy() { return { x: 30 + Math.random() * (W - 60), y: 26, dir: 2, cool: 40 }; }
            function reset() {
                player = { x: W / 2, y: H - 30, dir: 0 };
                enemies = [spawnEnemy(), spawnEnemy(), spawnEnemy()];
                bullets = []; kills = 0; alive = true; scEl.textContent = '0';
            }
            const DIRS = [[0,-1],[1,0],[0,1],[-1,0]];
            function loop() {
                if (!document.body.contains(canvas)) return;
                if (alive) {
                    tick++;
                    if (keys.has('ArrowUp')) { player.dir = 0; player.y = Math.max(16, player.y - 2.2); }
                    else if (keys.has('ArrowRight')) { player.dir = 1; player.x = Math.min(W - 16, player.x + 2.2); }
                    else if (keys.has('ArrowDown')) { player.dir = 2; player.y = Math.min(H - 16, player.y + 2.2); }
                    else if (keys.has('ArrowLeft')) { player.dir = 3; player.x = Math.max(16, player.x - 2.2); }

                    enemies.forEach((en) => {
                        const [dx, dy] = DIRS[en.dir];
                        en.x += dx * 1.2; en.y += dy * 1.2;
                        if (en.x < 16 || en.x > W - 16 || en.y < 16 || en.y > H - 16 || Math.random() < 0.02) en.dir = Math.floor(Math.random() * 4);
                        en.x = Math.max(16, Math.min(W - 16, en.x));
                        en.y = Math.max(16, Math.min(H - 16, en.y));
                        if (--en.cool <= 0) { en.cool = 65 + Math.random() * 50; bullets.push({ x: en.x, y: en.y, dx: DIRS[en.dir][0] * 4, dy: DIRS[en.dir][1] * 4, own: false }); }
                    });

                    bullets.forEach((b) => {
                        b.x += b.dx; b.y += b.dy;
                        if (b.own) {
                            enemies.forEach((en, i) => {
                                if (Math.hypot(b.x - en.x, b.y - en.y) < 14) { b.x = -99; kills++; scEl.textContent = kills; enemies[i] = spawnEnemy(); }
                            });
                        } else if (Math.hypot(b.x - player.x, b.y - player.y) < 14) alive = false;
                    });
                    bullets = bullets.filter((b) => b.x > 0 && b.x < W && b.y > 0 && b.y < H);
                }
                ctx.fillStyle = '#1b2218'; ctx.fillRect(0, 0, W, H);
                const drawTank = (t, col) => {
                    ctx.fillStyle = col; ctx.fillRect(t.x - 10, t.y - 10, 20, 20);
                    ctx.fillStyle = '#fff'; ctx.fillRect(t.x - 2 + DIRS[t.dir][0] * 8, t.y - 2 + DIRS[t.dir][1] * 8, 4, 4);
                };
                drawTank(player, '#22c55e');
                enemies.forEach((en) => drawTank(en, '#ef4444'));
                ctx.fillStyle = '#facc15'; bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 2, 4, 4));
                if (!alive) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TANK DESTROYED', W / 2, H / 2); }
                rafId = requestAnimationFrame(loop);
            }
            const onDown = (e) => {
                if (!winCtx.isFocused()) return;
                keys.add(e.key);
                if (e.code === 'Space' && alive) { e.preventDefault(); const [dx, dy] = DIRS[player.dir]; bullets.push({ x: player.x, y: player.y, dx: dx * 5, dy: dy * 5, own: true }); }
            };
            const onUp = (e) => keys.delete(e.key);
            body.querySelector('#tk-rst').addEventListener('click', reset);
            window.addEventListener('keydown', onDown);
            window.addEventListener('keyup', onUp);
            winCtx.onClose(() => { cancelAnimationFrame(rafId); window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp); });
            reset();
            rafId = requestAnimationFrame(loop);
        },
    });
})();
