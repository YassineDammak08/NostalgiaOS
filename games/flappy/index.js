(() => {
    window.RetroOS.registerApp('flappy', {
        title: 'Floppy Bird',
        winIcon: 'games',
        kolibriIcon: 49,
        surface: 'flush',
        width: 360,
        height: 460,
        x: 290,
        y: 75,
        render(body, winCtx) {
            const W = 320, H = 360;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>Score: <span id="fb-score">0</span></strong>
                    <button class="retro-btn" id="fb-rst" style="margin-left:auto;">Restart</button>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;padding:8px;gap:6px;">
                    <canvas width="${W}" height="${H}" style="border:2px solid var(--win-dark);background:#5bc0eb;"></canvas>
                    <div style="font-size:11px;opacity:0.8;">Click canvas or press Space to flap!</div>
                </div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d');
            const scoreEl = body.querySelector('#fb-score');
            let birdY, birdV, pipes, score, alive, rafId = 0, tickN = 0;

            function reset() { birdY = H / 2; birdV = 0; pipes = []; score = 0; alive = true; tickN = 0; scoreEl.textContent = '0'; }
            function flap() { if (!alive) reset(); birdV = -6.2; }
            function loop() {
                if (!document.body.contains(canvas)) return;
                if (alive) {
                    tickN++;
                    birdV += 0.32; birdY += birdV;
                    if (tickN % 95 === 0) {
                        const gapY = 70 + Math.random() * (H - 180);
                        pipes.push({ x: W, gapY, scored: false });
                    }
                    pipes.forEach((p) => {
                        p.x -= 2.2;
                        if (!p.scored && p.x + 42 < 70) { p.scored = true; score++; scoreEl.textContent = score; }
                        if (70 + 12 > p.x && 70 - 12 < p.x + 42 && (birdY - 10 < p.gapY || birdY + 10 > p.gapY + 105)) alive = false;
                    });
                    pipes = pipes.filter((p) => p.x > -50);
                    if (birdY < 10 || birdY > H - 10) alive = false;
                }
                ctx.fillStyle = '#70c5ce'; ctx.fillRect(0, 0, W, H);
                ctx.fillStyle = '#3cb043';
                pipes.forEach((p) => {
                    ctx.fillRect(p.x, 0, 42, p.gapY);
                    ctx.fillRect(p.x, p.gapY + 105, 42, H - (p.gapY + 105));
                });
                ctx.fillStyle = '#f8d210';
                ctx.beginPath(); ctx.arc(70, birdY, 12, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#ff5c1a'; ctx.fillRect(80, birdY - 3, 7, 5);
                if (!alive) {
                    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
                    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText('CLICK OR SPACE TO RETRY', W / 2, H / 2);
                }
                rafId = requestAnimationFrame(loop);
            }
            const onKey = (e) => { if (winCtx.isFocused() && e.code === 'Space') { e.preventDefault(); flap(); } };
            canvas.addEventListener('mousedown', flap);
            body.querySelector('#fb-rst').addEventListener('click', reset);
            window.addEventListener('keydown', onKey);
            winCtx.onClose(() => { cancelAnimationFrame(rafId); window.removeEventListener('keydown', onKey); });
            reset();
            rafId = requestAnimationFrame(loop);
        },
    });
})();
