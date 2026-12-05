(() => {
    const SUITS = ['♠', '♥', '♣', '♦'];
    const RED = new Set(['♥', '♦']);
    const RANKS = ['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];

    window.RetroOS.registerApp('freecell', {
        title: 'FreeCell',
        winIcon: 'freecell',
        kolibriIcon: 68,
        surface: 'flush',
        width: 650,
        height: 490,
        x: 195,
        y: 52,
        render(body) {
            let free, found, cols, sel, moves;

            function newGame() {
                const deck = [];
                for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) deck.push({ s, r });
                for (let i = deck.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [deck[i], deck[j]] = [deck[j], deck[i]];
                }
                cols = Array.from({ length: 8 }, () => []);
                deck.forEach((c, i) => cols[i % 8].push(c));
                free = [null, null, null, null];
                found = [[], [], [], []];
                sel = null;
                moves = 0;
                draw();
            }

            function canTableau(card, targetCol) {
                if (!targetCol.length) return true;
                const top = targetCol[targetCol.length - 1];
                return RED.has(SUITS[card.s]) !== RED.has(SUITS[top.s]) && card.r === top.r - 1;
            }

            function canFound(card, fIdx) {
                const p = found[fIdx];
                if (!p.length) return card.r === 1;
                const t = p[p.length - 1];
                return card.s === t.s && card.r === t.r + 1;
            }

            function cardHtml(c, active = false) {
                const col = RED.has(SUITS[c.s]) ? '#d00000' : '#111111';
                return `<div style="width:62px;height:86px;border:${active?'2px solid #facc15':'1px solid #222'};border-radius:4px;background:#fff;color:${col};padding:3px 5px;display:flex;flex-direction:column;justify-content:space-between;font-weight:bold;box-shadow:1px 1px 2px rgba(0,0,0,0.35);">
                    <div style="font-size:12px;">${RANKS[c.r]}${SUITS[c.s]}</div>
                    <div style="font-size:20px;text-align:center;">${SUITS[c.s]}</div>
                    <div style="font-size:12px;text-align:right;">${RANKS[c.r]}${SUITS[c.s]}</div>
                </div>`;
            }

            function takeSelected() {
                if (sel.type === 'free') { const c = free[sel.idx]; free[sel.idx] = null; return c; }
                return cols[sel.col].pop();
            }

            function peekSelected() {
                if (!sel) return null;
                if (sel.type === 'free') return free[sel.idx];
                const col = cols[sel.col];
                return col.length ? col[col.length - 1] : null;
            }

            function draw() {
                const won = found.every((f) => f.length === 13);
                body.innerHTML = `
                    <div class="app-toolbar">
                        <button class="retro-btn" id="fc-new">New Deal</button>
                        <span style="margin-left:8px;">Moves: <strong>${moves}</strong></span>
                        ${won ? '<strong style="color:#008000;margin-left:10px;">YOU WIN!</strong>' : ''}
                    </div>
                    <div style="flex:1;background:#0a6b31;padding:10px;overflow:auto;">
                        <div style="display:flex;justify-content:space-between;margin-bottom:14px;gap:12px;">
                            <div style="display:flex;gap:6px;">
                                ${free.map((c, i) => `<div data-free="${i}" style="width:62px;height:86px;border:2px inset #14532d;border-radius:4px;background:rgba(0,0,0,0.12);">${c ? cardHtml(c, sel?.type==='free'&&sel.idx===i) : ''}</div>`).join('')}
                            </div>
                            <div style="display:flex;gap:6px;">
                                ${found.map((f, i) => `<div data-found="${i}" style="width:62px;height:86px;border:2px solid rgba(255,255,255,0.4);border-radius:4px;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.45);font-size:20px;">${f.length ? cardHtml(f[f.length - 1]) : 'A'}</div>`).join('')}
                            </div>
                        </div>
                        <div style="display:flex;gap:10px;justify-content:center;">
                            ${cols.map((col, ci) => `
                                <div data-col="${ci}" style="position:relative;width:62px;min-height:260px;">
                                    ${col.map((c, idx) => `<div style="position:absolute;left:0;top:${idx * 22}px;">${cardHtml(c, sel?.type==='col'&&sel.col===ci&&idx===col.length-1)}</div>`).join('')}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="app-statusbar"><span>Click top card or free cell to move • Double-click to send to foundation</span></div>
                `;

                body.querySelector('#fc-new').addEventListener('click', newGame);
                body.querySelectorAll('[data-free]').forEach((el) => el.addEventListener('click', () => {
                    const i = Number(el.dataset.free);
                    if (sel && !free[i]) {
                        free[i] = takeSelected(); sel = null; moves++; draw();
                    } else if (free[i]) {
                        sel = sel?.type === 'free' && sel.idx === i ? null : { type: 'free', idx: i };
                        draw();
                    }
                }));

                body.querySelectorAll('[data-found]').forEach((el) => el.addEventListener('click', () => {
                    const fi = Number(el.dataset.found);
                    const c = peekSelected();
                    if (c && canFound(c, fi)) {
                        found[fi].push(takeSelected()); sel = null; moves++; draw();
                    }
                }));

                body.querySelectorAll('[data-col]').forEach((el) => el.addEventListener('click', () => {
                    const ci = Number(el.dataset.col);
                    const c = peekSelected();
                    if (sel && !(sel.type === 'col' && sel.col === ci) && c && canTableau(c, cols[ci])) {
                        cols[ci].push(takeSelected()); sel = null; moves++; draw();
                    } else if (cols[ci].length) {
                        sel = sel?.type === 'col' && sel.col === ci ? null : { type: 'col', col: ci };
                        draw();
                    } else { sel = null; draw(); }
                }));

                body.querySelectorAll('[data-col]').forEach((el) => el.addEventListener('dblclick', () => {
                    const ci = Number(el.dataset.col);
                    if (!cols[ci].length) return;
                    const c = cols[ci][cols[ci].length - 1];
                    for (let f = 0; f < 4; f++) if (canFound(c, f)) { found[f].push(cols[ci].pop()); sel = null; moves++; draw(); return; }
                }));
            }
            newGame();
        },
    });
})();
