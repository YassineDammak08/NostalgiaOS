(() => {
    function renderPlasma(stage, onStop) {
        stage.innerHTML = `<canvas width="360" height="240" style="width:100%;height:100%;image-rendering:pixelated;display:block;"></canvas>`;
        const canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        const img = ctx.createImageData(W, H), tex = new Uint8Array(W * H);
        const pal = new Uint32Array(256);
        for (let i = 0; i < 64; i++) pal[i] = (255 << 24) | (0 << 16) | (0 << 8) | (i * 4);
        for (let i = 0; i < 64; i++) pal[64 + i] = (255 << 24) | (0 << 16) | ((i * 4) << 8) | 252;
        for (let i = 0; i < 64; i++) pal[128 + i] = (255 << 24) | ((i * 4) << 16) | (252 << 8) | 252;
        for (let i = 0; i < 64; i++) pal[192 + i] = 0xfffcfcfc;
        const degToRad = Math.PI / 180;
        for (let y = 0; y < H; y++) {
            const sy = Math.sin(y * 5 * degToRad) * 63.5;
            for (let x = 0; x < W; x++) tex[y * W + x] = Math.round(sy + Math.sin(x * 3 * degToRad) * 63.5 + 127) & 255;
        }
        let offset = 0, rafId = 0;
        const data32 = new Uint32Array(img.data.buffer);
        function tick() {
            if (!document.body.contains(canvas)) return;
            for (let i = 0; i < tex.length; i++) data32[i] = pal[(tex[i] + offset) & 255];
            ctx.putImageData(img, 0, 0);
            offset = (offset + 2) & 255;
            rafId = requestAnimationFrame(tick);
        }
        onStop(() => cancelAnimationFrame(rafId));
        rafId = requestAnimationFrame(tick);
    }

    function renderSpiral(stage, onStop) {
        stage.innerHTML = `<canvas width="460" height="320" style="width:100%;height:100%;display:block;"></canvas>`;
        const canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d');
        let hueOffset = 0, rafId = 0;
        const radStep = (72.5 * Math.PI) / 180;
        function drawFrame() {
            if (!document.body.contains(canvas)) return;
            const W = canvas.width, H = canvas.height;
            ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
            let x = W / 2, y = H / 2, orient = 0, n = 4.0;
            const steps = Math.floor((H * 15) / 16) - 20;
            for (let i = 0; i < steps; i++) {
                ctx.strokeStyle = `hsl(${(hueOffset + i * 2) % 360}, 100%, 55%)`;
                ctx.beginPath(); ctx.moveTo(x, y);
                x += Math.cos(orient) * n; y += Math.sin(orient) * n;
                ctx.lineTo(x, y); ctx.stroke();
                orient += radStep; n += 0.95;
            }
            hueOffset = (hueOffset + 3) % 360;
            rafId = requestAnimationFrame(drawFrame);
        }
        onStop(() => cancelAnimationFrame(rafId));
        rafId = requestAnimationFrame(drawFrame);
    }

    function renderCube3d(stage, onStop) {
        const W = 440, H = 300;
        stage.innerHTML = `<canvas width="${W}" height="${H}" style="width:100%;height:100%;display:block;"></canvas>`;
        const canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d');
        const V = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
        const FACES = [[0,1,2,3,'#3b82f6'],[4,5,6,7,'#ef4444'],[0,1,5,4,'#22c55e'],[2,3,7,6,'#facc15'],[0,3,7,4,'#a855f7'],[1,2,6,5,'#f97316']];
        let ax = 0, ay = 0, rafId = 0;
        function loop() {
            if (!document.body.contains(canvas)) return;
            ax += 0.022; ay += 0.017;
            ctx.fillStyle = '#0d131a'; ctx.fillRect(0, 0, W, H);
            const pts = V.map(([x, y, z]) => {
                const y1 = y * Math.cos(ax) - z * Math.sin(ax), z1 = y * Math.sin(ax) + z * Math.cos(ax);
                const x2 = x * Math.cos(ay) + z1 * Math.sin(ay), z2 = -x * Math.sin(ay) + z1 * Math.cos(ay);
                const scale = 240 / (z2 + 4);
                return { x: W / 2 + x2 * scale, y: H / 2 + y1 * scale, z: z2 };
            });
            FACES.map(([a,b,c,d,col]) => ({ pts: [pts[a],pts[b],pts[c],pts[d]], z: (pts[a].z+pts[b].z+pts[c].z+pts[d].z)/4, col }))
                .sort((a, b) => b.z - a.z)
                .forEach((f) => {
                    ctx.fillStyle = f.col; ctx.strokeStyle = '#fff';
                    ctx.beginPath(); ctx.moveTo(f.pts[0].x, f.pts[0].y);
                    f.pts.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                });
            rafId = requestAnimationFrame(loop);
        }
        onStop(() => cancelAnimationFrame(rafId));
        rafId = requestAnimationFrame(loop);
    }

    function renderRay3d(stage, onStop) {
        const W = 220, H = 150;
        stage.innerHTML = `<canvas width="${W}" height="${H}" style="width:100%;height:100%;image-rendering:pixelated;display:block;"></canvas>`;
        const canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
        let t = 0, rafId = 0;
        function loop() {
            if (!document.body.contains(canvas)) return;
            t += 0.05;
            const spheres = [
                { x: Math.cos(t) * 1.1, y: 0.2 + Math.abs(Math.sin(t * 1.5)) * 0.6, z: 3.5 + Math.sin(t) * 0.7, r: 0.65, c: [240, 80, 70] },
                { x: Math.cos(t + 2.2) * 1.3, y: 0.35, z: 3.8 + Math.sin(t + 2.2) * 0.7, r: 0.55, c: [70, 210, 250] },
            ];
            for (let py = 0; py < H; py++) {
                const dy = (0.5 - py / H) * (H / W);
                for (let px = 0; px < W; px++) {
                    const dx = px / W - 0.5, len = Math.hypot(dx, dy, 1);
                    const rx = dx / len, ry = dy / len, rz = 1 / len;
                    let bestT = 999, hit = null;
                    for (const s of spheres) {
                        const ox = -s.x, oy = 0.7 - s.y, oz = -s.z;
                        const b = ox * rx + oy * ry + oz * rz, c = ox * ox + oy * oy + oz * oz - s.r * s.r, disc = b * b - c;
                        if (disc > 0) { const tt = -b - Math.sqrt(disc); if (tt > 0.1 && tt < bestT) { bestT = tt; hit = { type: 's', s, t: tt }; } }
                    }
                    if (!hit && ry < -0.02) { const ft = -0.7 / ry; if (ft > 0 && ft < 25) hit = { type: 'f', t: ft }; }
                    const idx = (py * W + px) * 4;
                    if (!hit) { d[idx] = 22; d[idx+1] = 36; d[idx+2] = 68; }
                    else if (hit.type === 'f') {
                        const fx = rx * hit.t, fz = rz * hit.t, chk = (Math.floor(fx * 2) + Math.floor(fz * 2)) & 1;
                        const fog = Math.max(0.15, 1 - hit.t / 18), v = (chk ? 225 : 45) * fog;
                        d[idx] = v; d[idx+1] = v; d[idx+2] = v * 1.05;
                    } else {
                        const hx = rx * hit.t, hy = 0.7 + ry * hit.t, hz = rz * hit.t;
                        const nx = (hx - hit.s.x) / hit.s.r, ny = (hy - hit.s.y) / hit.s.r, nz = (hz - hit.s.z) / hit.s.r;
                        const diff = Math.max(0.18, nx * 0.5 + ny * 0.7 - nz * 0.5);
                        d[idx] = hit.s.c[0] * diff; d[idx+1] = hit.s.c[1] * diff; d[idx+2] = hit.s.c[2] * diff;
                    }
                    d[idx+3] = 255;
                }
            }
            ctx.putImageData(img, 0, 0);
            rafId = requestAnimationFrame(loop);
        }
        onStop(() => cancelAnimationFrame(rafId));
        rafId = requestAnimationFrame(loop);
    }

    function renderMandelbrot(stage) {
        const W = 400, H = 260;
        stage.innerHTML = `<canvas width="${W}" height="${H}" style="width:100%;height:100%;image-rendering:pixelated;display:block;cursor:zoom-in;"></canvas>`;
        const canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d');
        let cx = -0.5, cy = 0, scale = 2.8;
        function draw() {
            const img = ctx.createImageData(W, H), d = img.data;
            for (let py = 0; py < H; py++) {
                const y0 = cy + (py / H - 0.5) * scale * (H / W);
                for (let px = 0; px < W; px++) {
                    const x0 = cx + (px / W - 0.5) * scale;
                    let x = 0, y = 0, it = 0;
                    while (x * x + y * y <= 4 && it < 64) { const xt = x * x - y * y + x0; y = 2 * x * y + y0; x = xt; it++; }
                    const idx = (py * W + px) * 4;
                    if (it === 64) { d[idx] = 0; d[idx+1] = 0; d[idx+2] = 0; }
                    else { d[idx] = (it * 9) % 255; d[idx+1] = (it * 15) % 255; d[idx+2] = (it * 24 + 40) % 255; }
                    d[idx+3] = 255;
                }
            }
            ctx.putImageData(img, 0, 0);
        }
        canvas.addEventListener('click', (e) => {
            const r = canvas.getBoundingClientRect();
            cx += ((e.clientX - r.left) / r.width - 0.5) * scale;
            cy += ((e.clientY - r.top) / r.height - 0.5) * scale * (H / W);
            scale /= 2.2; draw();
        });
        draw();
    }

    function renderLife(stage, onStop) {
        stage.innerHTML = `<canvas width="440" height="290" style="width:100%;height:100%;display:block;"></canvas>`;
        const canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d');
        const CELL = 8, COLS = Math.floor(canvas.width / CELL), ROWS = Math.floor(canvas.height / CELL);
        let grid = new Uint8Array(COLS * ROWS), next = new Uint8Array(COLS * ROWS);
        const pts = [[1,5],[1,6],[2,5],[2,6],[11,5],[11,6],[11,7],[12,4],[12,8],[13,3],[13,9],[14,3],[14,9],[15,6],[16,4],[16,8],[17,5],[17,6],[17,7],[18,6],[21,3],[21,4],[21,5],[22,3],[22,4],[22,5],[23,2],[23,6],[25,1],[25,2],[25,6],[25,7],[35,3],[35,4],[36,3],[36,4]];
        for (const [x, y] of pts) if (x < COLS && y < ROWS) grid[y * COLS + x] = 1;
        function step() {
            if (!document.body.contains(canvas)) return;
            for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
                let n = 0;
                for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
                    if (!dx && !dy) continue;
                    n += grid[((y + dy + ROWS) % ROWS) * COLS + ((x + dx + COLS) % COLS)];
                }
                const alive = grid[y * COLS + x];
                next[y * COLS + x] = alive ? (n === 2 || n === 3 ? 1 : 0) : n === 3 ? 1 : 0;
            }
            [grid, next] = [next, grid];
            ctx.fillStyle = '#0a0f14'; ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#3de07a';
            for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (grid[y * COLS + x]) ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
        }
        canvas.addEventListener('click', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = Math.floor(((e.clientX - rect.left) / rect.width) * COLS), y = Math.floor(((e.clientY - rect.top) / rect.height) * ROWS);
            if (x >= 0 && x < COLS && y >= 0 && y < ROWS) grid[y * COLS + x] ^= 1;
        });
        const timer = setInterval(step, 85);
        onStop(() => clearInterval(timer));
        step();
    }

    function renderFireworks(stage, onStop) {
        const W = 440, H = 290;
        stage.innerHTML = `<canvas width="${W}" height="${H}" style="width:100%;height:100%;display:block;"></canvas>`;
        const canvas = stage.querySelector('canvas'), ctx = canvas.getContext('2d');
        let parts = [], tick = 0, rafId = 0;
        function burst(bx, by) {
            const hue = Math.floor(Math.random() * 360);
            for (let i = 0; i < 42; i++) {
                const a = Math.random() * Math.PI * 2, s = 0.8 + Math.random() * 3.2;
                parts.push({ x: bx, y: by, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 60, hue });
            }
        }
        function loop() {
            if (!document.body.contains(canvas)) return;
            tick++;
            if (tick % 38 === 0) burst(60 + Math.random() * (W - 120), 40 + Math.random() * (H - 140));
            ctx.fillStyle = 'rgba(3,4,10,0.22)'; ctx.fillRect(0, 0, W, H);
            parts.forEach((p) => {
                p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.life--;
                ctx.fillStyle = `hsla(${p.hue}, 100%, 60%, ${p.life / 60})`;
                ctx.fillRect(p.x, p.y, 2.5, 2.5);
            });
            parts = parts.filter((p) => p.life > 0);
            rafId = requestAnimationFrame(loop);
        }
        canvas.addEventListener('click', (e) => {
            const r = canvas.getBoundingClientRect();
            burst(((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H);
        });
        burst(W / 2, H / 2);
        onStop(() => cancelAnimationFrame(rafId));
        rafId = requestAnimationFrame(loop);
    }

    const DEMOS = [
        { id: 'plasma', name: 'Plasma Wave', fn: renderPlasma },
        { id: 'spiral', name: 'Neon Spiral', fn: renderSpiral },
        { id: 'cube3d', name: '3D Shading Cube', fn: renderCube3d },
        { id: 'ray3d', name: '3D Raytracer', fn: renderRay3d },
        { id: 'fractal', name: 'Mandelbrot (Click Zoom)', fn: renderMandelbrot },
        { id: 'life', name: 'Conway Life (Glider Gun)', fn: renderLife },
        { id: 'fireworks', name: 'Fireworks Display', fn: renderFireworks },
    ];

    window.RetroOS.registerApp('democenter', {
        title: 'Demoscene & Screensavers',
        winIcon: 'themes',
        kolibriIcon: 3,
        surface: 'flush',
        width: 480,
        height: 390,
        x: 200,
        y: 65,
        render(body, winCtx) {
            body.innerHTML = `
                <div class="app-toolbar">
                    <label style="font-size:11px;">Effect:
                        <select id="demo-sel" class="retro-select">
                            ${DEMOS.map((d) => `<option value="${d.id}">${d.name}</option>`).join('')}
                        </select>
                    </label>
                    <button class="retro-btn" id="demo-rst" style="margin-left:auto;">Restart</button>
                </div>
                <div id="demo-stage" style="flex:1;min-height:0;background:#000;"></div>
            `;
            const sel = body.querySelector('#demo-sel');
            const stage = body.querySelector('#demo-stage');
            let stopFn = null;

            function runDemo() {
                if (stopFn) { stopFn(); stopFn = null; }
                const demo = DEMOS.find((d) => d.id === sel.value) || DEMOS[0];
                demo.fn(stage, (cb) => { stopFn = cb; });
            }
            sel.addEventListener('change', runDemo);
            body.querySelector('#demo-rst').addEventListener('click', runDemo);
            winCtx.onClose(() => { if (stopFn) stopFn(); });
            runDemo();
        },
    });
})();
