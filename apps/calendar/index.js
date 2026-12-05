(() => {
    window.RetroOS.registerApp('calendar', {
        title: 'Date/Time Properties',
        winIcon: 'calendar',
        kolibriIcon: 52,
        width: 315,
        height: 330,
        x: 340,
        y: 90,
        render(body) {
            const now = new Date();
            let year = now.getFullYear(), month = now.getMonth();
            const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
            function draw() {
                const first = new Date(year, month, 1).getDay(), days = new Date(year, month + 1, 0).getDate();
                const cells = []; for (let i = 0; i < first; i++) cells.push(''); for (let d = 1; d <= days; d++) cells.push(d);
                body.innerHTML = `
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
                        <button class="retro-btn" id="cal-p">◀</button><strong>${MONTHS[month]} ${year}</strong><button class="retro-btn" id="cal-n">▶</button>
                    </div>
                    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center;">
                        ${['Su','Mo','Tu','We','Th','Fr','Sa'].map((d) => `<div style="font-weight:bold;background:#dfdfdf;padding:3px;">${d}</div>`).join('')}
                        ${cells.map((d) => { const tod = d === now.getDate() && month === now.getMonth() && year === now.getFullYear(); return `<div style="padding:5px 2px;background:${tod?'#000080':'#fff'};color:${tod?'#fff':'#000'};font-weight:${tod?'bold':'normal'};">${d}</div>`; }).join('')}
                    </div>
                `;
                body.querySelector('#cal-p').addEventListener('click', () => { if (--month < 0) { month = 11; year--; } draw(); });
                body.querySelector('#cal-n').addEventListener('click', () => { if (++month > 11) { month = 0; year++; } draw(); });
            }
            draw();
        },
    });
})();
