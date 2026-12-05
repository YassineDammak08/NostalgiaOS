(() => {
    window.RetroOS.registerApp('dino', {
        title: 'Dino Run',
        winIcon: 'games',
        kolibriIcon: 129,
        surface: 'flush',
        width: 500,
        height: 290,
        x: 210,
        y: 95,
        render(body, winCtx) {
            const W = 460, H = 190;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>Score: <span id="dn-score">0</span></strong>
                    <button class="retro-btn" id="dn-rst" style="margin-left:auto;">Restart</button>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;padding:10px;gap:6px;">
                    <canvas width="${W}" height="${H}" style="border:1px solid var(--win-dark);background:#f7f7f7;"></canvas>
                    <div style="font-size:11px;opacity:0.8;">Press Space / ↑ or Click to jump</div>
                </div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d');
            const scoreEl = body.querySelector('#dn-score');
            let dy, dv, obs, score, alive, tick = 0, rafId = 0;

            function reset() { dy = H - 50; dv = 0; obs = []; score = 0; alive = true; tick = 0; scoreEl.textContent = '0'; }
            function jump() { if (!alive) reset(); else if (dy >= H - 51) dv = -9.5; }
            function loop() {
                if (!document.body.contains(canvas)) return;
                if (alive) {
                    tick++;
                    dv += 0.5; dy = Math.min(H - 50, dy + dv);
                    if (tick % 65 === 0) obs.push({ x: W, w: 14 + Math.random() * 14, h: 24 + Math.random() * 16 });
                    obs.forEach((o) => {
                        o.x -= 4.5 + Math.min(4, score / 400);
                        if (44 + 22 > o.x && 44 < o.x + o.w && dy + 30 > H - 20 - o.h) alive = false;
                    });
                    obs = obs.filter((o) => o.x > -30);
                    if (tick % 4 === 0) { score++; scoreEl.textContent = score; }
                }
                ctx.fillStyle = '#f7f7f7'; ctx.fillRect(0, 0, W, H);
                ctx.fillStyle = '#535353'; ctx.fillRect(0, H - 20, W, 2);
                ctx.fillRect(44, dy, 24, 30);
                ctx.fillStyle = '#2d7a36';
                obs.forEach((o) => ctx.fillRect(o.x, H - 20 - o.h, o.w, o.h));
                if (!alive) { ctx.fillStyle = '#d12'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('GAME OVER — PRESS SPACE', W / 2, H / 2); }
                rafId = requestAnimationFrame(loop);
            }
            const onKey = (e) => { if (winCtx.isFocused() && (e.code === 'Space' || e.key === 'ArrowUp')) { e.preventDefault(); jump(); } };
            canvas.addEventListener('mousedown', jump);
            body.querySelector('#dn-rst').addEventListener('click', reset);
            window.addEventListener('keydown', onKey);
            winCtx.onClose(() => { cancelAnimationFrame(rafId); window.removeEventListener('keydown', onKey); });
            reset();
            rafId = requestAnimationFrame(loop);
        },
    });
})();
