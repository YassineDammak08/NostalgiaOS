(() => {
    window.RetroOS.registerApp('doom', {
        title: 'DOOM (1993 Shareware — WASM)',
        winIcon: 'games',
        kolibriIcon: 43,
        surface: 'flush',
        width: 660,
        height: 490,
        x: 175,
        y: 42,
        async render(body, winCtx) {
            const W = 640, H = 400;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>DOOM (1993)</strong>
                    <button class="retro-btn" id="dm-pause" style="margin-left:auto;">Pause</button>
                    <button class="retro-btn" id="dm-restart">Restart</button>
                </div>
                <div style="flex:1;min-height:0;background:#000;display:flex;align-items:center;justify-content:center;position:relative;">
                    <canvas width="${W}" height="${H}" tabindex="0" style="width:100%;height:100%;object-fit:contain;image-rendering:pixelated;outline:none;"></canvas>
                    <div id="dm-loading" style="position:absolute;color:#ff4444;font-family:'DroidSansMono',monospace;font-size:13px;background:rgba(0,0,0,0.85);padding:10px 16px;border:1px solid #800;">Loading DOOM WASM...</div>
                </div>
                <div class="app-statusbar"><span>Arrows/WASD: Move • Ctrl/Click: Fire • Space/E: Open Door • 1-7: Weapons • Esc: Menu • Enter: Select</span></div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d');
            const loading = body.querySelector('#dm-loading'), pauseBtn = body.querySelector('#dm-pause');
            let rafId = 0, paused = false, disposed = false, instance = null, memory = null;

            function mapKey(e) {
                if (e.code === 'KeyW') return 173;
                if (e.code === 'KeyS') return 175;
                if (e.code === 'KeyA') return 172;
                if (e.code === 'KeyD') return 174;
                if (e.code === 'KeyE') return 32;
                const c = e.keyCode;
                switch (c) {
                    case 8: return 127; case 17: return 157; case 18: return 184;
                    case 37: return 172; case 38: return 173; case 39: return 174; case 40: return 175;
                    default: if (c >= 65 && c <= 90) return c + 32; if (c >= 112 && c <= 123) return c + 75; return c;
                }
            }

            const onDown = (e) => {
                if (!instance || !winCtx.isFocused() || paused) return;
                const code = mapKey(e);
                if (code) {
                    instance.exports.add_browser_event(0, code);
                    if ([32,37,38,39,40,13,27,9].includes(e.keyCode) || ['KeyW','KeyA','KeyS','KeyD','KeyE'].includes(e.code)) e.preventDefault();
                }
            };
            const onUp = (e) => { if (instance && winCtx.isFocused()) { const c = mapKey(e); if (c) instance.exports.add_browser_event(1, c); } };

            canvas.addEventListener('mousedown', (e) => { canvas.focus(); if (instance && !paused && e.button === 0) instance.exports.add_browser_event(0, 157); });
            canvas.addEventListener('mouseup', () => { if (instance) instance.exports.add_browser_event(1, 157); });

            async function boot() {
                cancelAnimationFrame(rafId);
                loading.style.display = 'block';
                memory = new WebAssembly.Memory({ initial: 108 });
                const noop = () => {};
                const imports = {
                    js: {
                        js_console_log: noop, js_stdout: noop, js_stderr: noop,
                        js_milliseconds_since_start: () => performance.now(),
                        js_draw_screen: (ptr) => {
                            if (disposed || !memory) return;
                            ctx.putImageData(new ImageData(new Uint8ClampedArray(memory.buffer, ptr, W * H * 4), W, H), 0, 0);
                        },
                    },
                    env: { memory },
                };
                try {
                    const resp = await fetch('/assets/games/doom.wasm');
                    const bytes = await resp.arrayBuffer();
                    const res = await WebAssembly.instantiate(bytes, imports);
                    if (disposed) return;
                    instance = res.instance;
                    loading.style.display = 'none';
                    instance.exports.main();
                    canvas.focus();
                    const step = () => {
                        if (disposed || !document.body.contains(canvas)) return;
                        if (!paused && instance) instance.exports.doom_loop_step();
                        rafId = requestAnimationFrame(step);
                    };
                    rafId = requestAnimationFrame(step);
                } catch (err) {
                    loading.textContent = 'DOOM load failed: ' + (err?.message || err);
                }
            }

            pauseBtn.addEventListener('click', () => { paused = !paused; pauseBtn.textContent = paused ? 'Resume' : 'Pause'; canvas.focus(); });
            body.querySelector('#dm-restart').addEventListener('click', () => { paused = false; pauseBtn.textContent = 'Pause'; boot(); });
            window.addEventListener('keydown', onDown);
            window.addEventListener('keyup', onUp);
            winCtx.onClose(() => { disposed = true; cancelAnimationFrame(rafId); window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp); });
            boot();
        },
    });
})();
