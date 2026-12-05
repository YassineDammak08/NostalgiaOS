(() => {
    const DOS_COLORS = {
        '0': '#000000', '1': '#0000aa', '2': '#00aa00', '3': '#00aaaa',
        '4': '#aa0000', '5': '#aa00aa', '6': '#aa5500', '7': '#c0c0c0',
        '8': '#555555', '9': '#5555ff', 'A': '#55ff55', 'B': '#55ffff',
        'C': '#ff5555', 'D': '#ff55ff', 'E': '#ffff55', 'F': '#ffffff',
    };

    const ALL_CMDS = [
        'HELP','DIR','LS','CD','CHDIR','PWD','MD','MKDIR','RD','RMDIR','TYPE','CAT','COPY','MOVE','REN','RENAME',
        'DEL','RM','TREE','FIND','GREP','TOUCH','EDIT','ATTRIB','VER','SYSINFO','MEM','TASKLIST','PS','TASKKILL',
        'KILL','DATE','TIME','UPTIME','WHOAMI','HOSTNAME','SET','ENV','PATH','COLOR','CLS','CLEAR','ECHO','ASCII',
        'HEX','CC','FASM','NODE','CALC','PING','IPCONFIG','TRACERT','NETSTAT','NSLOOKUP','HISTORY','START','WIN',
        'EXIT','LOGOFF','REBOOT','SHUTDOWN','BSOD','FAULT',
    ];

    function mountTerminal(container, opts = {}) {
        const st = window.RetroOS.getState();
        let cwd = 'C:';
        const history = [];
        let histIdx = -1;

        container.innerHTML = `
            <div class="dos-terminal" id="dos-box">
                <div class="dos-output" id="dos-out">Microsoft(R) Windows 98 / MS-DOS 7.10 [NostalgiaOS Kernel]
(C)Copyright 1981-1998 NostalgiaOS Systems.
${opts.fullScreen ? '\nRunning in MS-DOS Real Mode. Type WIN to return to Windows Desktop.\n' : '\nType HELP for full command list (45+ DOS, FS, Dev & Network commands).\n'}
</div>
                <div class="dos-input-row">
                    <span class="dos-prompt" id="dos-prompt">C:\\&gt;</span>
                    <input class="dos-input" id="dos-in" type="text" autocomplete="off" spellcheck="false" />
                </div>
            </div>
        `;

        const box = container.querySelector('#dos-box');
        const out = container.querySelector('#dos-out');
        const promptEl = container.querySelector('#dos-prompt');
        const input = container.querySelector('#dos-in');

        function updatePrompt() {
            promptEl.textContent = `${window.KosVFS.toDosPath(cwd)}>`;
        }

        function print(text = '') {
            out.textContent += text + '\n';
            box.scrollTop = box.scrollHeight;
        }

        function expandVars(str) {
            return str.replace(/%([A-Za-z0-9_]+)%/g, (_, k) => {
                const uk = k.toUpperCase();
                if (uk === 'USERNAME' || uk === 'USER') return window.RetroKernel.getUser();
                if (uk === 'CD') return window.KosVFS.toDosPath(cwd);
                if (uk === 'DATE') return new Date().toLocaleDateString();
                if (uk === 'TIME') return new Date().toLocaleTimeString();
                return st.env[uk] ?? '';
            });
        }

        async function runBatch(filePath) {
            const txt = await window.KosVFS.read(filePath);
            if (txt === null) {
                print(`Batch file not found: ${filePath}`);
                return;
            }
            for (const rawLine of txt.split(/\r?\n/)) {
                const line = rawLine.trim();
                if (!line || line.startsWith('REM ') || line.startsWith('@ECHO OFF')) continue;
                await executeLine(line.replace(/^@/, ''));
            }
        }

        async function executeLine(rawLine) {
            let line = expandVars(rawLine).trim();
            if (!line) return;

            // Output redirection: cmd > file or cmd >> file
            let redirectFile = null;
            let appendMode = false;
            const redirMatch = line.match(/^(.*?)\s*(>>|>)\s*([^\s]+)$/);
            if (redirMatch) {
                line = redirMatch[1].trim();
                appendMode = redirMatch[2] === '>>';
                redirectFile = window.KosVFS.resolve(cwd, redirMatch[3]);
            }

            let captured = '';
            const writeOut = (msg = '') => {
                if (redirectFile) captured += msg + '\n';
                else print(msg);
            };

            const tokens = line.match(/(?:[^\s"]+|"[^"]*")+/g) || [];
            const rawCmd = (tokens[0] || '').toUpperCase();
            const args = tokens.slice(1).map((a) => a.replace(/^"|"$/g, ''));

            switch (rawCmd) {
                case 'HELP':
                    writeOut([
                        '=== NostalgiaOS MS-DOS / Developer Shell Commands ===',
                        'FILESYSTEM : DIR [/W], CD, PWD, MD/MKDIR, RD/RMDIR, TYPE/CAT, COPY, MOVE,',
                        '             REN, DEL/RM, TREE, FIND <txt> <file>, TOUCH, EDIT <file>, ATTRIB',
                        'SYSTEM     : VER, SYSINFO, MEM, TASKLIST/PS, TASKKILL <id>, DATE, TIME,',
                        '             UPTIME, WHOAMI, HOSTNAME, ENV/SET, COLOR <attr>, CLS, HISTORY',
                        'DEVELOPER  : CC <file.c>, FASM <file.asm>, NODE <file.js|expr>, HEX <file>,',
                        '             CALC <expr>, ASCII',
                        'NETWORK    : PING <host>, IPCONFIG, TRACERT <host>, NETSTAT, NSLOOKUP <host>',
                        'OS CONTROL : START <app>, WIN, LOGOFF, REBOOT, SHUTDOWN, BSOD, EXIT',
                        'REDIRECTION: Any command supports > file and >> file, plus running *.BAT!',
                    ].join('\n'));
                    break;

                case 'CLS':
                case 'CLEAR':
                    out.textContent = '';
                    break;

                case 'ECHO':
                    writeOut(args.join(' '));
                    break;

                case 'PWD':
                    writeOut(window.KosVFS.toDosPath(cwd));
                    break;

                case 'CD':
                case 'CHDIR': {
                    if (!args[0]) { writeOut(window.KosVFS.toDosPath(cwd)); break; }
                    const target = window.KosVFS.resolve(cwd, args[0]);
                    if (window.KosVFS.isDir(target)) { cwd = target; updatePrompt(); }
                    else writeOut(`Invalid directory: ${args[0]}`);
                    break;
                }

                case 'DIR':
                case 'LS': {
                    const wide = args.some((a) => a.toUpperCase() === '/W');
                    const pathArg = args.find((a) => !a.startsWith('/'));
                    const target = pathArg ? window.KosVFS.resolve(cwd, pathArg) : cwd;
                    if (!window.KosVFS.isDir(target)) { writeOut(`File Not Found - ${args[0]}`); break; }
                    const items = window.KosVFS.list(target);
                    writeOut(` Volume in drive ${target.slice(0, 2)} is RETRO_98\n Directory of ${window.KosVFS.toDosPath(target)}\n`);
                    if (wide) {
                        writeOut(items.map((it) => (it.isDir ? `[${it.name}]` : it.name).padEnd(18)).join(''));
                    } else {
                        items.forEach((it) => {
                            const sz = it.isDir ? '<DIR>         ' : String(it.size).padStart(10) + ' B  ';
                            writeOut(`${it.mtime}    ${sz} ${it.name}`);
                        });
                    }
                    writeOut(`        ${items.length} item(s)`);
                    break;
                }

                case 'TREE': {
                    const root = args[0] ? window.KosVFS.resolve(cwd, args[0]) : cwd;
                    const lines = [window.KosVFS.toDosPath(root)];
                    function walk(dir, prefix) {
                        const sub = window.KosVFS.list(dir).filter((x) => x.isDir);
                        sub.forEach((d, idx) => {
                            const last = idx === sub.length - 1;
                            lines.push(`${prefix}${last ? '└───' : '├───'}${d.name}`);
                            walk(d.path, prefix + (last ? '    ' : '│   '));
                        });
                    }
                    walk(root, '');
                    writeOut(lines.join('\n'));
                    break;
                }

                case 'MD':
                case 'MKDIR':
                    if (!args[0]) writeOut('Required parameter missing');
                    else { window.KosVFS.mkdir(window.KosVFS.resolve(cwd, args[0])); writeOut(`Created ${args[0]}`); }
                    break;

                case 'RD':
                case 'RMDIR':
                case 'DEL':
                case 'RM':
                    if (!args[0]) writeOut('Required parameter missing');
                    else { window.KosVFS.remove(window.KosVFS.resolve(cwd, args[0])); writeOut(`Deleted ${args[0]}`); }
                    break;

                case 'TOUCH':
                    if (!args[0]) writeOut('Usage: TOUCH <file>');
                    else {
                        const p = window.KosVFS.resolve(cwd, args[0]);
                        window.KosVFS.write(p, '');
                        writeOut(`Created ${window.KosVFS.toDosPath(p)}`);
                    }
                    break;

                case 'TYPE':
                case 'CAT': {
                    if (!args[0]) { writeOut('Required parameter missing'); break; }
                    const p = window.KosVFS.resolve(cwd, args[0]);
                    const c = await window.KosVFS.read(p);
                    writeOut(c === null ? `File not found - ${args[0]}` : c);
                    break;
                }

                case 'COPY': {
                    if (args.length < 2) { writeOut('Usage: COPY <src> <dst>'); break; }
                    const s = window.KosVFS.resolve(cwd, args[0]);
                    const d = window.KosVFS.resolve(cwd, args[1]);
                    const c = await window.KosVFS.read(s);
                    if (c === null) writeOut(`File not found - ${args[0]}`);
                    else { window.KosVFS.write(d, c); writeOut('        1 file(s) copied.'); }
                    break;
                }

                case 'MOVE':
                case 'REN':
                case 'RENAME': {
                    if (args.length < 2) { writeOut(`Usage: ${rawCmd} <src> <dst>`); break; }
                    const s = window.KosVFS.resolve(cwd, args[0]);
                    const d = window.KosVFS.resolve(cwd, args[1]);
                    const c = await window.KosVFS.read(s);
                    if (c === null) writeOut(`File not found - ${args[0]}`);
                    else { window.KosVFS.write(d, c); window.KosVFS.remove(s, true); writeOut('        1 file(s) moved.'); }
                    break;
                }

                case 'FIND':
                case 'GREP': {
                    if (args.length < 2) { writeOut('Usage: FIND <pattern> <file>'); break; }
                    const pat = args[0].toLowerCase();
                    const p = window.KosVFS.resolve(cwd, args[1]);
                    const c = await window.KosVFS.read(p);
                    if (c === null) writeOut(`File not found - ${args[1]}`);
                    else {
                        const hits = c.split(/\r?\n/).map((l, i) => `${i + 1}: ${l}`).filter((l) => l.toLowerCase().includes(pat));
                        writeOut(hits.length ? hits.join('\n') : '(no matches)');
                    }
                    break;
                }

                case 'EDIT': {
                    const p = args[0] ? window.KosVFS.resolve(cwd, args[0]) : 'C:/DEV/NOTES.TXT';
                    if (opts.fullScreen) writeOut('Exit MS-DOS mode (type WIN) to launch GUI editor.');
                    else window.RetroWM.openApp('notepad', { file: p });
                    break;
                }

                case 'ATTRIB':
                    writeOut(`A    ${window.KosVFS.toDosPath(args[0] ? window.KosVFS.resolve(cwd, args[0]) : cwd)}`);
                    break;

                case 'VER':
                    writeOut('Windows 98 [Version 4.10.1998] — NostalgiaOS Developer Kernel');
                    break;

                case 'SYSINFO': {
                    let srv = 'Static Web Host';
                    const info = await window.RetroOS.fetchSystemInfo();
                    if (info && !info.staticHost) srv = `Host Node ${info.node} (${info.platform}, up ${info.uptimeSec}s)`;
                    else if (info?.host) srv = `${info.os} (${info.host})`;
                    writeOut([
                        `OS Name     : ${st.env.OS}`,
                        `Computer    : ${st.env.COMPUTERNAME}`,
                        `User        : ${window.RetroKernel.getUser()}`,
                        `CPU         : Intel Pentium II MMX @ 333MHz`,
                        `Memory      : 65,536 KB RAM`,
                        `Active Theme: ${st.theme} (Icons: ${st.iconPack})`,
                        `Uptime      : ${window.RetroKernel.getUptimeSec()}s`,
                        `Backend     : ${srv}`,
                    ].join('\n'));
                    break;
                }

                case 'MEM':
                    writeOut([
                        'Memory Type        Total       Used       Free',
                        '----------------  --------   --------   --------',
                        'Conventional          640K        42K       598K',
                        'Upper                 155K        61K        94K',
                        'Extended (XMS)     64,512K    11,280K    53,232K',
                        '----------------  --------   --------   --------',
                        'Total memory       65,307K    11,383K    53,924K',
                    ].join('\n'));
                    break;

                case 'TASKLIST':
                case 'PS': {
                    const wins = window.RetroWM.getOpenWindows();
                    writeOut('PID   IMAGE              STATUS');
                    writeOut('0004  KERNEL32.DLL       System');
                    writeOut('0008  EXPLORER.EXE       Desktop');
                    writeOut('0012  COMMAND.COM        Active');
                    wins.forEach((w, i) => writeOut(`${String(100 + i).padEnd(6)}${w.id.toUpperCase().padEnd(19)}${w.minimized ? 'Minimized' : 'Running'}`));
                    break;
                }

                case 'TASKKILL':
                case 'KILL':
                    if (!args[0]) writeOut('Usage: TASKKILL <app_id>');
                    else { window.RetroWM.closeWindow(args[0].toLowerCase()); writeOut(`Terminated ${args[0]}`); }
                    break;

                case 'DATE':
                    writeOut(`Current date is ${new Date().toDateString()}`);
                    break;
                case 'TIME':
                    writeOut(`Current time is ${new Date().toLocaleTimeString()}`);
                    break;
                case 'UPTIME':
                    writeOut(`System uptime: ${window.RetroKernel.getUptimeSec()} seconds`);
                    break;
                case 'WHOAMI':
                    writeOut(`${st.env.COMPUTERNAME}\\${window.RetroKernel.getUser()}`);
                    break;
                case 'HOSTNAME':
                    writeOut(st.env.COMPUTERNAME);
                    break;

                case 'ENV':
                case 'SET':
                    if (!args[0]) {
                        Object.entries(st.env).forEach(([k, v]) => writeOut(`${k}=${v}`));
                    } else {
                        const joined = args.join(' ');
                        const eq = joined.indexOf('=');
                        if (eq > 0) {
                            st.env[joined.slice(0, eq).toUpperCase()] = joined.slice(eq + 1);
                            window.RetroOS.saveState();
                        } else {
                            writeOut(st.env[joined.toUpperCase()] ?? '');
                        }
                    }
                    break;

                case 'PATH':
                    writeOut(`PATH=${st.env.PATH}`);
                    break;

                case 'COLOR': {
                    const c = (args[0] || '07').toUpperCase();
                    if (/^[0-9A-F]{2}$/.test(c)) {
                        box.style.background = DOS_COLORS[c[0]];
                        box.style.color = DOS_COLORS[c[1]];
                    } else writeOut('Usage: COLOR <bg><fg> hex (e.g. COLOR 0A green, 1F blue, 0E amber)');
                    break;
                }

                case 'ASCII': {
                    let s = '';
                    for (let i = 32; i < 127; i++) {
                        s += `${String(i).padStart(3)}:${String.fromCharCode(i)}  `;
                        if ((i - 31) % 10 === 0) s += '\n';
                    }
                    writeOut(s);
                    break;
                }

                case 'HEX': {
                    if (!args[0]) { writeOut('Usage: HEX <file>'); break; }
                    const p = window.KosVFS.resolve(cwd, args[0]);
                    const c = await window.KosVFS.read(p);
                    if (c === null) { writeOut(`File not found: ${args[0]}`); break; }
                    const bytes = new TextEncoder().encode(c.slice(0, 128));
                    for (let off = 0; off < bytes.length; off += 16) {
                        const slice = bytes.slice(off, off + 16);
                        const hex = Array.from(slice).map((b) => b.toString(16).padStart(2, '0')).join(' ').padEnd(48);
                        const asc = Array.from(slice).map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.')).join('');
                        writeOut(`${off.toString(16).padStart(4, '0')}: ${hex} ${asc}`);
                    }
                    break;
                }

                case 'CALC': {
                    const expr = args.join('');
                    if (!/^[0-9+\-*/().%\s]+$/.test(expr)) writeOut('Invalid expression');
                    else {
                        try { writeOut(String(Function('"use strict";return (' + expr + ')')())); }
                        catch { writeOut('Syntax error'); }
                    }
                    break;
                }

                case 'CC': {
                    const p = args[0] ? window.KosVFS.resolve(cwd, args[0]) : 'C:/DEV/HELLO.C';
                    const src = await window.KosVFS.read(p);
                    if (src === null) writeOut(`cc: file not found: ${args[0]}`);
                    else {
                        const prints = [...src.matchAll(/printf\s*\(\s*"([^"]*)"/g)].map((m) => m[1].replace(/\\n/g, ''));
                        writeOut(`DJGPP GCC 2.8.1 compiling ${window.KosVFS.toDosPath(p)}... 0 errors, 0 warnings.\nOutput:\n${prints.join('\n') || '(compiled binary ready)'}`);
                    }
                    break;
                }

                case 'FASM': {
                    const p = args[0] ? window.KosVFS.resolve(cwd, args[0]) : 'C:/DEV/EXAMPLE.ASM';
                    const src = await window.KosVFS.read(p);
                    if (src === null) writeOut(`fasm: file not found: ${args[0]}`);
                    else writeOut(`flat assembler  version 1.73\n3 passes, 0.01 seconds, ${src.split('\n').length * 14} bytes written.`);
                    break;
                }

                case 'NODE': {
                    const arg = args.join(' ');
                    if (!arg) { writeOut('Usage: NODE <file.js | expression>'); break; }
                    let code = arg;
                    if (arg.toUpperCase().endsWith('.JS')) {
                        const f = await window.KosVFS.read(window.KosVFS.resolve(cwd, arg));
                        if (f === null) { writeOut(`File not found: ${arg}`); break; }
                        code = f;
                    }
                    const logs = [];
                    const fakeCon = { log: (...a) => logs.push(a.join(' ')) };
                    try {
                        const fn = new Function('console', code);
                        const ret = fn(fakeCon);
                        if (logs.length) writeOut(logs.join('\n'));
                        else if (ret !== undefined) writeOut(String(ret));
                    } catch (err) {
                        writeOut(`Error: ${err.message}`);
                    }
                    break;
                }

                case 'PING': {
                    const host = args[0] || 'localhost';
                    writeOut(`Pinging ${host} [127.0.0.1] with 32 bytes of data:`);
                    for (let i = 0; i < 4; i++) writeOut(`Reply from 127.0.0.1: bytes=32 time<1ms TTL=128`);
                    writeOut('Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)');
                    break;
                }

                case 'IPCONFIG':
                    writeOut([
                        'Windows 98 IP Configuration',
                        'Ethernet adapter 3Com EtherLink III:',
                        '   IP Address. . . . . . . . . . . . : 192.168.1.42',
                        '   Subnet Mask . . . . . . . . . . . : 255.255.255.0',
                        '   Default Gateway . . . . . . . . . : 192.168.1.1',
                    ].join('\n'));
                    break;

                case 'TRACERT':
                    writeOut(`Tracing route to ${args[0] || 'localhost'} over a maximum of 30 hops:\n  1    <1 ms    <1 ms    <1 ms  192.168.1.1\n  2     2 ms     1 ms     1 ms  127.0.0.1\nTrace complete.`);
                    break;

                case 'NETSTAT':
                    writeOut('Active Connections\n  Proto  Local Address          Foreign Address        State\n  TCP    127.0.0.1:3000         0.0.0.0:0              LISTENING');
                    break;

                case 'NSLOOKUP':
                    writeOut(`Server:  dns.retro.lan\nAddress:  192.168.1.1\n\nName:    ${args[0] || 'localhost'}\nAddress:  127.0.0.1`);
                    break;

                case 'HISTORY':
                    writeOut(history.map((h, i) => `${i + 1}: ${h}`).join('\n'));
                    break;

                case 'WIN':
                    if (opts.fullScreen && opts.onExitToGui) opts.onExitToGui();
                    else writeOut('Windows GUI is already running.');
                    break;

                case 'START':
                    if (args[0] && window.RetroOS.getApp(args[0].toLowerCase())) {
                        if (opts.fullScreen) writeOut('Type WIN first to launch GUI apps.');
                        else window.RetroWM.openApp(args[0].toLowerCase());
                    } else writeOut(`Cannot find application: ${args[0] || ''}`);
                    break;

                case 'EXIT':
                    if (opts.fullScreen && opts.onExitToGui) opts.onExitToGui();
                    else opts.onCloseWindow?.();
                    break;
                case 'LOGOFF':
                    window.RetroKernel.logoff();
                    break;
                case 'REBOOT':
                    window.RetroKernel.shutdown('restart');
                    break;
                case 'SHUTDOWN':
                    window.RetroKernel.shutdown('shutdown');
                    break;
                case 'BSOD':
                case 'FAULT':
                    if (opts.fullScreen) writeOut('Exit MS-DOS mode (type WIN) first.');
                    else window.RetroKernel.triggerBSOD('A fatal exception 0E occurred in COMMAND.COM (0167:BFF9DFFF).\nInitiated manually via BSOD diagnostic trigger.');
                    break;

                default: {
                    // Try matching app ID or .BAT file
                    const low = rawCmd.toLowerCase();
                    if (window.RetroOS.getApp(low) && !opts.fullScreen) {
                        window.RetroWM.openApp(low);
                        writeOut(`Starting ${low}...`);
                        break;
                    }
                    const batCand = window.KosVFS.resolve(cwd, rawCmd.endsWith('.BAT') ? rawCmd : `${rawCmd}.BAT`);
                    if (window.KosVFS.exists(batCand)) {
                        await runBatch(batCand);
                        break;
                    }
                    writeOut('Bad command or file name. Type HELP for available commands.');
                }
            }

            if (redirectFile) {
                const prev = appendMode ? (await window.KosVFS.read(redirectFile)) || '' : '';
                window.KosVFS.write(redirectFile, prev + captured);
            }
        }

        input.addEventListener('keydown', async (e) => {
            if (e.key === 'ArrowUp' && history.length && histIdx < history.length - 1) {
                histIdx++; input.value = history[history.length - 1 - histIdx]; e.preventDefault(); return;
            }
            if (e.key === 'ArrowDown') {
                if (histIdx > 0) { histIdx--; input.value = history[history.length - 1 - histIdx]; }
                else { histIdx = -1; input.value = ''; }
                e.preventDefault(); return;
            }
            if (e.key === 'Tab') {
                e.preventDefault();
                const val = input.value.trim().toUpperCase();
                const hit = ALL_CMDS.find((c) => c.startsWith(val));
                if (hit) input.value = hit;
                return;
            }
            if (e.key !== 'Enter') return;
            e.preventDefault();
            e.stopPropagation();
            const raw = input.value.trim();
            input.value = ''; histIdx = -1;
            print(`${promptEl.textContent} ${raw}`);
            if (!raw) return;
            history.push(raw);
            await executeLine(raw);
        });

        box.addEventListener('click', () => input.focus());
        setTimeout(() => input.focus(), 40);
    }

    window.RetroTerminalMount = mountTerminal;

    window.RetroOS.registerApp('terminal', {
        title: 'MS-DOS Prompt',
        winIcon: 'msdos',
        kolibriIcon: 1,
        surface: 'dark',
        width: 670,
        height: 440,
        x: 155,
        y: 65,
        render: (body, winCtx) => mountTerminal(body, { fullScreen: false, onCloseWindow: winCtx.close }),
    });
})();
