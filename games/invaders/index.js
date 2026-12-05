(() => {
    window.RetroOS.registerApp('invaders', {
        title: 'Space Invaders',
        winIcon: 'games',
        kolibriIcon: 111,
        surface: 'flush',
        width: 460,
        height: 435,
        x: 240,
        y: 65,
        render(body, winCtx) {
            const W = 420, H = 340;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>Score: <span id="iv-sc">0</span></strong>
                    <button class="retro-btn" id="iv-rst" style="margin-left:auto;">Restart</button>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;padding:8px;gap:6px;">
                    <canvas width="${W}" height="${H}" style="border:1px solid var(--win-dark);background:#05070e;"></canvas>
                    <div style="font-size:11px;opacity:0.8;">← / → Move • Space Shoot</div>
                </div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d'), scEl = body.querySelector('#iv-sc');
            let px, bullets, eBullets, aliens, dir, score, alive, tick = 0, rafId = 0;
            const keys = new Set();

            function reset() {
                px = W / 2; bullets = []; eBullets = []; dir = 1; score = 0; alive = true; tick = 0;
                aliens = [];
                for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) aliens.push({ x: 38 + c * 42, y: 28 + r * 28, alive: true });
                scEl.textContent = '0';
            }
            function loop() {
                if (!document.body.contains(canvas)) return;
                if (alive) {
                    tick++;
                    if (keys.has('ArrowLeft')) px = Math.max(18, px - 4);
                    if (keys.has('ArrowRight')) px = Math.min(W - 18, px + 4);
                    bullets.forEach((b) => (b.y -= 6));
                    eBullets.forEach((b) => (b.y += 3.5));
                    bullets = bullets.filter((b) => b.y > 0);
                    eBullets = eBullets.filter((b) => b.y < H);

                    let hitEdge = false;
                    aliens.forEach((a) => {
                        if (!a.alive) return;
                        a.x += dir * 0.7;
                        if (a.x < 16 || a.x > W - 36) hitEdge = true;
                        bullets.forEach((b) => {
                            if (b.y > 0 && b.x > a.x && b.x < a.x + 24 && b.y > a.y && b.y < a.y + 16) {
                                a.alive = false; b.y = -99; score += 50; scEl.textContent = score;
                            }
                        });
                        if (a.y + 16 > H - 30) alive = false;
                    });
                    if (hitEdge) { dir = -dir; aliens.forEach((a) => (a.y += 12)); }
                    if (tick % 45 === 0) {
                        const live = aliens.filter((a) => a.alive);
                        if (live.length) {
                            const sh = live[Math.floor(Math.random() * live.length)];
                            eBullets.push({ x: sh.x + 12, y: sh.y + 16 });
                        }
                    }
                    eBullets.forEach((b) => { if (Math.abs(b.x - px) < 14 && b.y > H - 28 && b.y < H - 10) alive = false; });
                }
                ctx.fillStyle = '#05070e'; ctx.fillRect(0, 0, W, H);
                ctx.fillStyle = '#3ef57c'; ctx.fillRect(px - 14, H - 24, 28, 12); ctx.fillRect(px - 3, H - 30, 6, 8);
                ctx.fillStyle = '#c084fc';
                aliens.forEach((a) => { if (a.alive) ctx.fillRect(a.x, a.y, 24, 16); });
                ctx.fillStyle = '#facc15'; bullets.forEach((b) => ctx.fillRect(b.x - 1.5, b.y, 3, 8));
                ctx.fillStyle = '#ef4444'; eBullets.forEach((b) => ctx.fillRect(b.x - 1.5, b.y, 3, 8));
                if (!alive || aliens.every((a) => !a.alive)) {
                    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
                    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText(aliens.every((a) => !a.alive) ? 'EARTH SAVED!' : 'GAME OVER', W / 2, H / 2);
                }
                rafId = requestAnimationFrame(loop);
            }
            const onDown = (e) => {
                if (!winCtx.isFocused()) return;
                keys.add(e.key);
                if (e.code === 'Space' && alive) { e.preventDefault(); if (bullets.length < 4) bullets.push({ x: px, y: H - 32 }); }
            };
            const onUp = (e) => keys.delete(e.key);
            body.querySelector('#iv-rst').addEventListener('click', reset);
            window.addEventListener('keydown', onDown);
            window.addEventListener('keyup', onUp);
            winCtx.onClose(() => { cancelAnimationFrame(rafId); window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp); });
            reset();
            rafId = requestAnimationFrame(loop);
        },
    });
})();
