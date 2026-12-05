(() => {
    // OS Kernel: Award BIOS + CMOS Setup, Win98 Splash, Logon, BSOD, Screen Saver, Hardware Audio
    let audioCtx = null;
    let currentUser = null;
    let bootTime = Date.now();
    let mode = 'boot'; // 'boot' | 'setup' | 'login' | 'desktop' | 'dos' | 'bsod' | 'screensaver' | 'halted'
    let lastActivityAt = Date.now();
    let ssRafId = 0;

    function playTone(freq, duration = 0.12, type = 'triangle', gainVal = 0.08, delay = 0) {
        const st = window.RetroOS?.getState();
        if (!st?.soundEnabled) return;
        const vol = st.volume ?? 0.75;
        if (vol <= 0.01) return;
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
            const t0 = audioCtx.currentTime + delay;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, t0);
            gain.gain.setValueAtTime(gainVal * vol, t0);
            gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(t0);
            osc.stop(t0 + duration + 0.01);
        } catch {
            // Audio autoplay blocked until user gesture
        }
    }

    function playStartupChime() {
        [[293.66, 0], [369.99, 0.08], [440.0, 0.16], [587.33, 0.27], [739.99, 0.41], [880.0, 0.52]].forEach(([f, d]) => {
            playTone(f, 0.45, 'sine', 0.065, d);
        });
    }

    function playLogoffChime() {
        [[587.33, 0], [440.0, 0.11], [369.99, 0.22], [293.66, 0.34]].forEach(([f, d]) => {
            playTone(f, 0.34, 'sine', 0.06, d);
        });
    }

    function playPostBeep() {
        playTone(920, 0.09, 'square', 0.04, 0);
    }

    function playBeep() {
        playTone(880, 0.07, 'square', 0.035, 0);
    }

    function playErrorChord() {
        playTone(175, 0.22, 'sawtooth', 0.06, 0);
        playTone(138, 0.24, 'square', 0.045, 0.02);
    }

    function playExclaim() {
        playTone(660, 0.1, 'triangle', 0.06, 0);
        playTone(880, 0.14, 'triangle', 0.06, 0.1);
    }

    function playMenuClick() {
        playTone(1200, 0.022, 'triangle', 0.025, 0);
    }

    function playMinMax() {
        playTone(460, 0.045, 'sine', 0.025, 0);
        playTone(620, 0.045, 'sine', 0.02, 0.04);
    }

    function playFloppySeek() {
        [0, 0.055, 0.11, 0.19].forEach((d, idx) => playTone(180 + (idx % 2) * 55, 0.032, 'square', 0.035, d));
    }

    function blinkDisk() {
        const led = document.getElementById('tray-hdd-led');
        if (!led) return;
        led.classList.add('active');
        setTimeout(() => led.classList.remove('active'), 190);
    }

    function setBusy(ms = 320) {
        blinkDisk();
        document.body.classList.add('is-busy');
        setTimeout(() => document.body.classList.remove('is-busy'), ms);
    }

    function applyCRT(enabled) {
        const st = window.RetroOS.getState();
        st.crtMode = Boolean(enabled);
        window.RetroOS.saveState();
        document.body.classList.toggle('crt-enabled', st.crtMode);
    }

    function getEl(id) {
        return document.getElementById(id);
    }

    function hideAllOverlays() {
        ['bios-overlay', 'bios-setup-overlay', 'splash-overlay', 'login-overlay', 'shutdown-overlay', 'dos-mode-overlay', 'bsod-overlay', 'screensaver-overlay'].forEach((id) => {
            getEl(id)?.classList.add('hidden');
        });
    }

    function openBiosSetup(onResumeBoot) {
        mode = 'setup';
        hideAllOverlays();
        const el = getEl('bios-setup-overlay');
        if (!el) return onResumeBoot();

        const st = window.RetroOS.getState();
        function draw() {
            el.innerHTML = `
                <div class="bios-setup-header">ROM PCI/ISA BIOS (RETRO98) — CMOS SETUP UTILITY (AWARD SOFTWARE)</div>
                <div class="bios-setup-body">
                    <div class="bios-setup-box">
                        <div style="color:#ffff55;margin-bottom:8px;font-weight:bold;">STANDARD &amp; HARDWARE STATUS</div>
                        <div class="bios-setup-row"><span>Processor</span><span>Pentium II-MMX 333MHz</span></div>
                        <div class="bios-setup-row"><span>Base / Extended Memory</span><span>640K / 64512K</span></div>
                        <div class="bios-setup-row"><span>Primary Master IDE</span><span>WDC AC21600H (1.6 GB)</span></div>
                        <div class="bios-setup-row"><span>Secondary Master</span><span>ATAPI CD-ROM 32X</span></div>
                        <div class="bios-setup-row"><span>Display Adapter</span><span>3dfx Voodoo3 AGP 16MB</span></div>
                        <div class="bios-setup-row"><span>Audio Device</span><span>Sound Blaster 16 PnP</span></div>
                    </div>
                    <div class="bios-setup-box">
                        <div style="color:#ffff55;margin-bottom:8px;font-weight:bold;">BIOS FEATURES (CLICK TO TOGGLE)</div>
                        <div class="bios-setup-row" id="bs-qpost"><span>Quick Power On Self Test</span><span>[ ${st.bios.quickPost ? 'Enabled' : 'Disabled'} ]</span></div>
                        <div class="bios-setup-row" id="bs-order"><span>Boot Sequence</span><span>[ ${st.bios.bootOrder} ]</span></div>
                        <div class="bios-setup-row" id="bs-sb"><span>Onboard Sound Blaster 16</span><span>[ ${st.soundEnabled ? 'Enabled' : 'Disabled'} ]</span></div>
                        <div class="bios-setup-row" id="bs-crt"><span>Monitor CRT Scanlines</span><span>[ ${st.crtMode ? 'Enabled' : 'Disabled'} ]</span></div>
                        <div style="margin-top:16px;text-align:right;">
                            <button id="bs-save-btn" class="retro-btn" style="font-weight:bold;">F10: Save &amp; Exit Setup</button>
                        </div>
                    </div>
                </div>
                <div class="bios-setup-footer">
                    <span>Click any highlighted option to toggle • Award CMOS Setup Utility v4.51PG</span>
                    <span>F10 / ESC : Save &amp; Boot Windows</span>
                </div>
            `;
            el.querySelector('#bs-qpost').onclick = () => { st.bios.quickPost = !st.bios.quickPost; window.RetroOS.saveState(); draw(); };
            el.querySelector('#bs-order').onclick = () => {
                const orders = ['C, A, CDROM', 'A, C, CDROM', 'CDROM, C, A'];
                st.bios.bootOrder = orders[(orders.indexOf(st.bios.bootOrder) + 1) % orders.length];
                window.RetroOS.saveState(); draw();
            };
            el.querySelector('#bs-sb').onclick = () => { st.soundEnabled = !st.soundEnabled; window.RetroOS.saveState(); draw(); };
            el.querySelector('#bs-crt').onclick = () => { applyCRT(!st.crtMode); draw(); };
            el.querySelector('#bs-save-btn').onclick = finishSetup;
        }
        function onKey(e) {
            if (e.key === 'F10' || e.key === 'Escape') { e.preventDefault(); finishSetup(); }
        }
        function finishSetup() {
            window.removeEventListener('keydown', onKey);
            el.classList.add('hidden');
            onResumeBoot();
        }
        window.addEventListener('keydown', onKey);
        el.classList.remove('hidden');
        draw();
    }

    function startBootSequence(fast = false) {
        mode = 'boot';
        hideAllOverlays();
        const st = window.RetroOS.getState();
        const biosEl = getEl('bios-overlay');
        const biosLog = getEl('bios-log');
        const splashEl = getEl('splash-overlay');

        if (fast) {
            showLogin();
            return;
        }

        biosEl.classList.remove('hidden');
        biosLog.textContent = '';

        const headerLines = [
            'Award Modular BIOS v4.51PG, An Energy Star Ally',
            'Copyright (C) 1984-98, Award Software, Inc.',
            '',
            'PENTIUM II-MMX CPU at 333MHz',
        ];
        const postTail = [
            '',
            'Award Plug and Play BIOS Extension v1.0A',
            `Boot Sequence                   : ${st.bios?.bootOrder || 'C, A, CDROM'}`,
            'Detecting IDE Primary Master   ... WDC AC21600H (1.6 GB)',
            'Detecting IDE Secondary Master ... ATAPI CD-ROM 32X',
            'Sound Blaster 16 PnP Audio     ... IRQ 5, DMA 1',
            '',
            'Starting Windows 98...',
        ];

        let stopped = false;
        const skipBtn = getEl('bios-skip-btn');
        const setupBtn = getEl('bios-setup-btn');

        function cleanupBiosKeys() {
            window.removeEventListener('keydown', onBiosKey);
        }

        function proceedToSplash() {
            stopped = true;
            cleanupBiosKeys();
            playPostBeep();
            biosEl.classList.add('hidden');
            splashEl.classList.remove('hidden');
            setTimeout(() => {
                splashEl.classList.add('hidden');
                showLogin();
            }, 950);
        }

        const onSkip = () => {
            stopped = true;
            cleanupBiosKeys();
            biosEl.classList.add('hidden');
            showLogin();
        };

        const enterSetup = () => {
            stopped = true;
            cleanupBiosKeys();
            openBiosSetup(() => startBootSequence(false));
        };

        const onBiosKey = (e) => {
            if (mode !== 'boot') return;
            if (e.key === 'Delete') { e.preventDefault(); enterSetup(); }
            else if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); onSkip(); }
        };

        skipBtn.onclick = onSkip;
        if (setupBtn) setupBtn.onclick = enterSetup;
        window.addEventListener('keydown', onBiosKey);

        biosLog.textContent = headerLines.join('\n') + '\n';
        let mem = st.bios?.quickPost ? 32768 : 0;
        const memTimer = setInterval(() => {
            if (stopped) { clearInterval(memTimer); return; }
            mem = Math.min(65536, mem + 8192);
            const prefix = headerLines.join('\n') + `\nMemory Test :  ${String(mem).padStart(5, ' ')}K` + (mem >= 65536 ? ' OK' : '');
            biosLog.textContent = prefix + '\n';
            if (mem >= 65536) {
                clearInterval(memTimer);
                let idx = 0;
                const lineTimer = setInterval(() => {
                    if (stopped) { clearInterval(lineTimer); return; }
                    if (idx < postTail.length) {
                        biosLog.textContent += postTail[idx++] + '\n';
                    } else {
                        clearInterval(lineTimer);
                        setTimeout(() => { if (!stopped) proceedToSplash(); }, 280);
                    }
                }, 70);
            }
        }, 45);
    }

    function showLogin() {
        mode = 'login';
        hideAllOverlays();
        const loginEl = getEl('login-overlay');
        const userSelect = getEl('login-username');
        const passInput = getEl('login-password');
        const themeSelect = getEl('login-theme');
        const st = window.RetroOS.getState();

        userSelect.innerHTML = window.RetroOS.USERS.map(
            (u) => `<option value="${u.username}" ${u.username === st.lastUser ? 'selected' : ''}>${u.username} (${u.role})</option>`
        ).join('');
        themeSelect.innerHTML = window.RetroOS.THEMES.map(
            (t) => `<option value="${t.id}" ${t.id === st.theme ? 'selected' : ''}>${t.name}</option>`
        ).join('');
        passInput.value = '';
        loginEl.classList.remove('hidden');
        setTimeout(() => userSelect.focus(), 40);
    }

    function login(username, themeId) {
        const st = window.RetroOS.getState();
        currentUser = username || st.lastUser || 'Developer';
        st.lastUser = currentUser;
        if (themeId && themeId !== st.theme) {
            window.RetroWM?.applyTheme(themeId, true);
        } else {
            window.RetroOS.saveState();
        }

        mode = 'desktop';
        bootTime = Date.now();
        lastActivityAt = Date.now();
        hideAllOverlays();
        setBusy(360);
        playStartupChime();

        window.RetroDesktop?.render();
        window.RetroWM?.refreshShellLabels(currentUser);
        window.RetroWM?.notify('Welcome to NostalgiaOS', `Signed in as ${currentUser}. Double-click icons or open Start.`, 0);

        if (!window.RetroWM?.getOpenWindows().length) {
            window.RetroWM?.openApp('sysinfo');
        }
    }

    function logoff() {
        playLogoffChime();
        window.RetroWM?.closeAllWindows();
        currentUser = null;
        showLogin();
    }

    function shutdown(action = 'shutdown') {
        hideAllOverlays();
        if (action === 'restart') {
            playLogoffChime();
            window.RetroWM?.closeAllWindows();
            startBootSequence(false);
            return;
        }
        if (action === 'dos') {
            enterDosMode();
            return;
        }
        mode = 'halted';
        playLogoffChime();
        window.RetroWM?.closeAllWindows();
        const sdEl = getEl('shutdown-overlay');
        const msgEl = getEl('shutdown-msg');
        const btnEl = getEl('poweron-btn');
        msgEl.textContent = 'Windows is shutting down...';
        btnEl.classList.add('hidden');
        sdEl.classList.remove('hidden');

        setTimeout(() => {
            msgEl.innerHTML = `<span style="color:#ff8c1a;font-size:20px;font-weight:bold;">It's now safe to turn off<br/>your computer.</span>`;
            btnEl.classList.remove('hidden');
        }, 1050);
    }

    function enterDosMode() {
        mode = 'dos';
        hideAllOverlays();
        window.RetroWM?.closeAllWindows();
        const dosEl = getEl('dos-mode-overlay');
        dosEl.innerHTML = '';
        dosEl.classList.remove('hidden');
        window.RetroTerminalMount?.(dosEl, {
            fullScreen: true,
            onExitToGui: () => {
                dosEl.classList.add('hidden');
                dosEl.innerHTML = '';
                mode = 'desktop';
                lastActivityAt = Date.now();
                playStartupChime();
                window.RetroWM?.notify('NostalgiaOS', 'Returned from MS-DOS mode.', 0);
            },
        });
    }

    function triggerBSOD(faultMsg = 'A fatal exception 0E has occurred at 0028:C0011E36 in VXD VMM(01) +\n00010E36. The current application will be terminated.') {
        const prevMode = mode === 'desktop' ? 'desktop' : 'desktop';
        mode = 'bsod';
        playErrorChord();
        const el = getEl('bsod-overlay');
        if (!el) return;
        el.innerHTML = `
            <div class="bsod-pill">Windows</div>
            <div class="bsod-text">${faultMsg}

*  Press any key to terminate the current application.
*  Press CTRL+ALT+DEL again to restart your computer. You will
   lose any unsaved information in all applications.

                    Press any key to continue _</div>
        `;
        el.classList.remove('hidden');
        const recover = (e) => {
            e.preventDefault();
            e.stopPropagation();
            el.classList.add('hidden');
            window.removeEventListener('keydown', recover, true);
            el.removeEventListener('mousedown', recover);
            mode = prevMode;
            window.RetroWM?.notify('Windows Recovered', 'System recovered gracefully from virtual VxD exception.', 1);
        };
        setTimeout(() => {
            window.addEventListener('keydown', recover, true);
            el.addEventListener('mousedown', recover);
        }, 120);
    }

    function stopScreenSaver() {
        cancelAnimationFrame(ssRafId);
        const el = getEl('screensaver-overlay');
        if (!el || el.classList.contains('hidden')) return;
        el.classList.add('hidden');
        el.innerHTML = '';
        if (mode === 'screensaver') mode = 'desktop';
        lastActivityAt = Date.now();
    }

    function startScreenSaver(kind) {
        const type = kind || window.RetroOS.getState().screenSaver || 'mystify';
        if (type === 'none') return;
        const el = getEl('screensaver-overlay');
        if (!el) return;
        mode = 'screensaver';
        el.innerHTML = '<canvas></canvas>';
        el.classList.remove('hidden');
        const canvas = el.querySelector('canvas');
        const ctx = canvas.getContext('2d');
        const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
        resize();

        const armedAt = Date.now();
        const dismiss = () => {
            if (Date.now() - armedAt < 300) return;
            window.removeEventListener('resize', resize);
            el.removeEventListener('mousedown', dismiss);
            el.removeEventListener('mousemove', dismiss);
            window.removeEventListener('keydown', dismiss);
            stopScreenSaver();
        };
        el.addEventListener('mousedown', dismiss);
        el.addEventListener('mousemove', dismiss);
        window.addEventListener('keydown', dismiss);
        window.addEventListener('resize', resize);

        if (type === 'starfield') {
            const stars = Array.from({ length: 220 }, () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random() }));
            const loop = () => {
                if (mode !== 'screensaver') return;
                ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                const cx = canvas.width / 2, cy = canvas.height / 2;
                stars.forEach((s) => {
                    s.z -= 0.014;
                    if (s.z <= 0.02) { s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; s.z = 1; }
                    const px = cx + (s.x / s.z) * cx * 0.6;
                    const py = cy + (s.y / s.z) * cy * 0.6;
                    const sz = Math.max(1, (1 - s.z) * 3.5);
                    ctx.fillStyle = `rgb(${Math.round((1 - s.z) * 255)},${Math.round((1 - s.z) * 255)},255)`;
                    ctx.fillRect(px, py, sz, sz);
                });
                ssRafId = requestAnimationFrame(loop);
            };
            ssRafId = requestAnimationFrame(loop);
        } else if (type === 'marquee') {
            let x = canvas.width, y = canvas.height / 2, dy = 2;
            const msg = `NostalgiaOS 98 — ${window.RetroKernel.getUser()}@PENTIUM-II`;
            const loop = () => {
                if (mode !== 'screensaver') return;
                ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.fillStyle = '#55ff55';
                ctx.font = 'bold 42px Tahoma, sans-serif';
                x -= 3;
                y += dy;
                if (y < 60 || y > canvas.height - 40) dy = -dy;
                if (x < -760) x = canvas.width;
                ctx.fillText(msg, x, y);
                ssRafId = requestAnimationFrame(loop);
            };
            ssRafId = requestAnimationFrame(loop);
        } else {
            // Classic Windows Mystify Your Mind bouncing polygons
            const makePoly = (hue) => ({
                hue,
                pts: Array.from({ length: 4 }, () => ({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() < 0.5 ? -1 : 1) * (2.5 + Math.random() * 2.5),
                    vy: (Math.random() < 0.5 ? -1 : 1) * (2.5 + Math.random() * 2.5),
                })),
            });
            const polys = [makePoly(195), makePoly(320)];
            const loop = () => {
                if (mode !== 'screensaver') return;
                ctx.fillStyle = 'rgba(0,0,0,0.12)';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                polys.forEach((p) => {
                    p.hue = (p.hue + 0.6) % 360;
                    p.pts.forEach((pt) => {
                        pt.x += pt.vx; pt.y += pt.vy;
                        if (pt.x < 0 || pt.x > canvas.width) pt.vx = -pt.vx;
                        if (pt.y < 0 || pt.y > canvas.height) pt.vy = -pt.vy;
                    });
                    ctx.strokeStyle = `hsl(${p.hue}, 95%, 60%)`;
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.moveTo(p.pts[0].x, p.pts[0].y);
                    p.pts.slice(1).forEach((pt) => ctx.lineTo(pt.x, pt.y));
                    ctx.closePath();
                    ctx.stroke();
                });
                ssRafId = requestAnimationFrame(loop);
            };
            ssRafId = requestAnimationFrame(loop);
        }
    }

    ['mousemove', 'mousedown', 'keydown'].forEach((evt) => {
        window.addEventListener(evt, () => { lastActivityAt = Date.now(); }, true);
    });
    setInterval(() => {
        if (mode !== 'desktop') return;
        const mins = window.RetroOS?.getState()?.screenSaverMinutes || 0;
        const kind = window.RetroOS?.getState()?.screenSaver || 'none';
        if (mins > 0 && kind !== 'none' && Date.now() - lastActivityAt > mins * 60 * 1000) {
            startScreenSaver(kind);
        }
    }, 5000);

    window.RetroKernel = {
        getMode: () => mode,
        getUser: () => currentUser || window.RetroOS.getState().lastUser || 'Developer',
        getUptimeSec: () => Math.floor((Date.now() - bootTime) / 1000),
        playTone,
        playBeep,
        playPostBeep,
        playErrorChord,
        playExclaim,
        playMenuClick,
        playMinMax,
        playFloppySeek,
        playStartupChime,
        playLogoffChime,
        blinkDisk,
        setBusy,
        applyCRT,
        startBootSequence,
        openBiosSetup,
        showLogin,
        login,
        logoff,
        shutdown,
        enterDosMode,
        triggerBSOD,
        startScreenSaver,
        stopScreenSaver,
    };
})();
