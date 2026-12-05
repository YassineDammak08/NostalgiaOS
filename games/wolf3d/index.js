(() => {
    window.RetroOS.registerApp('wolf3d', {
        title: 'Wolfenstein 3D',
        winIcon: 'games',
        kolibriIcon: 126,
        surface: 'flush',
        width: 540,
        height: 410,
        x: 205,
        y: 60,
        render(body, winCtx) {
            const W = 480, H = 300;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>Wolfenstein 3D</strong>
                    <span id="w3-hud" style="margin-left:auto;font-family:'DroidSansMono',monospace;">HP: 100 • AMMO: 24 • SCORE: 0</span>
                    <button class="retro-btn" id="w3-reset">Restart</button>
                </div>
                <div style="flex:1;min-height:0;background:#000;display:flex;align-items:center;justify-content:center;">
                    <canvas width="${W}" height="${H}" tabindex="0" style="width:100%;height:100%;object-fit:contain;image-rendering:pixelated;outline:none;"></canvas>
                </div>
                <div class="app-statusbar"><span>WASD/Arrows: Move • Space/Click: Shoot • Reach the gold elevator!</span></div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d'), hudEl = body.querySelector('#w3-hud');
            const MAP = [
                [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
                [1,0,0,0,0,1,0,0,0,0,0,2,0,0,4,1],
                [1,0,0,0,0,1,0,2,2,0,0,2,0,0,0,1],
                [1,0,1,1,0,0,0,2,0,0,0,0,0,3,0,1],
                [1,0,1,0,0,0,0,0,0,3,3,0,0,3,0,1],
                [1,0,0,0,0,1,0,0,0,3,0,0,0,0,0,1],
                [1,2,2,0,1,1,1,0,0,0,0,2,2,0,0,1],
                [1,0,0,0,0,0,0,0,2,0,0,0,2,0,0,1],
                [1,0,3,3,0,0,0,0,2,0,0,0,0,0,0,1],
                [1,0,3,0,0,2,0,0,0,0,1,1,0,1,0,1],
                [1,0,0,0,0,2,0,0,0,0,0,0,0,0,0,1],
                [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            ];
            const keys = new Set();
            let px, py, pa, hp, ammo, score, muzzle, flashRed, msg, enemies, pickups, over, won, rafId = 0;

            function reset() {
                px = 2.5; py = 10.5; pa = -Math.PI / 2; hp = 100; ammo = 24; score = 0;
                muzzle = 0; flashRed = 0; over = false; won = false; msg = '';
                enemies = [{x:3.5,y:7.5,hp:2,cool:60},{x:6.5,y:5.5,hp:2,cool:80},{x:9.5,y:7.5,hp:3,cool:70},{x:8.5,y:2.5,hp:3,cool:55},{x:13.5,y:4.5,hp:3,cool:50}];
                pickups = [{x:1.5,y:7.5,type:'ammo',taken:false},{x:7.5,y:9.5,type:'med',taken:false},{x:11.5,y:5.5,type:'ammo',taken:false},{x:13.5,y:8.5,type:'med',taken:false}];
                hudEl.textContent = `HP: ${hp} • AMMO: ${ammo} • SCORE: ${score}`;
            }
            function wallBetween(x0, y0, x1, y1) {
                const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 8);
                for (let i = 1; i < steps; i++) {
                    const t = i / steps;
                    if (MAP[Math.floor(y0 + (y1 - y0) * t)]?.[Math.floor(x0 + (x1 - x0) * t)] > 0) return true;
                }
                return false;
            }
            function shoot() {
                if (over || won || ammo <= 0 || muzzle > 0) return;
                ammo--; muzzle = 10;
                let best = null, bd = 999;
                for (const en of enemies) {
                    if (en.hp <= 0) continue;
                    const dx = en.x - px, dy = en.y - py, d = Math.hypot(dx, dy);
                    let ang = Math.atan2(dy, dx) - pa;
                    while (ang > Math.PI) ang -= Math.PI * 2; while (ang < -Math.PI) ang += Math.PI * 2;
                    if (Math.abs(ang) < 0.16 && d < bd && !wallBetween(px, py, en.x, en.y)) { best = en; bd = d; }
                }
                if (best && --best.hp <= 0) score += 250;
                hudEl.textContent = `HP: ${Math.max(0, hp)} • AMMO: ${ammo} • SCORE: ${score}`;
            }
            function tick() {
                if (!document.body.contains(canvas)) return;
                if (!over && !won) {
                    if (keys.has('ArrowLeft') || keys.has('KeyA')) pa -= 0.055;
                    if (keys.has('ArrowRight') || keys.has('KeyD')) pa += 0.055;
                    let mx = 0, my = 0;
                    if (keys.has('ArrowUp') || keys.has('KeyW')) { mx += Math.cos(pa) * 0.075; my += Math.sin(pa) * 0.075; }
                    if (keys.has('ArrowDown') || keys.has('KeyS')) { mx -= Math.cos(pa) * 0.075; my -= Math.sin(pa) * 0.075; }
                    if (MAP[Math.floor(py)]?.[Math.floor(px + mx)] === 0) px += mx;
                    if (MAP[Math.floor(py + my)]?.[Math.floor(px)] === 0) py += my;
                    if (Math.hypot(px - 14.5, py - 1.5) < 1.35) { won = true; score += 1000; msg = 'STAGE CLEAR!'; }
                    for (const p of pickups) if (!p.taken && Math.hypot(px - p.x, py - p.y) < 0.6) {
                        p.taken = true; if (p.type === 'med') hp = Math.min(100, hp + 35); else ammo += 12;
                    }
                    for (const en of enemies) {
                        if (en.hp <= 0) continue;
                        const d = Math.hypot(px - en.x, py - en.y);
                        if (d < 8 && !wallBetween(px, py, en.x, en.y)) {
                            if (d > 1.8) {
                                const nx = en.x + ((px - en.x) / d) * 0.022, ny = en.y + ((py - en.y) / d) * 0.022;
                                if (MAP[Math.floor(ny)]?.[Math.floor(nx)] === 0) { en.x = nx; en.y = ny; }
                            }
                            if (--en.cool <= 0) {
                                en.cool = 65; hp -= 8; flashRed = 8;
                                if (hp <= 0) { over = true; msg = 'YOU DIED'; }
                            }
                        }
                    }
                    hudEl.textContent = `HP: ${Math.max(0, hp)} • AMMO: ${ammo} • SCORE: ${score}`;
                }
                if (muzzle > 0) muzzle--; if (flashRed > 0) flashRed--;
                ctx.fillStyle = '#383844'; ctx.fillRect(0, 0, W, H / 2);
                ctx.fillStyle = '#55514b'; ctx.fillRect(0, H / 2, W, H / 2);
                const fov = Math.PI / 3, zBuf = new Float32Array(W);
                const WC = { 1:[[52,92,165],[38,68,128]], 2:[[148,102,58],[110,74,40]], 3:[[148,52,52],[108,36,36]], 4:[[212,175,55],[168,134,34]] };
                for (let col = 0; col < W; col += 2) {
                    const ra = pa - fov / 2 + (col / W) * fov, rdx = Math.cos(ra), rdy = Math.sin(ra);
                    let mx = Math.floor(px), my = Math.floor(py);
                    const dx = Math.abs(1 / (rdx || 1e-6)), dy = Math.abs(1 / (rdy || 1e-6));
                    let sx = rdx < 0 ? -1 : 1, sy = rdy < 0 ? -1 : 1;
                    let sdx = rdx < 0 ? (px - mx) * dx : (mx + 1 - px) * dx;
                    let sdy = rdy < 0 ? (py - my) * dy : (my + 1 - py) * dy;
                    let hit = 0, side = 0;
                    for (let s = 0; s < 32 && !hit; s++) {
                        if (sdx < sdy) { sdx += dx; mx += sx; side = 0; } else { sdy += dy; my += sy; side = 1; }
                        hit = MAP[my]?.[mx] ?? 1;
                    }
                    const dist = Math.max(0.1, (side === 0 ? sdx - dx : sdy - dy) * Math.cos(ra - pa));
                    zBuf[col] = dist; zBuf[col + 1] = dist;
                    const lh = Math.min(H * 2, Math.floor(H / dist)), top = Math.floor((H - lh) / 2);
                    const sh = Math.max(0.28, 1 - dist / 12), rgb = (WC[hit] || WC[1])[side];
                    ctx.fillStyle = `rgb(${Math.floor(rgb[0]*sh)},${Math.floor(rgb[1]*sh)},${Math.floor(rgb[2]*sh)})`;
                    ctx.fillRect(col, top, 2, lh);
                }
                const sprites = [...pickups.filter((p) => !p.taken).map((p) => ({ ...p, kind: 'p' })), ...enemies.filter((e) => e.hp > 0).map((e) => ({ ...e, kind: 'e' }))]
                    .map((s) => ({ ...s, dist: Math.hypot(s.x - px, s.y - py) })).sort((a, b) => b.dist - a.dist);
                for (const sp of sprites) {
                    let ang = Math.atan2(sp.y - py, sp.x - px) - pa;
                    while (ang > Math.PI) ang -= Math.PI * 2; while (ang < -Math.PI) ang += Math.PI * 2;
                    if (Math.abs(ang) > fov * 0.7 || sp.dist < 0.3) continue;
                    const sx = Math.floor((0.5 + ang / fov) * W), sh = Math.floor((H / sp.dist) * (sp.kind === 'e' ? 0.78 : 0.35)), sw = Math.floor(sh * 0.65);
                    const sy = Math.floor(H / 2 + (sp.kind === 'e' ? -sh * 0.45 : H / sp.dist * 0.12));
                    if (sx >= 0 && sx < W && zBuf[sx] < sp.dist) continue;
                    ctx.fillStyle = sp.kind === 'e' ? '#6b4f35' : sp.type === 'med' ? '#fff' : '#eab308';
                    ctx.fillRect(sx - sw / 2, sy, sw, sh);
                }
                ctx.fillStyle = '#555'; ctx.fillRect(W / 2 - 10, H - 64 + (muzzle > 0 ? 8 : 0), 20, 64);
                if (muzzle > 6) { ctx.fillStyle = '#ffdf38'; ctx.beginPath(); ctx.arc(W / 2, H - 70, 14, 0, Math.PI * 2); ctx.fill(); }
                if (flashRed > 0) { ctx.fillStyle = 'rgba(220,20,20,0.35)'; ctx.fillRect(0, 0, W, H); }
                if (msg) { ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, H / 2 - 24, W, 48); ctx.fillStyle = won ? '#5af587' : '#f55'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(msg, W / 2, H / 2 + 7); }
                rafId = requestAnimationFrame(tick);
            }
            const onDown = (e) => { if (!winCtx.isFocused()) return; keys.add(e.code); if (e.code === 'Space') { e.preventDefault(); shoot(); } if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault(); };
            const onUp = (e) => keys.delete(e.code);
            canvas.addEventListener('mousedown', () => { canvas.focus(); shoot(); });
            body.querySelector('#w3-reset').addEventListener('click', () => { reset(); canvas.focus(); });
            window.addEventListener('keydown', onDown); window.addEventListener('keyup', onUp);
            winCtx.onClose(() => { cancelAnimationFrame(rafId); window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp); });
            reset(); rafId = requestAnimationFrame(tick);
        },
    });
})();
