(() => {
    window.RetroOS.registerApp('redsquare', {
        title: 'Red Square',
        winIcon: 'games',
        kolibriIcon: 115,
        surface: 'flush',
        width: 420,
        height: 435,
        x: 250,
        y: 70,
        render(body, winCtx) {
            const W = 380, H = 340;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>Time: <span id="rs-tm">0.0</span>s</strong>
                    <button class="retro-btn" id="rs-rst" style="margin-left:auto;">Restart</button>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;padding:8px;gap:6px;">
                    <canvas width="${W}" height="${H}" style="border:2px solid var(--win-dark);background:#1b3b1e;"></canvas>
                    <div style="font-size:11px;opacity:0.8;">Move red square with mouse — avoid blue blocks &amp; black walls!</div>
                </div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d'), tmEl = body.querySelector('#rs-tm');
            let px = W / 2, py = H / 2, started = false, alive = true, startT = 0, rafId = 0;
            let blocks = [];

            function reset() {
                px = W / 2; py = H / 2; started = false; alive = true; tmEl.textContent = '0.0';
                blocks = [
                    { x: 50, y: 50, w: 48, h: 48, vx: 2.3, vy: 2.1 },
                    { x: W - 95, y: 55, w: 54, h: 36, vx: -2.6, vy: 1.9 },
                    { x: 60, y: H - 90, w: 38, h: 56, vx: 2.1, vy: -2.4 },
                    { x: W - 95, y: H - 95, w: 62, h: 34, vx: -2.0, vy: -2.3 },
                ];
            }
            function loop() {
                if (!document.body.contains(canvas)) return;
                if (started && alive) {
                    const elapsed = (performance.now() - startT) / 1000;
                    tmEl.textContent = elapsed.toFixed(1);
                    const spd = 1 + elapsed * 0.04;
                    for (const b of blocks) {
                        b.x += b.vx * spd; b.y += b.vy * spd;
                        if (b.x < 16 || b.x + b.w > W - 16) b.vx = -b.vx;
                        if (b.y < 16 || b.y + b.h > H - 16) b.vy = -b.vy;
                        if (px + 14 > b.x && px - 14 < b.x + b.w && py + 14 > b.y && py - 14 < b.y + b.h) alive = false;
                    }
                    if (px - 14 < 16 || px + 14 > W - 16 || py - 14 < 16 || py + 14 > H - 16) alive = false;
                }
                ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
                ctx.fillStyle = '#e8efe8'; ctx.fillRect(16, 16, W - 32, H - 32);
                ctx.fillStyle = '#1e40af'; blocks.forEach((b) => ctx.fillRect(b.x, b.y, b.w, b.h));
                ctx.fillStyle = '#dc2626'; ctx.fillRect(px - 14, py - 14, 28, 28);
                if (!alive) {
                    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
                    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText(`Survived ${tmEl.textContent}s!`, W / 2, H / 2);
                }
                rafId = requestAnimationFrame(loop);
            }
            canvas.addEventListener('mousemove', (e) => {
                if (!alive) return;
                const rect = canvas.getBoundingClientRect();
                const nx = ((e.clientX - rect.left) / rect.width) * W;
                const ny = ((e.clientY - rect.top) / rect.height) * H;
                if (!started && Math.hypot(nx - px, ny - py) < 28) { started = true; startT = performance.now(); }
                if (started) { px = nx; py = ny; }
            });
            body.querySelector('#rs-rst').addEventListener('click', reset);
            winCtx.onClose(() => cancelAnimationFrame(rafId));
            reset();
            rafId = requestAnimationFrame(loop);
        },
    });
})();
