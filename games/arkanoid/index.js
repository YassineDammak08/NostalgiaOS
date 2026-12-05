(() => {
    window.RetroOS.registerApp('arkanoid', {
        title: 'Arkanoid',
        winIcon: 'games',
        kolibriIcon: 12,
        surface: 'flush',
        width: 460,
        height: 415,
        x: 230,
        y: 70,
        render(body, winCtx) {
            const W = 420, H = 320;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>Score: <span id="ar-sc">0</span></strong>
                    <button class="retro-btn" id="ar-rst" style="margin-left:auto;">Restart</button>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;padding:8px;gap:6px;">
                    <canvas width="${W}" height="${H}" style="border:1px solid var(--win-dark);background:#12131c;"></canvas>
                    <div style="font-size:11px;opacity:0.8;">Move mouse or ← / → to bounce ball</div>
                </div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d'), scEl = body.querySelector('#ar-sc');
            let padX, bx, by, vx, vy, bricks, score, alive, rafId = 0;
            const BCOLS = ['#ef4444','#f97316','#eab308','#22c55e','#3b82f6'];

            function reset() {
                padX = W / 2 - 38; bx = W / 2; by = H - 40; vx = 3; vy = -3.4; score = 0; alive = true;
                bricks = [];
                for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) bricks.push({ x: 14 + c * 44, y: 24 + r * 20, w: 40, h: 14, color: BCOLS[r], hit: false });
                scEl.textContent = '0';
            }
            function loop() {
                if (!document.body.contains(canvas)) return;
                if (alive) {
                    bx += vx; by += vy;
                    if (bx < 6 || bx > W - 6) vx = -vx;
                    if (by < 6) vy = -vy;
                    if (by > H - 26 && by < H - 14 && bx > padX && bx < padX + 76) {
                        vy = -Math.abs(vy);
                        vx = ((bx - (padX + 38)) / 38) * 4.5;
                    }
                    for (const b of bricks) {
                        if (!b.hit && bx > b.x && bx < b.x + b.w && by > b.y && by < b.y + b.h) {
                            b.hit = true; vy = -vy; score += 20; scEl.textContent = score; break;
                        }
                    }
                    if (by > H) alive = false;
                }
                ctx.fillStyle = '#12131c'; ctx.fillRect(0, 0, W, H);
                bricks.forEach((b) => { if (!b.hit) { ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.w, b.h); } });
                ctx.fillStyle = '#e5e7eb'; ctx.fillRect(padX, H - 22, 76, 10);
                ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
                if (!alive || bricks.every((b) => b.hit)) {
                    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
                    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText(bricks.every((b) => b.hit) ? 'LEVEL CLEARED!' : 'GAME OVER', W / 2, H / 2);
                }
                rafId = requestAnimationFrame(loop);
            }
            canvas.addEventListener('mousemove', (e) => {
                const rect = canvas.getBoundingClientRect();
                padX = Math.max(0, Math.min(W - 76, ((e.clientX - rect.left) / rect.width) * W - 38));
            });
            const onKey = (e) => {
                if (!winCtx.isFocused()) return;
                if (e.key === 'ArrowLeft') padX = Math.max(0, padX - 24);
                if (e.key === 'ArrowRight') padX = Math.min(W - 76, padX + 24);
            };
            body.querySelector('#ar-rst').addEventListener('click', reset);
            window.addEventListener('keydown', onKey);
            winCtx.onClose(() => { cancelAnimationFrame(rafId); window.removeEventListener('keydown', onKey); });
            reset();
            rafId = requestAnimationFrame(loop);
        },
    });
})();
