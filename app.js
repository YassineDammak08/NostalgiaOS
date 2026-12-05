(() => {
    const windowsLayer = document.getElementById('windows-layer');
    const taskbarApps = document.getElementById('taskbar-apps');
    const startBtn = document.getElementById('start-btn');
    const startMenu = document.getElementById('start-menu');
    const clockEl = document.getElementById('tray-clock');

    let zCounter = 10;
    const openWindows = new Map();
    let activeDrag = null;

    window.addEventListener('mousemove', (e) => {
        if (!activeDrag) return;
        const { win, offsetX, offsetY } = activeDrag;
        win.style.left =
            Math.max(0, Math.min(window.innerWidth - 100, e.clientX - offsetX)) +
            'px';
        win.style.top =
            Math.max(0, Math.min(window.innerHeight - 70, e.clientY - offsetY)) +
            'px';
    });
    window.addEventListener('mouseup', () => {
        activeDrag = null;
    });

    // Forward mouse and keyboard events to the 3D portfolio parent window
    if (window.parent && window.parent !== window) {
        window.addEventListener('mousemove', (e) => {
            window.parent.postMessage(
                { type: 'mousemove', clientX: e.clientX, clientY: e.clientY },
                '*'
            );
        });
        window.addEventListener('mousedown', () => {
            window.parent.postMessage({ type: 'mousedown' }, '*');
        });
        window.addEventListener('mouseup', () => {
            window.parent.postMessage({ type: 'mouseup' }, '*');
        });
        window.addEventListener('keydown', (e) => {
            window.parent.postMessage({ type: 'keydown', key: e.key }, '*');
        });
        window.addEventListener('keyup', (e) => {
            window.parent.postMessage({ type: 'keyup', key: e.key }, '*');
        });
    }

    function updateClock() {
        const now = new Date();
        clockEl.textContent = now.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });
    }
    updateClock();
    setInterval(updateClock, 1000);

    const APPS = {
        about: {
            title: 'About Me — Yassine Dammak',
            icon: '💻',
            width: 640,
            height: 460,
            x: 150,
            y: 55,
            render: (body) => {
                body.innerHTML = `
                    <h1>Yassine Dammak</h1>
                    <p><strong>Final-year Computer Science Engineering Student</strong> (ENSI) specializing in <strong>Software Development</strong> and <strong>Cybersecurity</strong>.</p>
                    <p>Welcome to <strong>YassineOS 98</strong>. Move your mouse outside the monitor to return to the 3D desk, or explore the apps below.</p>
                    <h3>Core Skills</h3>
                    <div class="badge-list">
                        <span class="badge">C</span>
                        <span class="badge">C++</span>
                        <span class="badge">Python</span>
                        <span class="badge">Java</span>
                        <span class="badge">JavaScript</span>
                        <span class="badge">TypeScript</span>
                        <span class="badge">SQL</span>
                        <span class="badge">React</span>
                        <span class="badge">Express</span>
                        <span class="badge">PostgreSQL</span>
                        <span class="badge">Three.js / WebGL</span>
                        <span class="badge">Docker</span>
                        <span class="badge">Cybersecurity</span>
                    </div>
                    <h3>Quick Actions</h3>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button class="btn-bevel" style="padding:6px 12px;" data-launch="projects">View Projects</button>
                        <button class="btn-bevel" style="padding:6px 12px;" data-launch="terminal">Open Terminal</button>
                        <button class="btn-bevel" style="padding:6px 12px;" data-launch="contact">Send Message</button>
                    </div>
                `;
                body.querySelectorAll('[data-launch]').forEach((btn) => {
                    btn.addEventListener('click', () => openApp(btn.dataset.launch));
                });
            },
        },
        projects: {
            title: 'Projects — C:\\Yassine\\Projects',
            icon: '📁',
            width: 680,
            height: 500,
            x: 210,
            y: 80,
            render: (body) => {
                body.innerHTML = `
                    <h2>Selected Engineering Projects</h2>
                    <div class="project-card">
                        <h3>CineVerse</h3>
                        <p>Full-stack movie discovery and genre-based recommendation platform with JWT auth and an admin dashboard.</p>
                        <div class="badge-list">
                            <span class="badge">React</span>
                            <span class="badge">Express</span>
                            <span class="badge">PostgreSQL</span>
                            <span class="badge">Docker</span>
                            <span class="badge">TMDB API</span>
                        </div>
                        <a href="https://github.com/YassineDammak08/CineVerse" target="_blank" rel="noreferrer">Open on GitHub →</a>
                    </div>
                    <div class="project-card">
                        <h3>Room Reservation System (C11)</h3>
                        <p>Modular C11 room &amp; booking management system featuring automatic invoicing, usage statistics, CSV export, and file-based persistence.</p>
                        <div class="badge-list">
                            <span class="badge">C11</span>
                            <span class="badge">File Persistence</span>
                            <span class="badge">CLI</span>
                        </div>
                        <a href="https://github.com/YassineDammak08/projet_C" target="_blank" rel="noreferrer">Open on GitHub →</a>
                    </div>
                    <div class="project-card">
                        <h3>3D Interactive Portfolio</h3>
                        <p>3D workstation scene with baked GLTF models, WebGL shaders, positional WebAudio, and embedded CSS3D virtual OS.</p>
                        <div class="badge-list">
                            <span class="badge">Three.js</span>
                            <span class="badge">TypeScript</span>
                            <span class="badge">React</span>
                            <span class="badge">WebGL</span>
                        </div>
                    </div>
                    <div class="project-card">
                        <h3>Python Algorithms Collection</h3>
                        <p>Data structures and algorithmic implementations in Python.</p>
                        <div class="badge-list">
                            <span class="badge">Python</span>
                            <span class="badge">Algorithms</span>
                        </div>
                        <a href="https://github.com/YassineDammak08/Python" target="_blank" rel="noreferrer">Open on GitHub →</a>
                    </div>
                `;
            },
        },
        resume: {
            title: 'Resume.txt — Notepad',
            icon: '📄',
            width: 620,
            height: 470,
            x: 260,
            y: 95,
            render: (body) => {
                body.innerHTML = `<pre style="margin:0;white-space:pre-wrap;font-family:inherit;">============================================================
YASSINE DAMMAK — SOFTWARE ENGINEER &amp; CYBERSECURITY
============================================================

EDUCATION
  ENSI — National School of Computer Science
  Final-year Computer Science Engineering Student

TECHNICAL SKILLS
  Languages : C, C++, Python, Java, JavaScript, TypeScript, SQL
  Web &amp; 3D  : React, Node.js, Express, Three.js, WebGL, HTML/CSS
  Data/Ops  : PostgreSQL, Docker, Git, Linux, Networking

CONTACT
  Email     : yassdammak@gmail.com
              yassine.dammak@ensi-uma.tn
  GitHub    : https://github.com/YassineDammak08
  Portfolio : https://yassinedammak.github.io/
============================================================</pre>`;
            },
        },
        terminal: {
            title: 'Terminal — ysh.exe',
            icon: '⌨️',
            dark: true,
            width: 640,
            height: 430,
            x: 180,
            y: 120,
            render: (body) => {
                body.innerHTML = `
                    <div class="terminal-output">YassineOS 98 [Version 1.0.2026]
(c) 2026 Dammak Yassine Inc. All rights reserved.

Type "help" for available commands.
</div>
                    <div class="terminal-input-row">
                        <span class="terminal-prompt">yassine@os:~$</span>
                        <input class="terminal-input" type="text" autocomplete="off" spellcheck="false" />
                    </div>
                `;
                const out = body.querySelector('.terminal-output');
                const input = body.querySelector('.terminal-input');
                const print = (text) => {
                    out.textContent += text + '\n';
                    body.scrollTop = body.scrollHeight;
                };
                const commands = {
                    help: () =>
                        'Commands: help, whoami, skills, projects, contact, ls, clear, date, uname, open <about|projects|resume|contact|mines>',
                    whoami: () =>
                        'Yassine Dammak — Final-year CS Engineering student (Software Dev & Cybersecurity)',
                    skills: () =>
                        'C, C++, Python, Java, JavaScript, TypeScript, SQL, React, Express, PostgreSQL, Docker, Three.js',
                    projects: () =>
                        '1. CineVerse (React/Express/PostgreSQL/Docker)\n2. Room Reservation System (C11)\n3. 3D Portfolio (Three.js/WebGL)\n4. Python Algorithms',
                    contact: () =>
                        'Email: yassdammak@gmail.com | yassine.dammak@ensi-uma.tn\nGitHub: https://github.com/YassineDammak08',
                    ls: () => 'about.exe  projects.dir  resume.txt  contact.exe  mines.exe',
                    date: () => new Date().toString(),
                    uname: () => 'YassineOS 98 x86_64 RetroKernel 1.0',
                };
                input.addEventListener('keydown', (e) => {
                    if (e.key !== 'Enter') return;
                    const raw = input.value.trim();
                    input.value = '';
                    print(`yassine@os:~$ ${raw}`);
                    if (!raw) return;
                    const [cmd, arg] = raw.split(/\s+/);
                    if (cmd === 'clear') {
                        out.textContent = '';
                    } else if (cmd === 'open' && arg && APPS[arg]) {
                        openApp(arg);
                        print(`Launching ${arg}...`);
                    } else if (commands[cmd]) {
                        print(commands[cmd]());
                    } else {
                        print(`ysh: command not found: ${cmd}. Try "help".`);
                    }
                });
                body.addEventListener('click', () => input.focus());
                setTimeout(() => input.focus(), 50);
            },
        },
        contact: {
            title: 'Contact — Mail Composer',
            icon: '✉️',
            width: 540,
            height: 450,
            x: 290,
            y: 75,
            render: (body) => {
                body.innerHTML = `
                    <h2>Send Yassine a Message</h2>
                    <form id="contact-form">
                        <div class="form-group">
                            <label>Name *</label>
                            <input name="name" required placeholder="Your name" />
                        </div>
                        <div class="form-group">
                            <label>Company</label>
                            <input name="company" placeholder="Optional" />
                        </div>
                        <div class="form-group">
                            <label>Email *</label>
                            <input name="email" type="email" required placeholder="you@example.com" />
                        </div>
                        <div class="form-group">
                            <label>Message *</label>
                            <textarea name="message" rows="4" required placeholder="Write your message..."></textarea>
                        </div>
                        <div style="display:flex;align-items:center;gap:10px;">
                            <button type="submit" class="btn-bevel" style="padding:6px 16px;font-weight:bold;">Send Email</button>
                            <a href="mailto:yassdammak@gmail.com" style="color:#0000cc;">yassdammak@gmail.com</a>
                        </div>
                        <div class="form-status" id="contact-status"></div>
                    </form>
                `;
                const form = body.querySelector('#contact-form');
                const status = body.querySelector('#contact-status');
                form.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    status.style.color = '#000';
                    status.textContent = 'Sending...';
                    const data = Object.fromEntries(new FormData(form).entries());
                    try {
                        const res = await fetch('/api/send-email', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data),
                        });
                        const json = await res.json().catch(() => ({}));
                        if (res.ok && json.success) {
                            status.style.color = 'green';
                            status.textContent = 'Message sent successfully!';
                            form.reset();
                        } else {
                            status.style.color = '#b00020';
                            status.textContent =
                                json.message ||
                                'Mail relay not configured locally (FOLIO_EMAIL/FOLIO_PASSWORD). Use yassdammak@gmail.com directly.';
                        }
                    } catch {
                        status.style.color = '#b00020';
                        status.textContent = 'Failed to reach mail endpoint.';
                    }
                });
            },
        },
        mines: {
            title: 'Minesweeper — mines.exe',
            icon: '💣',
            width: 340,
            height: 410,
            x: 340,
            y: 100,
            render: (body) => {
                const SIZE = 9;
                const MINES = 10;
                let board = [];
                let over = false;

                function init() {
                    over = false;
                    board = Array.from({ length: SIZE * SIZE }, () => ({
                        mine: false,
                        revealed: false,
                        flagged: false,
                        count: 0,
                    }));
                    let placed = 0;
                    while (placed < MINES) {
                        const idx = Math.floor(Math.random() * board.length);
                        if (!board[idx].mine) {
                            board[idx].mine = true;
                            placed++;
                        }
                    }
                    for (let r = 0; r < SIZE; r++) {
                        for (let c = 0; c < SIZE; c++) {
                            if (board[r * SIZE + c].mine) continue;
                            let n = 0;
                            for (let dr = -1; dr <= 1; dr++) {
                                for (let dc = -1; dc <= 1; dc++) {
                                    const nr = r + dr;
                                    const nc = c + dc;
                                    if (
                                        nr >= 0 &&
                                        nr < SIZE &&
                                        nc >= 0 &&
                                        nc < SIZE &&
                                        board[nr * SIZE + nc].mine
                                    ) {
                                        n++;
                                    }
                                }
                            }
                            board[r * SIZE + c].count = n;
                        }
                    }
                    draw();
                }

                function reveal(r, c) {
                    const cell = board[r * SIZE + c];
                    if (over || cell.revealed || cell.flagged) return;
                    cell.revealed = true;
                    if (cell.mine) {
                        over = true;
                        board.forEach((b) => {
                            if (b.mine) b.revealed = true;
                        });
                        return;
                    }
                    if (cell.count === 0) {
                        for (let dr = -1; dr <= 1; dr++) {
                            for (let dc = -1; dc <= 1; dc++) {
                                const nr = r + dr;
                                const nc = c + dc;
                                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
                                    reveal(nr, nc);
                                }
                            }
                        }
                    }
                    if (board.every((b) => b.mine || b.revealed)) {
                        over = true;
                    }
                }

                function draw() {
                    const flags = board.filter((b) => b.flagged).length;
                    const won = over && board.every((b) => b.mine || b.revealed);
                    const lost = over && !won;
                    body.innerHTML = `
                        <div class="mines-toolbar inset-bevel">
                            <span class="mines-counter">${String(MINES - flags).padStart(2, '0')}</span>
                            <button class="btn-bevel" id="mines-reset" style="padding:3px 10px;font-weight:bold;">
                                ${won ? '😎 Won!' : lost ? '😵 Retry' : '🙂 Reset'}
                            </button>
                            <span class="mines-counter">${MINES}</span>
                        </div>
                        <div class="mines-grid"></div>
                    `;
                    body.querySelector('#mines-reset').addEventListener('click', init);
                    const grid = body.querySelector('.mines-grid');
                    const colors = ['', '#0000ff', '#008000', '#ff0000', '#000080', '#800000', '#008080', '#000', '#808080'];
                    board.forEach((cell, idx) => {
                        const btn = document.createElement('button');
                        btn.className = 'mine-cell ' + (cell.revealed ? 'revealed' : 'btn-bevel');
                        if (cell.revealed) {
                            if (cell.mine) {
                                btn.textContent = '💣';
                                btn.style.background = '#ff9999';
                            } else if (cell.count > 0) {
                                btn.textContent = cell.count;
                                btn.style.color = colors[cell.count];
                            }
                        } else if (cell.flagged) {
                            btn.textContent = '🚩';
                        }
                        btn.addEventListener('click', () => {
                            reveal(Math.floor(idx / SIZE), idx % SIZE);
                            draw();
                        });
                        btn.addEventListener('contextmenu', (e) => {
                            e.preventDefault();
                            if (!over && !cell.revealed) {
                                cell.flagged = !cell.flagged;
                                draw();
                            }
                        });
                        grid.appendChild(btn);
                    });
                }

                init();
            },
        },
    };

    function focusWindow(appId) {
        openWindows.forEach(({ el, tab }, id) => {
            const isTarget = id === appId;
            el.classList.toggle('focused', isTarget);
            tab.classList.toggle('focused', isTarget);
            if (isTarget) {
                el.classList.remove('minimized');
                el.style.zIndex = ++zCounter;
            }
        });
    }

    function closeWindow(appId) {
        const entry = openWindows.get(appId);
        if (!entry) return;
        entry.el.remove();
        entry.tab.remove();
        openWindows.delete(appId);
    }

    function openApp(appId) {
        startMenu.classList.add('hidden');
        startBtn.classList.remove('active');

        if (openWindows.has(appId)) {
            focusWindow(appId);
            return;
        }
        const cfg = APPS[appId];
        if (!cfg) return;

        const win = document.createElement('div');
        win.className = 'os-window window-bevel';
        const maxW = Math.max(320, window.innerWidth - 40);
        const maxH = Math.max(240, window.innerHeight - 70);
        win.style.width = Math.min(cfg.width, maxW) + 'px';
        win.style.height = Math.min(cfg.height, maxH) + 'px';
        win.style.left = Math.min(cfg.x, Math.max(16, window.innerWidth - Math.min(cfg.width, maxW) - 16)) + 'px';
        win.style.top = Math.min(cfg.y, Math.max(16, window.innerHeight - Math.min(cfg.height, maxH) - 54)) + 'px';

        win.innerHTML = `
            <div class="titlebar">
                <div class="titlebar-left"><span>${cfg.icon}</span><span>${cfg.title}</span></div>
                <div class="titlebar-controls">
                    <button class="btn-bevel" data-act="min" title="Minimize">_</button>
                    <button class="btn-bevel" data-act="max" title="Maximize">□</button>
                    <button class="btn-bevel" data-act="close" title="Close">×</button>
                </div>
            </div>
            <div class="window-body ${cfg.dark ? 'dark' : ''}"></div>
        `;

        const body = win.querySelector('.window-body');
        cfg.render(body);

        const tab = document.createElement('button');
        tab.className = 'btn-bevel taskbar-tab';
        tab.textContent = `${cfg.icon} ${cfg.title.split('—')[0].trim()}`;
        tab.addEventListener('click', () => {
            if (
                win.classList.contains('minimized') ||
                !win.classList.contains('focused')
            ) {
                focusWindow(appId);
            } else {
                win.classList.add('minimized');
                win.classList.remove('focused');
                tab.classList.remove('focused');
            }
        });

        // Dragging via titlebar
        const titlebar = win.querySelector('.titlebar');
        let maximized = false;
        let prevRect = null;

        titlebar.addEventListener('mousedown', (e) => {
            if (e.target.closest('button') || maximized) return;
            activeDrag = {
                win,
                offsetX: e.clientX - win.offsetLeft,
                offsetY: e.clientY - win.offsetTop,
            };
            focusWindow(appId);
        });

        win.addEventListener('mousedown', () => focusWindow(appId));

        win.querySelector('[data-act="min"]').addEventListener('click', (e) => {
            e.stopPropagation();
            win.classList.add('minimized');
            win.classList.remove('focused');
            tab.classList.remove('focused');
        });
        win.querySelector('[data-act="max"]').addEventListener('click', (e) => {
            e.stopPropagation();
            if (!maximized) {
                prevRect = {
                    left: win.style.left,
                    top: win.style.top,
                    width: win.style.width,
                    height: win.style.height,
                };
                win.style.left = '0px';
                win.style.top = '0px';
                win.style.width = '100%';
                win.style.height = '100%';
                maximized = true;
            } else if (prevRect) {
                Object.assign(win.style, prevRect);
                maximized = false;
            }
        });
        win.querySelector('[data-act="close"]').addEventListener('click', (e) => {
            e.stopPropagation();
            closeWindow(appId);
        });

        windowsLayer.appendChild(win);
        taskbarApps.appendChild(tab);
        openWindows.set(appId, { el: win, tab });
        focusWindow(appId);
    }

    // Desktop icon interactions (single click opens so it's easy inside the 3D monitor)
    document.querySelectorAll('.desktop-icon').forEach((icon) => {
        icon.addEventListener('click', () => openApp(icon.dataset.app));
    });

    startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = startMenu.classList.contains('hidden');
        startMenu.classList.toggle('hidden', !willOpen);
        startBtn.classList.toggle('active', willOpen);
    });

    document.querySelectorAll('.start-item[data-app]').forEach((item) => {
        item.addEventListener('click', () => openApp(item.dataset.app));
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#start-menu') && !e.target.closest('#start-btn')) {
            startMenu.classList.add('hidden');
            startBtn.classList.remove('active');
        }
    });

    // Open About Me on boot so the CRT monitor displays content immediately
    openApp('about');
})();
