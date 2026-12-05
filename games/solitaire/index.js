(() => {
    const SUITS = ['♠', '♥', '♣', '♦'];
    const RED = new Set(['♥', '♦']);
    const RANKS = ['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];

    window.RetroOS.registerApp('solitaire', {
        title: 'Solitaire',
        winIcon: 'solitaire',
        kolibriIcon: 68,
        surface: 'flush',
        width: 650,
        height: 490,
        x: 185,
        y: 45,
        render(body) {
            let stock, waste, found, cols, sel, score, moves;

            function newGame() {
                const deck = [];
                for (let s = 0; s < 4; s++) {
                    for (let r = 1; r <= 13; r++) deck.push({ s, r, up: false });
                }
                for (let i = deck.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [deck[i], deck[j]] = [deck[j], deck[i]];
                }
                cols = Array.from({ length: 7 }, () => []);
                for (let c = 0; c < 7; c++) {
                    for (let k = 0; k <= c; k++) {
                        const card = deck.pop();
                        card.up = k === c;
                        cols[c].push(card);
                    }
                }
                stock = deck;
                waste = [];
                found = [[], [], [], []];
                sel = null;
                score = 0;
                moves = 0;
                draw();
            }

            function canTableau(card, targetCol) {
                if (!targetCol.length) return card.r === 13;
                const top = targetCol[targetCol.length - 1];
                return top.up && RED.has(SUITS[card.s]) !== RED.has(SUITS[top.s]) && card.r === top.r - 1;
            }

            function canFound(card, fIdx) {
                const pile = found[fIdx];
                if (!pile.length) return card.r === 1;
                const top = pile[pile.length - 1];
                return card.s === top.s && card.r === top.r + 1;
            }

            function flipTop(c) {
                const col = cols[c];
                if (col.length && !col[col.length - 1].up) {
                    col[col.length - 1].up = true;
                    score += 5;
                }
            }

            function autoToFound(src) {
                let card;
                if (src.type === 'waste' && waste.length) card = waste[waste.length - 1];
                else if (src.type === 'col') {
                    const col = cols[src.col];
                    if (src.idx === col.length - 1) card = col[col.length - 1];
                }
                if (!card) return false;
                for (let f = 0; f < 4; f++) {
                    if (canFound(card, f)) {
                        if (src.type === 'waste') waste.pop();
                        else { cols[src.col].pop(); flipTop(src.col); }
                        found[f].push(card);
                        score += 10;
                        moves++;
                        sel = null;
                        draw();
                        return true;
                    }
                }
                return false;
            }

            function cardHtml(c, active = false) {
                if (!c.up) {
                    return `<div style="width:68px;height:94px;border:1px solid #fff;border-radius:4px;background:repeating-linear-gradient(45deg,#1d4ed8,#1d4ed8 4px,#1e3a8a 4px,#1e3a8a 8px);box-shadow:1px 1px 2px rgba(0,0,0,0.4);"></div>`;
                }
                const col = RED.has(SUITS[c.s]) ? '#d00000' : '#111111';
                return `<div style="width:68px;height:94px;border:${active ? '2px solid #facc15' : '1px solid #222'};border-radius:4px;background:#ffffff;color:${col};padding:4px 5px;display:flex;flex-direction:column;justify-content:space-between;box-shadow:1px 1px 3px rgba(0,0,0,0.35);font-weight:bold;">
                    <div style="font-size:13px;line-height:1;">${RANKS[c.r]}${SUITS[c.s]}</div>
                    <div style="font-size:24px;text-align:center;">${SUITS[c.s]}</div>
                    <div style="font-size:13px;line-height:1;text-align:right;">${RANKS[c.r]}${SUITS[c.s]}</div>
                </div>`;
            }

            function draw() {
                const won = found.every((f) => f.length === 13);
                body.innerHTML = `
                    <div class="app-toolbar">
                        <button class="retro-btn" id="sol-new">Deal New Game</button>
                        <span style="margin-left:8px;">Score: <strong>${score}</strong> • Moves: <strong>${moves}</strong></span>
                        ${won ? '<strong style="color:#008000;margin-left:10px;">YOU WON!</strong>' : ''}
                    </div>
                    <div style="flex:1;background:#007a33;padding:12px;overflow:auto;">
                        <div style="display:flex;justify-content:space-between;margin-bottom:16px;">
                            <div style="display:flex;gap:10px;">
                                <button id="sol-stock" style="width:68px;height:94px;padding:0;border:2px dashed #9ae6b4;background:${stock.length?'repeating-linear-gradient(45deg,#1d4ed8,#1d4ed8 4px,#1e3a8a 4px,#1e3a8a 8px)':'transparent'};border-radius:4px;color:#fff;font-weight:bold;">
                                    ${stock.length ? '' : '↻'}
                                </button>
                                <div id="sol-waste" style="width:68px;height:94px;border:1px solid rgba(255,255,255,0.25);border-radius:4px;">
                                    ${waste.length ? cardHtml(waste[waste.length - 1], sel?.type === 'waste') : ''}
                                </div>
                            </div>
                            <div style="display:flex;gap:10px;">
                                ${found.map((f, i) => `<div data-found="${i}" style="width:68px;height:94px;border:2px solid rgba(255,255,255,0.35);border-radius:4px;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.5);font-size:22px;">
                                    ${f.length ? cardHtml(f[f.length - 1]) : 'A'}
                                </div>`).join('')}
                            </div>
                        </div>
                        <div style="display:flex;gap:14px;justify-content:center;">
                            ${cols.map((col, ci) => `
                                <div data-col="${ci}" style="position:relative;width:68px;min-height:260px;border:1px dashed rgba(255,255,255,0.2);border-radius:4px;">
                                    ${col.map((c, idx) => `<div data-card="${ci},${idx}" style="position:absolute;left:0;top:${idx * 22}px;">
                                        ${cardHtml(c, sel?.type === 'col' && sel.col === ci && idx >= sel.idx)}
                                    </div>`).join('')}
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="app-statusbar"><span>Click card to select, then click destination • Double-click to send card to Ace foundation</span></div>
                `;

                body.querySelector('#sol-new').addEventListener('click', newGame);
                body.querySelector('#sol-stock').addEventListener('click', () => {
                    sel = null;
                    if (stock.length) {
                        const c = stock.pop(); c.up = true; waste.push(c);
                    } else {
                        stock = waste.reverse().map((c) => ({ ...c, up: false }));
                        waste = [];
                    }
                    moves++; draw();
                });

                const wasteEl = body.querySelector('#sol-waste');
                wasteEl.addEventListener('click', () => {
                    if (!waste.length) return;
                    sel = sel?.type === 'waste' ? null : { type: 'waste' };
                    draw();
                });
                wasteEl.addEventListener('dblclick', () => autoToFound({ type: 'waste' }));

                body.querySelectorAll('[data-found]').forEach((fEl) => fEl.addEventListener('click', () => {
                    if (!sel) return;
                    const fi = Number(fEl.dataset.found);
                    let card = null;
                    if (sel.type === 'waste' && waste.length) card = waste[waste.length - 1];
                    else if (sel.type === 'col' && sel.idx === cols[sel.col].length - 1) card = cols[sel.col][sel.idx];
                    if (card && canFound(card, fi)) {
                        if (sel.type === 'waste') waste.pop();
                        else { cols[sel.col].pop(); flipTop(sel.col); }
                        found[fi].push(card); score += 10; moves++; sel = null; draw();
                    }
                }));

                body.querySelectorAll('[data-col]').forEach((cEl) => cEl.addEventListener('click', (e) => {
                    const ci = Number(cEl.dataset.col);
                    const cardDiv = e.target.closest('[data-card]');
                    if (sel) {
                        if (sel.type === 'waste' && waste.length) {
                            const card = waste[waste.length - 1];
                            if (canTableau(card, cols[ci])) {
                                cols[ci].push(waste.pop()); moves++; score += 5; sel = null; draw(); return;
                            }
                        } else if (sel.type === 'col' && sel.col !== ci) {
                            const moving = cols[sel.col].slice(sel.idx);
                            if (moving.length && canTableau(moving[0], cols[ci])) {
                                cols[ci].push(...moving);
                                cols[sel.col].splice(sel.idx);
                                flipTop(sel.col);
                                moves++; sel = null; draw(); return;
                            }
                        }
                    }
                    if (cardDiv) {
                        const [cc, idx] = cardDiv.dataset.card.split(',').map(Number);
                        if (cols[cc][idx].up) {
                            sel = sel?.type === 'col' && sel.col === cc && sel.idx === idx ? null : { type: 'col', col: cc, idx };
                            draw();
                        }
                    } else {
                        sel = null; draw();
                    }
                }));

                body.querySelectorAll('[data-card]').forEach((cd) => cd.addEventListener('dblclick', (e) => {
                    e.stopPropagation();
                    const [col, idx] = cd.dataset.card.split(',').map(Number);
                    autoToFound({ type: 'col', col, idx });
                }));
            }

            newGame();
        },
    });
})();
