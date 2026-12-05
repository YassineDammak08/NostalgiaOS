(() => {
    window.RetroOS.registerApp('piano', {
        title: 'Sound Blaster Synth',
        winIcon: 'music',
        kolibriIcon: 22,
        width: 470,
        height: 245,
        x: 240,
        y: 110,
        render(body, winCtx) {
            const NOTES = [
                ['C4',261.63],['C#4',277.18],['D4',293.66],['D#4',311.13],['E4',329.63],['F4',349.23],['F#4',369.99],
                ['G4',392.00],['G#4',415.30],['A4',440.00],['A#4',466.16],['B4',493.88],['C5',523.25],
            ];
            body.innerHTML = `
                <div style="text-align:center;padding:8px;">
                    <p style="margin:0 0 10px 0;">Click keys or press <strong>A S D F G H J K</strong></p>
                    <div style="display:flex;justify-content:center;gap:2px;">
                        ${NOTES.map(([n, f]) => `<button data-f="${f}" style="width:${n.includes('#')?24:34}px;height:${n.includes('#')?82:125}px;background:${n.includes('#')?'#222':'#fff'};color:${n.includes('#')?'#fff':'#111'};border:1px solid #333;font-size:10px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;">${n}</button>`).join('')}
                    </div>
                </div>
            `;
            body.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('mousedown', () => window.RetroKernel.playTone(Number(b.dataset.f), 0.35, 'triangle', 0.14)));
            const MAP = { a:261.63, w:277.18, s:293.66, e:311.13, d:329.63, f:349.23, t:369.99, g:392, y:415.3, h:440, u:466.16, j:493.88, k:523.25 };
            const onKey = (e) => { if (winCtx.isFocused() && MAP[e.key.toLowerCase()]) window.RetroKernel.playTone(MAP[e.key.toLowerCase()], 0.35, 'triangle', 0.14); };
            window.addEventListener('keydown', onKey);
            winCtx.onClose(() => window.removeEventListener('keydown', onKey));
        },
    });
})();
