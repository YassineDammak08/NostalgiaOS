(() => {
    window.RetroOS.registerApp('snake', {
        title: 'Snake',
        winIcon: 'games',
        kolibriIcon: 32,
        surface: 'flush',
        width: 340,
        height: 400,
        x: 240,
        y: 70,
        render(body, winCtx) {
            const COLS = 18, ROWS = 18, CELL = 16;
            body.innerHTML = `
                <div class="app-toolbar">
                    <strong>Score: <span id="sn-score">0</span></strong>
                    <span style="margin-left:8px;opacity:0.8;">Best: <span id="sn-best">0</span></span>
                    <button class="retro-btn" id="sn-reset" style="margin-left:auto;">Restart</button>
                </div>
                <div style="display:flex;flex-direction:column;align-items:center;padding:8px;gap:6px;flex:1;">
                    <canvas width="${COLS * CELL}" height="${ROWS * CELL}" style="border:2px solid var(--win-dark);background:#101c14;"></canvas>
                    <div style="font-size:11px;opacity:0.8;">Use Arrow keys or WASD</div>
                </div>
            `;
            const canvas = body.querySelector('canvas'), ctx = canvas.getContext('2d');
            const scoreEl = body.querySelector('#sn-score'), bestEl = body.querySelector('#sn-best');
            let best = parseInt(localStorage.getItem('retro_snake_best') || '0', 10);
            bestEl.textContent = best;
            let snake, dir, nextDir, food, score, alive;

            function spawnFood() {
                while (true) {
                    const fx = Math.floor(Math.random() * COLS), fy = Math.floor(Math.random() * ROWS);
                    if (!snake.some((s) => s.x === fx && s.y === fy)) return { x: fx, y: fy };
                }
            }
            function reset() {
                snake = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];
                dir = { x: 1, y: 0 }; nextDir = dir; score = 0; alive = true;
                scoreEl.textContent = '0'; food = spawnFood(); draw();
            }
            function setDir(dx, dy) { if (dir.x + dx !== 0 || dir.y + dy !== 0) nextDir = { x: dx, y: dy }; }
            function step() {
                if (!alive) return;
                dir = nextDir;
                const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
                if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS || snake.some((s) => s.x === head.x && s.y === head.y)) {
                    alive = false; draw(); return;
                }
                snake.unshift(head);
                if (head.x === food.x && head.y === food.y) {
                    score += 10; scoreEl.textContent = score;
                    if (score > best) { best = score; bestEl.textContent = best; localStorage.setItem('retro_snake_best', String(best)); }
                    food = spawnFood();
                } else snake.pop();
                draw();
            }
            function draw() {
                ctx.fillStyle = '#101c14'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = '#ff4b4b'; ctx.fillRect(food.x * CELL + 2, food.y * CELL + 2, CELL - 4, CELL - 4);
                snake.forEach((s, i) => { ctx.fillStyle = i === 0 ? '#7df595' : '#35b856'; ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2); });
                if (!alive) {
                    ctx.fillStyle = 'rgba(0,0,0,0.62)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
                }
            }
            const onKey = (e) => {
                if (!winCtx.isFocused()) return;
                const map = { ArrowUp:[0,-1], w:[0,-1], W:[0,-1], ArrowDown:[0,1], s:[0,1], S:[0,1], ArrowLeft:[-1,0], a:[-1,0], A:[-1,0], ArrowRight:[1,0], d:[1,0], D:[1,0] };
                if (map[e.key]) { e.preventDefault(); setDir(...map[e.key]); }
            };
            body.querySelector('#sn-reset').addEventListener('click', reset);
            window.addEventListener('keydown', onKey);
            const timer = setInterval(() => { if (document.body.contains(canvas)) step(); }, 125);
            winCtx.onClose(() => { clearInterval(timer); window.removeEventListener('keydown', onKey); });
            reset();
        },
    });
})();
