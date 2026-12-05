(() => {
    window.RetroOS.registerApp('pong', {
        title: 'Pong',
        winIcon: 'games',
        kolibriIcon: 101,
        surface: 'flush',
        width: 480,
        height: 400,
        x: 220,
        y: 75,
        render(body, winCtx) {
            const W = 440, H = 300;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong id="pg-score">Player 0 — 0 CPU</strong>
                    <button class="retro-btn" id="pg-rst" style="margin-left:auto;">Reset</button>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;padding:8px;gap:6px;">
                    <canvas width="${W}" height="${H}" style="border:1px solid var(--win-dark);background:#081018;"></canvas>
                    <div style="font-size:11px;opacity:0.8;">Move mouse over arena or use ↑ / ↓</div>
                </div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d'), scEl = body.querySelector('#pg-score');
            let p1 = H / 2 - 30, p2 = H / 2 - 30, bx = W / 2, by = H / 2, vx = 3.5, vy = 2.6, s1 = 0, s2 = 0, rafId = 0;

            function resetBall(dir) { bx = W / 2; by = H / 2; vx = 3.6 * dir; vy = (Math.random() - 0.5) * 4.5; }
            function loop() {
                if (!document.body.contains(canvas)) return;
                bx += vx; by += vy;
                if (by < 6 || by > H - 6) vy = -vy;
                p2 += Math.max(-3.1, Math.min(3.1, by - (p2 + 30)));
                if (bx < 22 && by > p1 && by < p1 + 60) { vx = Math.abs(vx) * 1.04; vy += (by - (p1 + 30)) * 0.08; }
                if (bx > W - 22 && by > p2 && by < p2 + 60) { vx = -Math.abs(vx) * 1.04; vy += (by - (p2 + 30)) * 0.08; }
                if (bx < 0) { s2++; scEl.textContent = `Player ${s1} — ${s2} CPU`; resetBall(1); }
                if (bx > W) { s1++; scEl.textContent = `Player ${s1} — ${s2} CPU`; resetBall(-1); }

                ctx.fillStyle = '#081018'; ctx.fillRect(0, 0, W, H);
                ctx.fillStyle = '#253545'; for (let y = 0; y < H; y += 18) ctx.fillRect(W / 2 - 1, y, 2, 10);
                ctx.fillStyle = '#fff';
                ctx.fillRect(10, p1, 10, 60);
                ctx.fillRect(W - 20, p2, 10, 60);
                ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
                rafId = requestAnimationFrame(loop);
            }
            canvas.addEventListener('mousemove', (e) => {
                const rect = canvas.getBoundingClientRect();
                p1 = Math.max(0, Math.min(H - 60, ((e.clientY - rect.top) / rect.height) * H - 30));
            });
            const onKey = (e) => {
                if (!winCtx.isFocused()) return;
                if (e.key === 'ArrowUp') { e.preventDefault(); p1 = Math.max(0, p1 - 22); }
                if (e.key === 'ArrowDown') { e.preventDefault(); p1 = Math.min(H - 60, p1 + 22); }
            };
            body.querySelector('#pg-rst').addEventListener('click', () => { s1 = 0; s2 = 0; scEl.textContent = 'Player 0 — 0 CPU'; resetBall(1); });
            window.addEventListener('keydown', onKey);
            winCtx.onClose(() => { cancelAnimationFrame(rafId); window.removeEventListener('keydown', onKey); });
            rafId = requestAnimationFrame(loop);
        },
    });
})();
