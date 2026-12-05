# NostalgiaOS MS-DOS Shell Reference

The terminal (`apps/terminal/index.js`) runs in two modes:
1. **Windowed MS-DOS Prompt** (`terminal` app — launched from Desktop, Quick Launch, `Start -> Programs -> MS-DOS Prompt`, or `Run -> cmd`).
2. **Full-Screen MS-DOS Real Mode** (`Start -> Shut Down... -> Restart in MS-DOS mode`). Return to Windows Desktop by typing `WIN` or `EXIT`.

---

## Shell Features

- **Command History**: `ArrowUp` / `ArrowDown` cycles previously entered commands.
- **Tab Autocomplete**: Press `Tab` to complete command names from the built-in command table.
- **Environment Variable Expansion**: Wrap variables in `%VAR%` (e.g., `ECHO %COMPUTERNAME%`, `ECHO %USERNAME%`, `ECHO %CD%`, `ECHO %DATE%`, `ECHO %TIME%`, `ECHO %PATH%`).
- **Output Redirection**: Redirect stdout to any `KosVFS` file with `>` (overwrite) or `>>` (append):
  ```bat
  DIR > C:\MY DOCUMENTS\FILES.TXT
  SYSINFO >> C:\MY DOCUMENTS\REPORT.TXT
  ```
- **Batch Script Execution (`*.BAT`)**: Run any batch file by name from the current directory (or full path), e.g., executing `BUILD` inside `C:\DEV` runs `C:\DEV\BUILD.BAT`. Ignores `@ECHO OFF`, `@` prefixes, and `REM` comments.

---

## Command Categories

### Filesystem & Directory Navigation
| Command | Alias | Description |
|---|---|---|
| `DIR [path] [/W]` | `LS` | List directory entries; `/W` formats in wide columns |
| `CD <dir>` | `CHDIR` | Change working directory (supports `..`, drives like `A:`, `D:`) |
| `PWD` | — | Print current DOS working directory |
| `TREE [path]` | — | Display ASCII folder hierarchy tree |
| `MD <dir>` | `MKDIR` | Create a new directory in `KosVFS` |
| `RD <dir>` | `RMDIR` | Delete a directory |
| `TOUCH <file>` | — | Create an empty file |
| `TYPE <file>` | `CAT` | Print file contents to stdout |
| `COPY <src> <dst>` | — | Copy a file inside `KosVFS` |
| `MOVE <src> <dst>` | `REN`, `RENAME` | Move or rename a file |
| `DEL <file>` | `RM` | Move file to Recycle Bin / remove |
| `FIND <txt> <file>` | `GREP` | Print line-numbered case-insensitive text matches |
| `EDIT [file]` | — | Open file in GUI `Notepad` (windowed mode only) |
| `ATTRIB [path]` | — | Show file attributes for target path |

### System & Process Diagnostics
| Command | Alias | Description |
|---|---|---|
| `HELP` | — | Display categorized command overview |
| `VER` | — | Print `Windows 98 [Version 4.10.1998]` banner |
| `SYSINFO` | — | Show CPU, RAM, active theme/icon pack, uptime, and `/api/system` host stats |
| `MEM` | — | Display conventional (640K), upper (155K), and extended XMS (64MB) report |
| `TASKLIST` | `PS` | List system services and active GUI windows |
| `TASKKILL <app_id>` | `KILL` | Terminate an open GUI window by app ID |
| `DATE` / `TIME` / `UPTIME` | — | Print current date, local time, or session uptime in seconds |
| `WHOAMI` / `HOSTNAME` | — | Display `<COMPUTERNAME>\<USER>` or computer hostname |
| `SET [K=V]` | `ENV` | Print all environment variables or assign `K=V` persistently |
| `PATH` | — | Print `PATH` environment variable |
| `COLOR <bg><fg>` | — | Set DOS hex foreground/background color (e.g. `COLOR 0A` green, `COLOR 1F` classic blue, `COLOR 0E` amber) |
| `CLS` | `CLEAR` | Clear terminal scrollback |
| `ECHO <text>` | — | Print expanded text line |
| `HISTORY` | — | Show numbered command history for the current session |

### Developer Utilities
| Command | Description |
|---|---|
| `CC [file.c]` | Simulated DJGPP GCC 2.8.1 build + `printf` output extractor (defaults to `C:\DEV\HELLO.C`) |
| `FASM [file.asm]` | Simulated flat assembler v1.73 pass summary (defaults to `C:\DEV\EXAMPLE.ASM`) |
| `NODE <file.js \| expr>` | Execute a JavaScript expression or VFS `.JS` file with captured `console.log` |
| `HEX <file>` | Print 16-byte-per-line hex + ASCII dump (first 128 bytes of file) |
| `CALC <expr>` | Evaluate arithmetic expression (`+ - * / ( ) %`) |
| `ASCII` | Print printable ASCII table (`32` through `126`) |

### Networking Utilities
| Command | Description |
|---|---|
| `PING [host]` | Simulate 4-packet ICMP echo test |
| `IPCONFIG` | Print 3Com EtherLink III adapter IPv4 settings |
| `TRACERT [host]` | Print simulated 2-hop traceroute |
| `NETSTAT` | Print active listening port status (`127.0.0.1:3000`) |
| `NSLOOKUP [host]` | Resolve DNS lookup against `dns.retro.lan` |

### Shell & OS Session Control
| Command | Description |
|---|---|
| `START <app_id>` | Launch any registered app or game window (or type `<app_id>` directly as a command) |
| `WIN` | Exit Full-Screen MS-DOS Real Mode back to the Windows Desktop |
| `EXIT` | Close windowed MS-DOS Prompt or return from Real Mode |
| `LOGOFF` | Log off current user back to Networking Logon dialog |
| `REBOOT` | Restart workstation through BIOS POST & Splash screen |
| `SHUTDOWN` | Trigger classic shutdown halt screen |
| `BSOD` / `FAULT` | Trigger simulated Windows 98 VxD Blue Screen of Death (press any key to recover) |
