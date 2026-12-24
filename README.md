# Cyber Labs

Kali Linux 2026 and Windows Server in a browser tab, for MAC courses at LaGuardia Community College.

Site: https://cuny-devharsh.github.io/cyber-labs/

Students open the site, pick a machine, and press Launch. The machine starts in GitHub Codespaces and shows up in their browser. They need a free GitHub account and nothing else.

Seven machines are different. Kali in this tab, Kali in this tab, 64-bit and Parrot OS in this tab, and the four practice targets Metasploitable 2, Juice Shop, WebGoat and ReactOS in this tab, run a whole operating system inside the student's own browser and need no account at all.

Student guide for the Kali machines: [START-HERE.md](START-HERE.md). The rest of this file is for the instructor.

## How it works

| Part | Where it lives | What it does |
| --- | --- | --- |
| Launcher site | `docs/` served by GitHub Pages | Lists the machines and builds the launch links |
| Cloud machines | `.devcontainer/` run by GitHub Codespaces | Kali terminal, Kali desktop, Windows Server 2019, 2022, 2025 |
| Kali in this tab | `docs/kali-browser/`, built by `browser-vm/` | A Linux kernel and the Kali tools on the v86 emulator, inside the browser |
| Kali in this tab, 64-bit | `docs/kali-browser64/`, built by `browser-vm64/`, published by the repository `cyber-labs-kali64` | A 64-bit Linux kernel and the lab tools on QEMU compiled to WebAssembly, inside the browser |
| Parrot OS in this tab | The repository `parrot-in-browser`, which holds the page and the build files and publishes its own site | Parrot OS 7, 64-bit, on the same QEMU build, inside the browser |
| Metasploitable 2 in this tab | The repository `metasploitable-in-browser`, which holds the page and the build files and publishes its own site | The practice target by Rapid7 on the v86 emulator, inside the browser |
| Juice Shop in this tab | The repository `juice-shop-in-browser`, which holds the page and the build files and publishes its own site | OWASP Juice Shop on a small 32-bit Debian on the v86 emulator, inside the browser |
| WebGoat in this tab | The repository `webgoat-in-browser`, which holds the page and the build files and publishes its own site | OWASP WebGoat on a small 32-bit Debian with Java 17 on the v86 emulator, inside the browser |
| ReactOS in this tab | The repository `reactos-in-browser`, which holds the page and the build files and publishes its own site | ReactOS, a free Windows-style operating system, with its desktop on the v86 emulator, inside the browser |
| CTF Terminal | The repository `ctf-terminal`, which holds the page and its tests and publishes its own site | A terminal written for the browser, with the everyday Linux commands and every CyberChef operation as a command. Not a machine |
| Lab browser | A page of the `ctf-terminal` site, `/ctf-terminal/web/` | Opens the web pages of a lab machine that runs in another tab. Not a machine |

GitHub Pages only serves files, so nothing runs on GitHub's side for a visitor. The site gets around that in two ways.

The cloud machines run in GitHub Codespaces. They are the full 64-bit Kali 2026 and Windows Server, and each student's free Codespaces allowance pays for them.

Kali in this tab runs in the student's own browser on [v86](https://github.com/copy/v86), an emulator of a 32-bit PC written in JavaScript and WebAssembly. It boots a real Linux kernel. It is 32-bit, slower than a cloud machine, and has no internet and no desktop. Windows Server 2019 and later cannot run this way: they are 64-bit only, and the Windows image may not be republished.

Kali in this tab, 64-bit is a second machine of the same kind. v86 has no 64-bit mode, so this one runs on [QEMU](https://www.qemu.org/) compiled to WebAssembly. It runs 64-bit programs and it is about ten times slower than the 32-bit machine. The site keeps both: the 32-bit machine for everyday command line labs, the 64-bit machine for labs that hand out 64-bit programs.

## Machines

| Machine | Dev container file | Default size | Screen |
| --- | --- | --- | --- |
| Kali Linux terminal | `.devcontainer/devcontainer.json` | 2 cores | Terminal in the editor page |
| Kali Linux desktop | `.devcontainer/kali-desktop/devcontainer.json` | 2 cores | XFCE desktop through noVNC on port 6080 |
| Kali Linux desktop with a target | `.devcontainer/kali-targets/devcontainer.json` | 2 cores | The same desktop, plus Metasploitable 2 at 192.168.56.101 |
| Windows Server 2019 | `.devcontainer/windows-server-2019/devcontainer.json` | 2 cores | Web viewer on port 8006 |
| Windows Server 2022 | `.devcontainer/windows-server-2022/devcontainer.json` | 2 cores | Web viewer on port 8006 |
| Windows Server 2025 | `.devcontainer/windows-server-2025/devcontainer.json` | 2 cores | Web viewer on port 8006 |

Kali is built from the official `kalilinux/kali-rolling` image (version 2026.3 on the build date, November 20, 2026). User `kali`, password `kali`, sudo without a password, time zone America/New_York.

The Kali machines expose `/dev/net/tun`, so OpenVPN can join a lab network such as TryHackMe. The student steps are in START-HERE.md.

Windows Server uses the open source [dockur/windows](https://github.com/dockur/windows) container and follows that project's own Codespaces setup. On first start it downloads the evaluation ISO from Microsoft and installs it without input. User `Docker`, password `admin`. No Microsoft files are stored in this repository.

Every machine starts on 2 cores, the smallest size. GitHub ignores a machine size in a launch link that offers to resume a machine. A student who wants 4 cores stops the machine and picks Change machine type at https://github.com/codespaces. To force 4 cores for one machine, add `"hostRequirements": { "cpus": 4 }` to its dev container file.

## Kali in this tab

| Item | Value |
| --- | --- |
| Page | `docs/kali-browser/` |
| Emulator | v86 0.5.476 from npm, a 32-bit PC with an x86 to WebAssembly translator |
| Kernel | Linux 6.1.0-57-686, the 32-bit long-term kernel from Debian 12. Kali stopped building a 32-bit kernel in October 2024 |
| User space | Kali rolling 2026.3, 32-bit packages from the official `kalilinux/kali-rolling` image |
| Memory | 384 MB for the machine |
| Tools | nmap, hydra, john, sqlmap, nikto, gobuster, ffuf, tshark, tcpdump, smbclient, aircrack-ng, gdb, strace, ltrace, radare2, upx, yara, readpe, gcc, g++, Java (see the Java kit below), python3 with pandas, numpy, matplotlib and flask, FreeRADIUS, Snort and google-authenticator, plus OpenSSH server and Apache as practice targets. `hashcat` is a front end that runs the attack with John the Ripper (see The hashcat command in the tab machines). No VPN clients, no Metasploit, no desktop |
| Console | The student's terminal is a virtio console (`hvc0`) shown with xterm.js. A hidden root shell on `ttyS0` lets the page set the clock |
| Download | 20 MB at start. After that each file is fetched the first time the machine reads it. The whole file store is about 680 MB in about 45,400 files |
| Network | Between lab machines in tabs only: the machines that are open in one browser form the private network 10.0.0.0/24 (see Network between tabs). No internet. `lab-targets` starts SSH and a web server to attack, from the same machine or from another one |
| x86-64 programs | The kernel is 32-bit, so a lab runner starts them, and `gdb`, `strace` and `ltrace` work on them (see x86-64 programs in the 32-bit tab machine) |
| Student work | Kept in the tab's memory. Save machine stores a snapshot in the browser (IndexedDB), one for each open tab of this machine. Send a file and Get a file move files in and out of `~/labs` |

It is labeled Beta on the site. Treat it as an unofficial build: Kali tools on a kernel that Kali does not ship.

### Network between tabs

The lab machines that run in a tab share one private network: Kali in this tab, Kali in this tab, 64-bit and Parrot OS in this tab. Two or more of them, of one kind or mixed, that are open in the same browser can ping, scan and sign in to each other. Their three sites have the same origin, `cuny-devharsh.github.io`, and that is what lets the tabs talk. Nothing leaves the computer, and there is no route to the internet.

- The wire is a BroadcastChannel named `v86-inbrowser-0`. Every Ethernet frame of every machine is one message on it.
- The 32-bit machine reaches it through v86: the page starts the emulator with `net_device: { relay_url: "inbrowser" }`, and the emulated NE2000 card sends and receives on that channel.
- The 64-bit machines reach it through QEMU: the machine has a virtio network card whose other end is a socket (`-netdev socket,connect=127.0.0.1:7777`). Emscripten turns that socket into a WebSocket on the page, and the page puts its own object, `TabLink` in `vm64.js`, in the place of that WebSocket. `TabLink` moves the frames between QEMU and the channel. QEMU itself is unchanged.
- A tab takes the lowest free machine number by holding a browser lock (Web Locks, `cyber-labs-machine-N`) while it is open. Machine N is 10.0.0.N, and every machine knows the names `machine1` to `machine20` from `/etc/hosts`.
- A 64-bit machine sets its card up when the tab opens. The page sends the machine number in the line that also carries the terminal size, and `lab-start` gives the card its hardware address and its IP address.
- The 32-bit machine switches its card on only when a second lab machine is open. The tabs find each other through a second BroadcastChannel and through the list of held locks. To join, the page reloads the `ne2k_pci` driver through the root shell on `ttyS0`, because v86 gives a restored machine a new card address, and then sets the IP address. With one tab the card stays off and the workaround below is not installed.
- Save machine, and Save my files on the 64-bit machines, keep one save for each open tab of the same kind of machine. The first tab uses the save that existed before.
- `ping` works without `sudo`. The machines set `net.ipv4.ping_group_range`, because their root file systems cannot carry the file capability that ping normally has.
- `nmap` works without `sudo` too, as on an installed Kali. Kali's starter `/usr/bin/nmap` counts on rights that the package stores as file capabilities. The file system of the 32-bit machine cannot hold them, so plain `nmap` stopped there with "Couldn't open a raw socket". After every start the page of the 32-bit machine now puts a starter in its place that takes the same rights from `sudo`; nmap still runs as the user `kali`, and the files it writes belong to that user. The 64-bit Kali needed no change.
- A machine can scan its own lab address. nmap as root sends such a scan through a socket tied to `lo`. Linux keeps the route for the address on the network card, so no answer came back: every port looked filtered and the scan of 1,000 ports took over 3 minutes. Each machine now adds a second route for its own address on `lo` when it sets the address (the page of the 32-bit machine when it joins, `lab-start` in the 64-bit machines). The same scan now takes a few seconds and shows the real ports. The image of the 64-bit Kali was built again with the changed `lab-start` on December 19, 2026, by the scheduled run of its workflow. On December 22, 2026 (UTC) the published 64-bit Kali had the route, and a scan of its own address answered.
- The start message of the 32-bit machine says that its card switches on when a second lab machine is open, and that this takes about 15 seconds. Until then `ip addr` shows `eth0` down. The line under the terminal says when the network is ready.

v86 0.5.476 has two faults that stop a 32-bit machine for good once the card carries traffic. The page works around both in `steadyInterrupts()` in `docs/kali-browser/vm.js`. Check them again when the emulator version changes.

1. The card and the 9p file system share interrupt line 10. `lower_irq` of one device switches the line off while the other still waits, and with the event index feature the 9p queue then never raises an interrupt again. The page keeps a shared line on while another device on it waits.
2. A request on the second interrupt chip that is taken back before the processor answers leaves line 2 of the first chip latched. `pic_acknowledge_irq` then marks line 2 as in service, finds nothing on the second chip and returns nothing. Line 2 stays in service, and no interrupt from lines 8 to 15 arrives any more. The page drops the stale request and releases the first chip.

The network was tested on December 16, 2026 in Chrome 153 on Linux, against a local copy of the three sites served from one origin. The 64-bit machines came from a local run of the last two build steps (disk image and saved state), not from the workflows.

| Item | Result |
| --- | --- |
| Two 32-bit Kali tabs, then a third | Passed, 36 of 36 checks. One tab alone leaves the emulator as it was. With two tabs: ping by address and by name as user `kali`, `sudo nmap` and `curl` against `lab-targets` on the other machine, a tab that closes, its number taken by a new tab, one save for each tab, Load saved machine |
| One tab of each kind on one network | Passed, 24 of 24 checks. Ping by name in all six directions, `sudo nmap`, `curl` and the SSH banner between the two emulators, a machine that leaves, its number taken over by a machine of another kind, saves |
| Two Parrot tabs. Two 64-bit Kali tabs | Passed, 17 of 17 checks each |
| SSH with a key made in the test, and `scp` | Passed, 13 of 13 checks. Kali 32-bit to Parrot: sign-in 19 seconds, then 16, and a 300 KB file in 19 seconds with the same checksum. Kali 64-bit to Kali 32-bit: sign-in 24 seconds |
| Load on two 32-bit machines | Passed. For 2 minutes one machine answered about 110 pings a second while it read 362 files it had never read. Both machines were alive at the end. Without the workaround a machine stopped within 15 seconds |
| Load between the kinds | Passed. 2,000 pings at 50 a second from Kali 64-bit to Parrot and from Kali 32-bit to each 64-bit machine, none lost, 8 to 13 ms on average. A 2 MB download from Parrot ran at about 330 KB/s to Kali 64-bit and 380 KB/s to Kali 32-bit |
| A machine in a hidden tab (Chrome with a real window, the tab behind another tab for 6 to 7 minutes, pinged every 20 seconds) | Passed. A hidden Parrot answered 21 of 21 rounds from a 32-bit Kali. A hidden 32-bit Kali joined the network 29 seconds after the second tab opened and answered 19 of 19 rounds from Parrot |
| A browser that still holds the old page of a 64-bit machine, with the new machine files | Passed for both 64-bit machines. The machine starts and says that it has no network |
| On the published sites, on December 17, 2026 (UTC) in Chrome 153 | Passed. Two 32-bit Kali tabs, then a third: 36 of 36 checks. One tab of each kind: 24 of 24. Two Parrot tabs, and two 64-bit Kali tabs: 17 of 17 each. SSH with a key and `scp` between the kinds: 13 of 13, sign-in 13 to 20 seconds. 2,000 pings at 50 a second in three directions: none lost. A 2 MB download from Parrot: about 770 KB/s to Kali 64-bit and 590 KB/s to Kali 32-bit. A hidden 32-bit Kali tab joined 31 seconds after the second tab opened and answered 20 of 20 rounds from Parrot |
| The two workflows that build the 64-bit machines with the network card | Passed. Both built and published their machine on December 17, 2026 (UTC) |
| Edge, Firefox, Safari, a Chromebook | Not tested |

### Save machine and Load saved machine

Three faults of v86 0.5.476 could make a saved machine useless. They have nothing to do with the network and were there before it. The page works around all three in `docs/kali-browser/vm.js`. Check them again when the emulator version changes.

1. A file read is answered late. The emulator fetches a file from the site the first time the machine reads it, and gives the machine its answer when the file has arrived. When a saved machine is loaded in between, v86 writes the late answer into the loaded machine. That machine never asked. Its file system queue breaks, and it stops for good. The page now stops the machine, waits until the reads on their way have their answers, and only then loads. An answer that comes even later is dropped (`watchFiles`, `whenFilesQuiet`).
2. A machine that is saved while a read waits never gets that answer after it is loaded, and the program that asked hangs. The page now takes the snapshot at a moment when no read waits.
3. `set_tsc` works out its correction from a counter reading that already holds the correction of the load before, so the older correction stays in the result. On the second `restore_state` in one emulator, which is every Load saved machine, the time stamp counter lands too low by the counter value of the machine on the site, about 99 seconds. The Linux scheduler waits until the counter has caught up, so a machine that was saved while a program kept the processor busy started nothing new for 99 seconds. The page now sets the counter to the value it has right before the load. That makes the older correction zero (`steadyCounter`).

The page also ran its start steps twice after a load, because the emulator reports a start then too. It runs them once now.

Tested on December 16, 2026 in headless Chrome 153, with the changed page and the machine files of the published site. Before means the page without these changes.

| Item | Before | After |
| --- | --- | --- |
| Load while one program reads new files and another keeps the processor busy, every file 250 ms late | 17 loads. In 3 a read was on its way, and those 3 machines did not answer any more | 29 loads, all answered. In 4 of them the page waited for reads |
| Save under the same load, then load | None of 5 loaded machines answered within 50 seconds | 4 of 4 went on reading at once |
| A machine saved while a program is busy, then loaded | Answered again 101 seconds after the load. Counter 108.5 at the save, 9.6 after the load | Answered at once. Counter 108.4 at the save, 108.5 after the load |
| A save made with the page from before this change, loaded in the changed page while a second machine is on the network | | Passed, 14 of 14 checks |
| On the published site, on December 17, 2026 (UTC) | | 20 loads under the same load, all answered. 3 of 3 machines saved under load went on reading. A machine saved while busy answered at once after the load |

### Rest when nothing happens

An emulated machine costs processor time even when it does nothing. Two things are done about it.

| Cost | Measured before | What the page does | Measured after |
| --- | --- | --- | --- |
| The packages `lynis` and `chkrootkit` have daily timers. The page sets the clock of a saved state that is days old, so both ran after every start and searched the whole file store | 190 % of one processor core at the start, 116 % two minutes later, 104 % four minutes later | It stops both timers and both services before it sets the clock | 25 % of one core once the start is over |
| The clock of the machine interrupts it many times a second, and the emulator wakes for each one | 25 % of one core for an idle machine, 1.1 to 1.2 million instructions a second | `docs/kali-browser/nap.js` lets the machine rest. The page stops the emulator and runs it for a tenth of a second every four seconds | 6 % of one core for the whole browser while the machine rests |

The machine rests only when all of this holds for one minute: no key, no output on the terminal, no command of the page, no network frame to or from the machine, and the machine itself runs fewer than 10 million instructions a second. A working machine runs 250 to 300 million, so a scan, a build or a password search that runs by itself keeps the machine awake. A key, a frame for the machine from another tab, or work that the machine finds in one of its short moments wakes it at once. The status line says when it rests.

A timer inside the machine can run up to four seconds late while the machine rests. `?awake` at the end of the address switches the rest off, and `?rest=20` sets the wait to 20 seconds for a test.

Tested on December 23, 2026 in Chrome 159 on Linux, with the page files of this repository over the published image:

| Item | Result |
| --- | --- |
| An idle machine comes to rest and stays there, a typed command is answered at once (0.4 seconds), `sleep 45` ends after 45.5 seconds, a loop in the background keeps the machine awake for its whole minute and the machine rests after it, a ping from the CTF Terminal wakes it and is answered | 11 of 11 checks |
| Save machine and Load saved machine from a resting machine, and the rest after each | 11 of 11 checks |
| Kali 32-bit, Metasploitable 2 and the CTF Terminal on one network | 19 of 19 checks, as before |
| On the published site, the same day: the rest checks of the first row | 11 of 11 checks. The whole browser used 6 % of one core while the machine rested, a typed command was answered after 0.4 seconds, `sleep 45` ended after 45.5 seconds |
| On the published sites, the same day: Kali 32-bit, Metasploitable 2 and the CTF Terminal on one network | 19 of 19 checks |

### Smaller translated blocks

The emulator turns the machine code that runs often into WebAssembly, by default up to three pages of memory in one block. Chrome and Edge run a new block slowly until they have optimized it, and a big block takes them long. So new work in the machine was slow there at first: the first run of a shell loop took 16 to 18 seconds, each later run 3.6 seconds, and the machine ran 16 to 40 million instructions a second for the first twelve seconds where it later ran 150 million. Waiting for the browser to compile was not the cause: with every block compiled at once the times were the same.

`smallBlocks()` in `docs/kali-browser/vm.js` sets the emulator to one page for a block (`set_jit_config(1, 1)`, a setting v86 exports). `?blocks=3` at the end of the address gives the old size, for a comparison. Measured on December 23, 2026 on the two-core test computer, six tasks one after the other in a fresh machine:

| | Chrome 159, three pages | Chrome 159, one page | Firefox, three and one | WebKit, three and one |
| --- | --- | --- | --- | --- |
| Shell loop of 20,000 steps, first run | 16.4 s | 11.0 s | 8.6 and 8.6 s | 8.1 and 8.1 s |
| Python sum of 300,000 squares, first run | 7.0 to 7.7 s | 3.3 s | 2.8 and 2.8 s | 2.8 and 3.6 s |
| `gcc` on a small program, first run | 10.1 to 14.2 s | 6.3 s | 5.0 and 4.6 s | 5.7 and 4.6 s |
| SHA-256 of 20 MB | 4.5 to 4.9 s | 3.7 s | 4.9 and 4.5 s | 3.2 and 2.8 s |
| All six tasks | 96 to 100 s | 77.5 s | 80 and 81 s | 79 and 65 s |

With two pages Chrome needed 79 seconds, with six pages a first shell loop took 21 seconds. The other setting of the emulator, how many more basic blocks one block may hold, made no difference. With one page, the test of Kali 32-bit, Metasploitable 2 and the CTF Terminal on one network passed 19 of 19 checks in 74 seconds, where it had needed 105 to 119. On the published site, after this change was live, the six tasks took 82 seconds in Chrome 159, the same network test passed 19 of 19 in 86 seconds, and the rest test of Kali passed 11 of 11.

The pages of Metasploitable 2, Juice Shop, WebGoat and ReactOS set the same.

### How it is built

`browser-vm/build.sh` does the whole job. It needs Docker, Node 20 or newer, Python 3 with the `zstandard` module, `zstd` and `git`.

1. `browser-vm/Dockerfile` builds a 32-bit Kali system with a kernel, systemd, the tools and the lab helpers.
2. `browser-vm/tools/pack-rootfs.py` turns that system into a store of compressed files named by hash. v86 serves it to the kernel as the root file system over 9p and fetches files over HTTP on demand.
3. `browser-vm/build-state.mjs` boots the machine once under Node, checks it, and saves its state. The page restores that state, so a student gets a running machine without waiting for a boot.

The built files go to `docs/kali-browser/v86`, `xterm` and `image`. They are about 700 MB and are not kept in git.

### Publish it

The built files are too large for git, so GitHub builds them. `.github/workflows/pages.yml` runs `build.sh` and publishes `docs/` to GitHub Pages. It runs when `docs/` or `browser-vm/` changes. The 64-bit machine is published from a second repository and has its own section below.

The machine image is built once for each version of `browser-vm/` and kept as a release file in the repository. A change to the site alone reuses it. This matters to students: a machine saved in the browser loads only into the image it was saved from. To rebuild the image with fresh Kali packages, change the number in `browser-vm/VERSION`, and do it between terms.

The build job runs on `ubuntu-24.04` on purpose. The `ubuntu-26.04` image, which `ubuntu-latest` now points to, ships Docker 29.4.2. Its default seccomp profile blocks the `socketcall` system call that 32-bit programs use for networking, so the build fails with `Temporary failure resolving`. Docker 29.4.3 fixes this ([actions/runner-images issue 14790](https://github.com/actions/runner-images/issues/14790)). After the 26.04 image ships that version, `ubuntu-latest` works again.

One-time setup: in the repository open Settings, then Pages, and set Source to GitHub Actions. Until then the page says the machine image is not on the site yet. A run that builds the machine takes about 11 minutes.

### What was tested

On November 26, 2026, in headless Chrome against a local copy of the site:

| Item | Result |
| --- | --- |
| Kernel boots under v86 | Passed. Linux 6.1.0-56-686 i686, systemd reaches the running state with no failed units, in about 2 minutes under Node |
| Start from the saved state | Passed. A prompt is ready about 1 second after the files arrive |
| Terminal | Passed. Signed in as kali on `/dev/hvc0`, window resize follows the page, clock set from the browser |
| `sudo nmap -sS -sV` against the local targets | Passed in 22 seconds |
| `hydra` against local SSH | Passed in 13 seconds |
| `john` on an MD5 hash | Passed in 6 seconds |
| `sqlmap --version`, `tshark -v`, `python3` | Passed in 35, 6 and 4 seconds |
| `gcc` builds and runs a C program | Passed in 11 seconds |
| Save machine and Load saved machine | Passed. Save took 3 to 7 seconds and 38 to 84 MB of browser storage. Load took about 1 second and restored the files |
| Send a file, Get a file | Passed |
| On the published site, headless Chrome on Linux | Passed twice on November 26, 2026. Running 2.3 seconds after the page opened. First use of each tool includes its download: `nmap -sS -sV` 28 to 30 seconds, `hydra` 33 to 38, `john` 9, `gcc` 13 to 14, `sqlmap --version` 49 to 53. Save 8 seconds and 84 MB. Load 1.6 seconds. Send a file and Get a file passed. In one run, 1 of 974 file requests got a 503 from GitHub Pages and v86 fetched it again by itself |
| On the published site, the browser in the Claude desktop app on a Mac (Chrome 156 engine) | Passed. The machine started, `lab-targets` took 20 seconds and `nmap -sS -sV` 26 seconds. 250 requests, none failed |
| On the published site in Edge, Firefox, Safari and on a Chromebook | Not tested |
| The GitHub Actions workflow | Passed. The first run failed on `ubuntu-26.04` (see Publish it). On `ubuntu-24.04` a run that builds the machine took 10 minutes 41 seconds. A run that reuses the stored image took 1 minute 2 seconds |

## The Java kit in both tab machines

COSC 112 and 113 need `javac` and `java`. The full JDK is 300 MB, so both Dockerfiles build a small one with `jlink`: the modules an introductory course uses, 100 MB for 32-bit and 140 MB for 64-bit. It is in `/opt/lab-jdk`, and `/usr/local/bin` has `java`, `javac`, `jshell` and `jar`.

Java starts slowly on an emulated processor. Two things help. `javac` starts from a cache of its own classes, already loaded and linked (the AOT cache of JDK 25). Both commands use only the quick compiler and a simple memory collector. On a normal computer this cut the processor time of one `javac` run from 1.08 to 0.31 seconds for 64-bit.

Kali has no Java for 32-bit x86 with a compiler inside the virtual machine. The 32-bit kit is the Zero build of OpenJDK 25, which interprets every instruction. It works and it is slow.

## x86-64 programs in the 32-bit tab machine

The COSC 332 targets are x86-64 programs. A 32-bit kernel cannot start one, and its debugger interface cannot trace one. These parts make the targets work in Kali in this tab, so the same handout works on every machine:

| Part | What it does |
| --- | --- |
| `/usr/local/bin/qemu-x86_64` | The lab runner: the user-mode part of QEMU 9.2.4, built by the stage `x64run` of `browser-vm/Dockerfile`. It runs one x86-64 program on a 32-bit system. It has to be the 9.2 series, because QEMU 10.0 removed 64-bit programs on 32-bit hosts |
| `browser-vm/x64/qemu-lab.patch` | Changes a reverse engineering lab needs. `PTRACE_TRACEME` works once when no debugger is attached and fails when one is, as on Linux, so an anti-debugging target behaves the same. At a `catch syscall` stop gdb sees -38 on entry and the result on return, and it can change the result. The runner prints nothing when gdb ends the program. The floating point tests are left out of the build, because they need two more source trees |
| `/usr/lib/binfmt.d/lab-x86_64.conf` | Tells the kernel to hand every x86-64 program to the runner, so `./program` works |
| `/usr/local/bin/gdb` and `/usr/local/share/lab/x64-gdb.py` | gdb debugs a 32-bit program directly. For an x86-64 program `run`, `start` and `starti` start it in the runner and attach to the runner's debugger port. `break`, `finish`, `stepi`, `x`, `info registers`, `catch syscall` and `set $rax = 0` then work as the handout says |
| `/usr/local/bin/strace` | Starts the real strace for a 32-bit program. For an x86-64 program it prints the runner's system call log in strace's layout. It supports `-f`, `-o` and `-e trace=` with names and the classes `%file`, `%process` and `%network` |
| `/usr/local/bin/ltrace` and `/usr/local/share/lab/x64-ltrace.py` | Starts the real ltrace for a 32-bit program. For an x86-64 program a gdb script stops at each entry of the procedure linkage table and prints the call, its arguments and its result in ltrace's layout |
| `libc6-amd64`, `lib64gcc` and `lib64stdc++` packages | The C and C++ libraries an x86-64 program loads, and the files `gcc -m64` needs to build one. Plain `gcc` builds 32-bit programs |

Each front end prints one line that says the lab runner is in use. Limits: an x86-64 program runs on two emulators stacked, so it is slow. `strace -p` and `gdb -p` cannot attach to an x86-64 program that is already running. A library built for the `LD_PRELOAD` exercise needs `gcc -m64`.

On November 28, 2026 all 23 steps of the COSC 332 answer key passed in this machine on the published site, in 147 and 155 seconds in two runs in headless Chrome. Before this change 11 passed.

## The hashcat command in the tab machines

hashcat needs a graphics card, or a fast processor with an OpenCL runtime. A browser tab has neither: a test build of the 32-bit machine with hashcat took 469 seconds to try three words. Both tab machines have `/usr/local/bin/hashcat` instead, a script that accepts the commands the COSC 489 password lab uses and runs the same attack with John the Ripper:

| Command | Result |
| --- | --- |
| `hashcat --help \| grep -i md5` | Lists the hash modes the script knows: 0, 100, 900, 1000, 1400, 1700, 3000, 500, 1800, 7400 and 3200 |
| `hashcat -m 0 -a 0 hashes.txt wordlist.txt` | Word list attack. Prints `hash:password` lines and a status block |
| `hashcat -m 0 -a 3 hashes.txt ?l?l?d?d` | Mask attack. The script prints how many candidates the mask has. The lab's mask `?u?l?l?l?l?d?d?d` has 11.9 billion, which no browser tab can try. The script says so and starts anyway |
| `hashcat -m 0 hashes.txt --show` | Shows what was cracked |
| `hashcat -m 22000 ...` | Not available. The script points to `aircrack-ng`, which is installed |

The first line of its output says that John the Ripper runs the attack. The lab task is about graphics card speed, so the full mask attack and the Wi-Fi attack with the rockyou list belong on a computer with a graphics card.

## The cyberchef command in the tab machines

The three tab machines have a `cyberchef` command: the 506 operations of CyberChef 11.7.0 in the terminal of the machine, next to the Linux tools.

```
echo hello | cyberchef to-base64
to-base64 -s hello                      every operation is also a command of its own
cat secret.hex | from-hex | xor --key 2a | strings
cyberchef ops aes decrypt               find an operation
cyberchef unzip -i a.zip -x folder      files of the machine go in and out
cyberchef                               how it works
```

A tab machine cannot run CyberChef itself. The command hands each call to the page that holds the machine, and the page runs it with the code and the CyberChef of the [CTF Terminal](https://github.com/CUNY-devharsh/ctf-terminal). So a command gives the same answer in a machine and in the CTF Terminal. Nothing leaves the browser.

How it is put together:

- The page of each machine loads one script from the CTF Terminal site, `ctf-terminal/lab/lab-machine.js`. It is the last script tag of `docs/kali-browser/index.html` and `docs/kali-browser64/index.html`. The sites have one web address, so a page may load it. CyberChef itself loads with the first call. The CTF Terminal site must be published under the same account. Without it the command says, after 20 seconds, that the page did not answer.
- The command is a Perl script, `/usr/local/bin/cyberchef`. The 64-bit machine has it in its image: `browser-vm64/rootfs/usr/local/bin/cyberchef` is a copy of `docs/lab/cyberchef` of the CTF Terminal, and the two must stay the same. The 32-bit machine was built before the command existed, so its page puts the command in a few seconds after the start, and again after Load saved machine. `browser-vm/` did not change.
- Every operation has a link in `/usr/local/games`, the last folder of the search path. So a Linux program of the same name runs first: `gzip` is Linux, and `cyberchef gzip` is the operation. The names come from `/usr/local/share/cyberchef/names`. `cyberchef --names` prints the list of the CTF Terminal that is published now.
- The calls travel through the folder `~/labs/.cyberchef`. Save my files and Get a file leave it out. The first lines of `docs/lab/bridge.js` of the CTF Terminal describe the files of a call.
- `http-request` and `dns-over-https` are refused. A tab machine has no network, and a program inside it must not get one through its page.

One call takes about half a second in the 32-bit machine and one to three seconds in the 64-bit machines, because every program start is slow in an emulated machine. The CTF Terminal answers at once and is the better place for long decoding work.

Tested on December 17, 2026 in Chrome 153 on Linux, against a local copy of the four sites served from one address. The 64-bit machines came from a local run of the build steps with the files of this repository and of parrot-in-browser. The 32-bit machine was the published one. Everything was typed into the student's own terminal of the machine.

| Test | Result |
| --- | --- |
| The command in each machine: pipes of operations and Linux programs, an operation by its own name, files in and out, a zip packed and unpacked, 20,000 random bytes there and back, a loop that keeps its lines, `sort` still the Linux program, the network operations refused, 80 calls one after the other, six at once, nothing left in the folder of the calls | 21 of 21 checks on Kali 32-bit, on Kali 64-bit and on Parrot OS |
| Time of one call | 0.4 to 0.7 seconds on Kali 32-bit, 1.2 to 2.9 seconds on Kali 64-bit, 1.9 to 2.5 seconds on Parrot OS |
| The 64-bit Kali page isolating itself with its service worker, as on GitHub Pages | 19 of 19 checks of the short form of the test above |
| Kali 32-bit, Load saved machine: a save made by a page without the command, and a save made with it | 13 of 13. The command came by itself about 10 seconds after the old save was loaded, and worked at once after the new one |
| Kali 32-bit in a tab that was hidden for more than five minutes | Every call answered |
| The network between the three kinds of machine, with the new script on every page | 24 of 24 |
| The CTF Terminal on the network with Kali 32-bit and Kali 64-bit: ping in both directions, a refused connection, a port scan, the pages naming it | 15 of 15 |

Tested again on December 18, 2026, after the release, on the published sites in Chrome 153 on Linux:

| Test | Result |
| --- | --- |
| The command in each published machine, the same 21 checks as in the first row above | 21 of 21 on Kali 32-bit, on Kali 64-bit and on Parrot OS |
| Time of one call | 0.4 to 0.7 seconds on Kali 32-bit, 1.7 to 2.0 seconds on Kali 64-bit, 2.0 to 2.2 seconds on Parrot OS |
| Time from opening the page until the command answers, on a test computer in a data center | 17 seconds on Kali 32-bit, 26 seconds on Kali 64-bit, 24 seconds on Parrot OS |
| The CTF Terminal on the network with Kali 32-bit and Kali 64-bit: ping in both directions, a refused connection, a port scan, the pages naming it | 15 of 15 |
| The CTF Terminal alone: `ifconfig`, `ip addr`, `ip route`, `ping`, the count of 709 commands | 12 of 12 |

Not tested on the published sites: Load saved machine with an older save, a hidden tab, the page isolating itself as a test of its own, and Parrot OS on the network together with the other machines. They passed before the release, as the first table says. The section Browsers below has the results in Firefox, WebKit and Edge.

## Kali in this tab, 64-bit

This machine has the 64-bit kernel that Kali ships, so an x86-64 program runs on it directly and the real `gdb`, `strace` and `ltrace` trace it. Its emulator is much slower than the 32-bit one. The 32-bit machine runs the COSC 332 targets too, through its lab runner. Use this machine when a lab needs a real 64-bit system.

| Item | Value |
| --- | --- |
| Page | `docs/kali-browser64/`, published at `/cyber-labs-kali64/` by the repository `cyber-labs-kali64` (see Where it is published) |
| Emulator | QEMU 8.2.0 (`qemu-system-x86_64`) compiled to WebAssembly. The source is [qemu-wasm](https://github.com/ktock/qemu-wasm) at commit `0ef7b4e`, with four patches in `browser-vm64/qemu/patches/` |
| Kernel | Linux 7.2.15+kali-amd64, the kernel Kali ships |
| User space | Kali rolling, 64-bit packages from the official `kalilinux/kali-rolling` image. BusyBox init and bash start the machine, not systemd and zsh |
| Memory | 512 MB for the machine. The tab that runs it holds about 1.1 GB after the start and about 1.5 GB after heavy work (see Processor and memory of the tab) |
| Tools | The reverse engineering set (gdb, strace, ltrace, objdump, readelf, radare2, upx, yara, readpe, patchelf, hexedit), gcc, g++, Java, python3 with pandas, numpy, matplotlib and flask, and the system and network set: OpenSSH, Apache, nftables, iptables, nmap, tshark, tcpdump, john, hydra, aircrack-ng, sqlmap, nikto, gnupg, git, FreeRADIUS, Snort, google-authenticator. `lab-targets` starts SSH and a web server to practice on. No hashcat, no Metasploit, no desktop |
| Console | The serial port `ttyS0`, shown with xterm.js through xterm-pty |
| Download | About 85 MB at start: the saved state (80 MB, with Python and its data libraries already loaded) and QEMU (3.4 MB, without its debug data). The disk is 1.8 GB, cut into 1,756 pieces that total 691 MB compressed. A piece is fetched the first time the machine reads it |
| Network | Between lab machines in tabs only (see Network between tabs). The machine has a virtio network card, and the page links it to the other machines. No internet |
| Student work | The folder `~/labs` is shared with the page. Send a file and Get a file use it. Save my files stores the folder in the browser (IndexedDB), up to 256 MB, one copy for each open tab of this machine, and the page puts it back at the next start. Everything else starts fresh each time |
| Browser | QEMU's threads share memory, which browsers allow only on a cross-origin isolated page. GitHub Pages cannot send the two headers for that, so the service worker `sw.js` adds them and the page reloads once on the first visit. A private window that blocks service workers cannot run the machine |

It is labeled Beta on the site. It is an unofficial build.

This machine has no systemd. `systemctl` here is a shell script written for it (`browser-vm64/rootfs/usr/bin/systemctl`). It reads the same unit files and starts, stops and reports on a service, so the `systemctl` steps of a lab work. The script that the Kali cloud machines use is written in Python and took more than 15 minutes for one call on this emulated processor.

### Where it is published

One GitHub Pages site may hold 1 GB. With every lab tool in both machines, the 32-bit machine needs about 700 MB and the 64-bit machine about 740 MB. So the 64-bit machine has its own site, published by a second repository:

- Repository: https://github.com/CUNY-devharsh/cyber-labs-kali64
- Site: https://cuny-devharsh.github.io/cyber-labs-kali64/

That repository holds a workflow and a README, and no source. Its workflow checks this repository out, runs `browser-vm64/build.sh`, copies the page from `docs/kali-browser64/` and publishes the result. The page and the build files stay here.

After you change `browser-vm64/` or `docs/kali-browser64/`, open the Actions page of `cyber-labs-kali64` and press Run workflow. The workflow also runs four times a day by itself and publishes only when those files have changed. GitHub switches scheduled runs off after 60 days without a commit in that repository. Run workflow still works then.

The old address, `/cyber-labs/kali-browser64/`, has a copy of the page and no machine. That copy forwards visitors to the new site.

### How it is built

`browser-vm64/build.sh` does the whole job. It needs Docker, Node 20 or newer, Python 3, squashfs-tools 4.5 or newer and `git`.

1. `browser-vm64/qemu/build-qemu.sh` builds QEMU twice from one source: once for the browser and once for the build computer. This took 9 minutes on 2 cores once the two build environments existed. On GitHub's runner the whole step, environments included, took 10 minutes 34 seconds. `build.sh` then copies QEMU to the site and runs `tools/patch-glue.py` on the copy of `out.js`.
2. `browser-vm64/Dockerfile` builds the Kali system with the kernel and the tools.
3. The system becomes one squashfs disk without compression. `browser-vm64/tools/make-disk.py` cuts it into pieces of 1 MB and compresses each piece.
4. `browser-vm64/make-state.py` boots the machine once on the native QEMU, checks the tools, stops the machine and saves its state. Then it loads the state into a fresh QEMU and waits for the prompt, so a bad state fails the build. The page starts QEMU from that state. A cold boot in the browser takes more than seven minutes.

The built files are `qemu`, `xterm`, `xterm-pty`, `fflate` and `image`. They are about 740 MB and are not kept in git.

The workflow in `cyber-labs-kali64` keeps two release files there. QEMU is rebuilt only when `browser-vm64/qemu/` changes. The machine image is rebuilt when anything in `browser-vm64/` changes. To rebuild the image with fresh Kali packages, change the number in `browser-vm64/VERSION`.

### Processor and memory of the tab

Changed on December 23, 2026. Until then one tab of this machine kept more than one processor core busy when the machine did nothing, two cores when it worked, and held 1.8 GB of memory, 2.3 GB after some work. Measured in Chrome on Linux on a two-core test computer, with the machine image of December 19:

| | Before | After |
| --- | --- | --- |
| Processor, machine idle | 110 % of one core | 8 % |
| Processor, a shell loop running in the machine | 192 % | 105 % |
| Memory of the tab after the start | 1,775 MB | 1,134 MB |
| Memory of the tab after eight typical tasks | 2,249 MB | 1,485 MB |
| Time for those eight tasks | 172 s | 166 s |

The eight tasks: a shell loop of 20,000 steps, a Python one-liner, `gcc` on a small program, `gdb` running it, `find` over 2,000 files, 40 MB read from the disk, `nmap` of the machine's own first 1,000 ports, 5 MB written to and read from `~/labs`.

What was changed:

- **QEMU waits.** QEMU's main loop asks the system whether a file is ready and how long it may wait (`poll`). In this toolchain (Emscripten 3.1.50) that question never waits, and every question travels from QEMU's thread to the thread of the page and back. So QEMU asked without a pause, about 1,400 times a second, and two threads of the browser were busy for a machine that did nothing. `browser-vm64/tools/patch-glue.py` changes the script that Emscripten wrote for QEMU (`out.js`), in the copy that goes on the site: QEMU's thread now sleeps on a number in the shared memory until its time is over or until something happens that can make a file ready (a write to a pipe, a key at the terminal, a frame at the network socket). It also does not ask again while nothing has changed, and a thread of QEMU that wakes the main loop no longer waits for the page's thread to take note. The file explains each of its four changes. The QEMU build itself is untouched, so the workflow does not build QEMU again.
- **The saved state leaves memory after the start.** The page writes the unpacked state, 270 MB, into QEMU's file system, and QEMU reads it once. It stayed there for as long as the tab was open. `vm64.js` now removes the file when the machine runs and hands the memory back at once.
- **A smaller buffer for translated code.** QEMU translates the machine's code and keeps the result in a buffer that it takes whole when it starts. It was 500 MB, the number in the examples of qemu-wasm. `make-state.py` now sets 128 MB (`LAB_TB_MB`). In the measurement 128 MB was as fast as 500. With 64 MB or less `gdb` and `gcc` were slower, because QEMU throws all translated code away each time the buffer is full: `gdb` on the small program took 49 to 68 seconds instead of 30.
- **Fewer disk pieces kept by the page.** `lab-disk.js` kept up to 320 unpacked pieces of 1 MB. It keeps 64 now. The machine holds what it read in its own memory, and the browser keeps the packed pieces on disk.

With these changes the 64-bit Kali, Parrot OS and the CTF Terminal ran together in one browser on the test computer with 8 GB and passed the 15 network checks between them. Before, two 64-bit machines did not fit there.

On the published site, after the workflow rebuilt the image on December 23, 2026 (image `cd67ac6ffb0b5701`), through the same test computer: the machine ran 20 seconds after the page opened, the tab held 1,122 MB after the start and 1,489 MB after the eight tasks, the idle machine used 6 % of one core, and the eight tasks took 163 seconds. The published 64-bit Kali, Parrot OS and the CTF Terminal in one browser passed 15 of 15 network checks.

**A block is compiled later.** QEMU runs a block of the machine's code in an interpreter until the block has run a set number of times, and only then compiles it to WebAssembly, one module for each block. The number was 1,500. Every module costs the browser time to make and memory to keep, and most blocks that pass 1,500 runs do not run much longer. `browser-vm64/qemu/patches/0004-wasm-backend-compile-a-block-after-8000-runs.patch` sets 8,000. Measured on December 23, 2026 with copies of the published emulator in which only this number was changed, on the published machine image:

| Number of runs before a block is compiled | The eight tasks | Of them: `gdb`, 40 MB from the disk, `nmap` | Memory of the tab after them |
| --- | --- | --- | --- |
| 300 | 168 s | 41.9 s, 35.5 s, 14.5 s | 1,580 MB |
| 1,500, as published | 164 s and 162 s | 31.9 and 31.0 s, 48.8 and 49.9 s, 21.1 and 19.8 s | 1,490 and 1,515 MB |
| 4,000 | 118 s and 99 s | 26.2 and 22.2 s, 20.2 and 12.9 s, 14.2 and 9.7 s | 1,438 and 1,496 MB |
| 8,000 | 104 s and 99 s | 25.0 and 22.9 s, 12.1 and 12.5 s, 11.3 and 10.5 s | 1,396 and 1,398 MB |

In a run of 30 minutes of the same four jobs over and over (`tshark`, `gcc`, a Python import, `nmap`), the machine with 8,000 did 41 rounds where it had done 34, and the memory of the tab stayed between 1,520 and 1,620 MB the whole time, where it had climbed to 3,071 MB before the browser freed it. One run each.

On the published sites, after the workflows had built the emulator with this patch (December 23, 2026, about 23 minutes each), the eight tasks took 113 seconds on the 64-bit Kali, where the published machine had needed 163, and 107 seconds on Parrot OS, where it had needed 182. The tab held 1,371 and 1,475 MB after them, and the test of both 64-bit machines on one network passed 15 of 15 checks.

The shell loop, which runs the same blocks for long, took 20 seconds with every number. A larger number than 8,191 could not be tried this way, because it does not fit the two bytes the number has in the compiled emulator.

Still slow: a shell loop is four to five times slower here than in the 32-bit machine. QEMU makes one module for each block and keeps at most 15,000 of them.

### Known problem: the machine can stop

During long work this machine sometimes stopped for good: no new output, the page still said Running, and the browser used no processor time. Start over brings the machine back. The folder `~/labs` survives only if Save my files was pressed, so students should press it often.

One cause is found and fixed. When the machine changed a file in `~/labs`, QEMU set the file's time the way Linux expects: a marker for "now" or "leave it" in the nanoseconds, and any value at all in the seconds. The browser toolchain (Emscripten 3.1.50) does not know the markers and reads the seconds. Sometimes they were huge, and the file got a time that no date can hold. The next look at that file raised an error on the page's own thread, in the middle of a call from QEMU. After that the page's thread answered no call from QEMU again, and everything waited. `vm64.js` now refuses such a time when it is set and when it is read. Before the fix, the COSC 332 answer key run with a progress file in `~/labs` stopped 2 times out of 2. After it, the run passed all 23 steps. On the published site the system and Python sets then ran for 58 minutes without a stop, which no earlier run of that length did.

Two other kinds of stop are not fixed. Both came in a test loop that never touches `~/labs` (`tshark`, `gcc`, a Python import and `nmap`, over and over), after 2 to 20 minutes. In one, a worker thread ended with the error `Uncaught Infinity`, which is how this toolchain signals a jump out of emulated code that nothing caught. In the other there was no error at all: the emulated processor was idle, and QEMU's main loop sat in one of the calls it sends to the page's thread about 1,400 times per second. Ruled out by test for these: memory, Python, the disk reader, the way the page's thread is woken (`Atomics.waitAsync`), and QEMU starting and ending its disk helper threads.

On December 23, 2026 the way QEMU waits was changed (see Processor and memory of the tab), and with it the second kind of stop may be gone: the main loop no longer sends those calls to the page's thread without a pause. The same test loop was run once with each version on a two-core test computer, with the machine image of December 19:

| Version | Result |
| --- | --- |
| As published until then | The machine stopped answering between 3 and 5 minutes into the loop. Ten minutes later the page's own thread still used a whole processor core, every thread of QEMU was idle, and the page answered nothing |
| With the changed QEMU script and page | 30 minutes, 34 rounds, no stop |

One run of each is a sign, not a proof. During the 30 minutes the memory of the tab went up from 1.5 GB to 3.1 GB and then, in one step, back to 1.6 GB: QEMU drops compiled modules it no longer needs, and the browser frees them only when it next cleans up. The version before held about 0.8 GB more at every point, which brings a tab close to the 4 GB that it can have.

Until those are fixed, the 32-bit machine is the one to give a class. It now runs every lab this one runs, including COSC 332.

### Warm Python

On this emulator most of the time a Python lab took was spent importing libraries. Measured on the published site on November 28, 2026: `import pandas` 1 minute 56 seconds, `import matplotlib.pyplot` 4 minutes 35 seconds, `import flask` 50 seconds.

The machine now starts a small server when it boots (`/usr/local/lib/lab/pywarm.py`). It imports pandas, numpy, matplotlib, flask and the common standard modules once, before the start-up state is saved, so they are in memory when a student opens the page. `/usr/local/bin/python3` is a small client written in C (`pyfast.c`). It passes its terminal, arguments, folder and environment to the server, which runs the program in a copy of itself (a fork) under the student's account and returns the exit status. Ctrl-C and other signals are passed on.

With it, a script that imports all four libraries starts in 2 seconds in the tab. The cost is a larger saved state: 80 MB, up from 56 MB.

The client starts the real `/usr/bin/python3` for anything the server does not handle (options other than `-c`, `-m`, `-u`, `-B` and `-q`), when the server is not running, and when `LAB_PY=cold` is set. `python` is the same command. A program that starts another Python through `sys.executable` gets a warm one too. matplotlib's font list, which takes minutes to build here, is built in the Dockerfile for both tab machines.

### Parts written for this machine

| Part | What it does |
| --- | --- |
| `docs/kali-browser64/lab-disk.js` and `browser-vm64/tools/make-disk.py` | A disk that downloads itself. QEMU sees one file. A read of a part that is not there yet fetches that piece, and the next two pieces follow in the background. A failed request is tried again up to four times |
| `docs/kali-browser64/sw.js` | The service worker that makes the page cross-origin isolated on GitHub Pages |
| `ownShare` in `docs/kali-browser64/vm64.js` | Makes the kali user the owner of everything in `~/labs`, and keeps file times valid (see Known problem) |
| `browser-vm64/rootfs/usr/bin/systemctl` | A `systemctl` in shell for a machine without systemd: start, stop, restart, reload, status, is-active, is-enabled, enable, disable. After a start it waits until the service listens on its port, so a request sent right away is answered |
| `browser-vm64/rootfs/usr/local/lib/lab/pywarm.py` and `usr/local/src/lab/pyfast.c` | Warm Python, described above |
| `rootfs/usr/local/bin/hashcat` in both machine folders | The hashcat front end for John the Ripper |
| `browser-vm64/tools/strip-wasm-debug.py` | Removes 28 MB of debug data from QEMU's file before it goes on the site: the packed file is 3.4 MB, down from 14.6 MB |
| `browser-vm64/tools/patch-glue.py` | Makes QEMU wait when it has nothing to do, in the copy of `out.js` that goes on the site (see Processor and memory of the tab). Each of its four changes replaces a piece of text that must be in the file exactly once, so a different Emscripten or xterm-pty stops the build instead of going wrong quietly |
| `browser-vm64/make-state.py` | Saves the state and tests it. It saves from a stopped machine, because one state saved from a running machine crashed in the kernel's timer code when it was loaded |
| `browser-vm64/rootfs/usr/local/sbin/lab-start` | Finishes the start in the tab. The saved machine waits for one line from the page, then sets the clock from the browser, opens `~/labs` and shows the welcome text |
| `0001-9pfs-translate-emscripten-error-codes.patch` | QEMU sent the browser toolchain's error numbers to the guest. A missing file reached Linux as "Channel number out of range", so nothing could be created in `~/labs`. The patch translates all 131 codes |
| `0002-9pfs-chmod-without-proc-on-emscripten.patch` | QEMU sets the mode of a new file through `/proc/self/fd`, which does not work in the browser. The patch uses `fchmodat` there |
| `0003-wasm-backend-widen-operands-of-32-bit-double-multiply.patch` | A fault in the part of qemu-wasm that compiles guest code to WebAssembly. A signed 32-bit multiply of a negative number reported an overflow that did not happen. The `ssh` client checks every multiply for overflow, so it stopped with Aborted on each connection. `browser-vm64/tools/mul-check.c` is the test that showed it: 2 million wrong answers in 6 million multiplies before the patch |
| `0004-wasm-backend-compile-a-block-after-8000-runs.patch` | One number: how often a block of guest code runs in the interpreter before it is compiled to a WebAssembly module. 8,000 in place of 1,500 made the eight tasks of the measurement above take about 100 seconds instead of 163 |

The window size cannot travel over a serial line. The page writes it to `~/labs/.size`, and the shell reads that file before each prompt. A new size takes effect at the next prompt.

### What was tested

On November 27, 2026, in headless Chrome against a local copy of the site:

| Item | Result |
| --- | --- |
| Start from the saved state | Passed. The machine was running 11 seconds after the page opened, with the files on the same computer |
| Service worker path | Passed with a web server that sends no isolation headers. The page registered `sw.js`, reloaded once and started |
| Terminal | Passed. Signed in as kali, size set from the page, clock set from the browser, resize applied at the next prompt |
| Files in `~/labs` | Passed: create, append, `mkdir`, `chmod`, run a program, rename, delete, and `gcc` writing its output there |
| Send a file, Get a file | Passed. Checksums matched in both directions |
| Save my files | Passed. 8 files saved, and after a reload they were back with their modes |
| COSC 332 answer key | Passed. The 7 targets went in with Send a file, and all 23 steps passed in 195 seconds: `strings`, `ltrace`, `strace`, `objdump`, `gdb`, byte patching, the `ptrace` bypasses, `upx`, `r2`, `readelf`, `yara` |
| Speed | `gdb --version` took 28 seconds the first time and 24 after that. `python3 -c pass` took 5 seconds, `gcc --version` 1 second. A shell loop runs about 10 times slower than on the 32-bit machine |
| Saved state | Passed 4 of 4 load tests after the change to save from a stopped machine |
| On the published site, headless Chrome on Linux | Passed twice on November 27, 2026. Running 16 to 17 seconds after the page opened, with the service worker step included. The COSC 332 answer key passed 23 of 23 steps in 187 seconds, with the targets sent through Send a file. During that run the page fetched 233 disk pieces, 95 MB, and waited 8.8 seconds in total for 73 of them. Send a file, Get a file, Save my files and a reload passed, and a reload took 15 seconds. `gdb --version` took 28 seconds, then 23. `python3 -c pass` took 4 seconds |
| On the published site, Chrome 158 on a Mac | Passed. Running 16 seconds after the page opened. A command ran and printed the 64-bit kernel version |
| On the published site in Edge, Firefox, Safari and on a Chromebook | Not tested |
| The GitHub Actions workflow | Passed on the first run, in 13 minutes 5 seconds: 10 minutes 34 seconds to build QEMU and 1 minute 53 seconds to build the machine image |

## Parrot OS in this tab

Parrot OS 7 (echo), 64-bit, in a browser tab. It runs on the same QEMU build as Kali in this tab, 64-bit. It has its own repository and its own site, because one GitHub Pages site may hold 1 GB.

- Repository: https://github.com/CUNY-devharsh/parrot-in-browser
- Site: https://cuny-devharsh.github.io/parrot-in-browser/

The page, the build files and the workflow all live in that repository. Its README says how the machine is built and how to rebuild it. The launcher lists the machine through the `parrot-browser64` block in `docs/config.js`. It is not assigned to a course. To suggest it for a course, add `parrot-browser64` to that course's `environments` list.

The system starts from the official `parrotsec/core` image and installs every package from Parrot's own archive. User `user`, password `parrot`, sudo without a password. It has the same lab tools as the 64-bit Kali machine, the same small init in place of systemd, no desktop and no internet. There is no 32-bit Parrot machine, because Parrot publishes no 32-bit packages.

Tested on December 4, 2026 on the published site in headless Chrome. The machine was running 11 to 14 seconds after the page opened. These worked: `lab-info`, `sudo`, Python with pandas and numpy, `gcc`, `javac` and `java` (117 seconds for both), `gdb` (48 seconds with the compile), the `hashcat` command, `systemctl start ssh`, `lab-targets` with `nmap`, and Save my files followed by a reload. The course labs were not run on it.

On December 23, 2026 it got the processor and memory changes of the 64-bit Kali (see Processor and memory of the tab), and its workflow rebuilt the image. On the published site that day: the machine ran 25 seconds after the page opened, the tab held 1,128 MB after the start and 1,386 MB after the eight tasks, the idle machine used 9 % of one processor core at first and 7 % later (110 % before), and the eight tasks took 182 seconds.

## Metasploitable 2 in this tab

The practice target: Metasploitable 2, the Linux machine that Rapid7 made weak on purpose, in a browser tab. It is the machine that the Kali and Parrot tabs can practice on. It joins the same private network between the tabs, as machine N at `10.0.0.N`.

- Repository: https://github.com/CUNY-devharsh/metasploitable-in-browser
- Site: https://cuny-devharsh.github.io/metasploitable-in-browser/

The system is the one from Rapid7's download, with no file changed or removed. Six small files are added for the terminal of the page and the `cyberchef` command. It runs on v86, the emulator of the 32-bit Kali. The page starts it from a saved moment, so it is ready a few seconds after a download of about 60 MB, and every reload starts it fresh. It asks for its address with DHCP, and its own page answers. Its README says how that works, how the site is built and what was tested.

Tested on December 19, 2026 on the published site: 16 of 16 checks in Chrome, in Edge, in Firefox and in WebKit. The CTF Terminal pinged the machine, someone signed in at its screen, and a 32-bit Kali tab pinged it, found four of its services open and loaded the start page of its web server.

It is not on the internet, and nothing outside the browser can reach it. The launcher lists it through the `metasploitable-browser` block in `docs/config.js`. It is not assigned to a course. To suggest it for a course, add `metasploitable-browser` to that course's `environments` list.

Since version 2 of that site, the page shows a terminal on a serial port of the machine in place of the screen of the emulated PC: it fills its box, keeps earlier lines to scroll back to, and goes full screen. `cyberchef` and the names of the CyberChef operations are commands in the machine too. The emulator offers a shared folder only to newer Linux kernels than the one of 2008 in this machine, so a small program in the machine carries the files of each call to the page over a second serial port. Version 2 passed 24 of 24 checks on a local build in Chrome, Edge, Firefox and WebKit on December 19, 2026 (UTC).

Since version 3 of that site (December 23, 2026) the saved moment is taken when the web servers of the machine have served their first pages, so DVWA, Mutillidae and Tomcat answer at once instead of after 30 to 120 seconds. The machine rests when nothing calls it for 30 seconds and wakes for a key or a network frame: an idle tab uses about 6 % of one processor core instead of 125 %. The page has a button for the lab browser. Tested that day on the published site: the site test of its repository 26 of 26 checks, its web applications through the published lab browser 17 of 17 checks (start page after 1.6 seconds, DVWA sign-in and a query, Mutillidae, phpMyAdmin, TWiki, Tomcat on port 8180), and the rest 6 of 6 checks (a request to the resting machine was answered after 1.2 seconds).

The tools inside the machine are from 2008. Its own `nmap` is version 4.53 and tries the ports of its 2008 list, so a scan that the machine runs on itself differs from a scan by Kali. Scan from the Kali or Parrot tab.

## Juice Shop in this tab

A web target: OWASP Juice Shop 19.2.1, a web shop that was made insecure on purpose, on a small 32-bit Debian 12 with Node.js 20, in a browser tab. It runs on v86, the emulator of the 32-bit Kali, and joins the same private network between the tabs. The shop is on port 3000 of the machine.

- Repository: https://github.com/CUNY-devharsh/juice-shop-in-browser
- Site: https://cuny-devharsh.github.io/juice-shop-in-browser/

The page, the build files, the tests and the workflow all live in that repository. Its README says how the machine is built, what was changed in Juice Shop so that it answers in time on an emulator, and what was tested. The page starts the machine from a saved moment after a download of about 50 MB, and every reload starts it fresh. A button opens the shop in the lab browser of the CTF Terminal site. The machine rests when nothing calls it.

Tested on December 23, 2026 on the published site in Chrome 159 on Linux: the site test of its repository passed 20 of 20 checks. The machine ran 4 seconds after the page opened, the first page of the shop was there after 11 seconds and its products after 16 seconds. The rest passed 6 of 6 checks, and a request to the resting machine was answered after 0.3 seconds. The shop is slower than a real web site: Node.js runs without its compiler there.

It is not on the internet, and nothing outside the browser can reach it. The launcher lists it through the `juice-shop-browser` block in `docs/config.js`. It is not assigned to a course. To suggest it for a course, add `juice-shop-browser` to that course's `environments` list.

## WebGoat in this tab

A web target with lessons: OWASP WebGoat 2023.8, a web application that was made insecure on purpose and explains each weakness before the student tries it, on a small 32-bit Debian 12 with Java 17, in a browser tab. It runs on v86, the emulator of the 32-bit Kali, and joins the same private network between the tabs. WebGoat is on port 8080 of the machine and WebWolf on port 9090.

- Repository: https://github.com/CUNY-devharsh/webgoat-in-browser
- Site: https://cuny-devharsh.github.io/webgoat-in-browser/

The page, the build files, the tests and the workflow all live in that repository. Its README says how the machine is built and why this version: 2023.8 is the last WebGoat that runs on Java 17, the newest Java that Debian 12 has for 32-bit computers. No file of WebGoat is changed. The page starts the machine from a saved moment after a download of about 95 MB, and every reload starts it fresh. A button opens WebGoat in the lab browser of the CTF Terminal site. The student registers a user with a made-up name, which exists only in that tab. The machine rests when nothing calls it.

Tested on December 23, 2026 on the published site in Chrome 159 on Linux: the site test of its repository passed 21 of 21 checks. The machine ran 5 seconds after the page opened and was on the network after 12 seconds, and the sign-in page of WebGoat was in the lab browser 2 seconds after the button. The same test passed 21 of 21 in Edge 159, Firefox and WebKit. On a local build, by hand: the start page with the menu of lessons came 66 seconds after a new user signed up, the first lesson after 27 seconds and the next one after 2. WebGoat is slower here than on a real computer, and its tab needs about 1.2 GB of memory.

It is not on the internet, and nothing outside the browser can reach it. The launcher lists it through the `webgoat-browser` block in `docs/config.js`. It is not assigned to a course. To suggest it for a course, add `webgoat-browser` to that course's `environments` list.

## ReactOS in this tab

A Windows-style machine: ReactOS 0.4.16, a free operating system that looks and works like Windows Server 2003, with its desktop, in a browser tab. It runs on v86, the emulator of the 32-bit Kali, and joins the same private network between the tabs. It is not Windows and holds no file of Windows.

- Repository: https://github.com/CUNY-devharsh/reactos-in-browser
- Site: https://cuny-devharsh.github.io/reactos-in-browser/

The page, the build files, the tests and the workflow all live in that repository. Its README says how the machine is built: the workflow downloads ReactOS, installs it unattended inside QEMU, cuts the disk into pieces and saves a moment with the desktop up. The page starts the machine from that saved moment after a download of about 25 MB and fetches a piece of the disk when the machine reads it. Every reload starts it fresh. A click on the screen gives it the mouse and the keys. Five small services are open on it for a scan from Kali or Parrot: echo, discard, daytime, quote of the day and the character generator, on ports 7, 9, 13, 17 and 19. The machine rests when nothing calls it.

Tested on December 23, 2026 on the published site in Chrome 159 on Linux: the site test of its repository passed 25 of 25 checks. The machine ran 2.5 seconds after the page opened and had the address of its tab after 18 seconds. The CTF Terminal pinged it, the five services answered, the keyboard opened and closed the Start menu, and a connection to the resting machine was answered after 21 milliseconds. The same test passed 25 of 25 in Edge 159, Firefox and WebKit. The clock of the machine stays at the moment that was saved.

It is not on the internet, and nothing outside the browser can reach it. The launcher lists it through the `reactos-browser` block in `docs/config.js`. It is not assigned to a course. To suggest it for a course, add `reactos-browser` to that course's `environments` list.

## Browsers

Tested on December 18 and 19, 2026 on Linux, on the published sites: Chrome 153, Edge 159, Firefox 159, and WebKit 27.2, which is the engine of Safari in its build for Linux. Safari itself on a Mac or a phone was not tested.

| | Chrome | Edge | Firefox | WebKit (engine of Safari) |
| --- | --- | --- | --- | --- |
| CTF Terminal | All tests pass | All tests pass | All tests pass | All tests pass |
| Kali in this tab (32-bit), with the `cyberchef` command | 21 of 21 | 21 of 21 | 21 of 21 | 21 of 21 |
| The network between the CTF Terminal, Kali 32-bit and Kali 64-bit | 15 of 15 | 15 of 15 | 15 of 15 | 14 of 15 with one complaint in the console of the 64-bit page. 15 of 15 after that page was mended |
| Kali in this tab, 64-bit | 21 of 21 | 21 of 21 | Starts and works at about half the speed. In one run of two it stopped after three and a half minutes: the browser said out of memory when the emulator made one more compiled module | Starts and works, but the memory of the browser grew by about 300 MB every ten seconds of work, from 2.6 GB to 5.5 GB in 100 seconds, where the test was stopped |
| Parrot OS in this tab | 21 of 21 | 19 of 19 in the second run. In the first run the machine stopped answering once (see Known problem above) | Not run: it is the same emulator as the 64-bit Kali | Not run: the same emulator |
| Metasploitable 2 in this tab | 16 of 16 | 16 of 16 | 16 of 16 | 16 of 16 |

After the changes of December 19 were published, the short test of the `cyberchef` command passed again in Chrome on Kali 64-bit and on Parrot OS, 19 of 19 on each, and the note for Firefox and Safari showed on both pages.

The 64-bit machines are for Chrome and Edge. Their emulator compiles each piece of the program it runs into a small WebAssembly module, many thousands of them. Chrome and Edge cope with that. Firefox ran out of room for them, and WebKit kept their memory. Their pages now say so to a visitor who comes with Firefox or Safari, and point to the 32-bit machine and the CTF Terminal, which work in all four.

## CTF Terminal

A terminal that runs in a browser tab, for capture the flag games and labs. It has a shell with the everyday Linux commands, and every operation of CyberChef 11.7.0 as a command: `from-base64`, `xor`, `magic` and 503 more, with pipes, options and help pages. With the everyday commands and its own tools for capture the flag work, such as `xortool` and `pngcheck`, it has 709 commands. It is not a machine. It is a program written for the browser, so it starts in about two seconds, and it cannot run Linux programs such as `nmap` or `gdb`.

It also joins the network of the tab machines when its `ping`, `ifconfig` or `ip` command runs. It takes a machine number as the tab machines do, their pages list it as CTF Terminal, and they can ping it. It answers ping only: a connection to it is refused at once.

It runs the `cyberchef` command of the tab machines too (see above).

Its site also has the lab browser, at `/ctf-terminal/web/`. The address bar of a browser cannot reach the network of the tabs, so this page does it: it joins the network as a machine, speaks HTTP to a lab machine over its own TCP connections and shows the pages in a frame, with links, forms, cookies and Back. It opens Juice Shop, WebGoat, DVWA and Mutillidae on Metasploitable 2, and the practice web server of a Kali or Parrot machine. No https and no WebSockets. The launcher lists it through the `lab-browser` block in `docs/config.js`.

- Repository: https://github.com/CUNY-devharsh/ctf-terminal
- Site: https://cuny-devharsh.github.io/ctf-terminal/

The page, the build script, the tests and the workflow all live in that repository. Its README says how it is built and what was tested. The launcher lists it through the `ctf-terminal` block in `docs/config.js`. It is not assigned to a course. To suggest it for a course, add `ctf-terminal` to that course's `environments` list.

## How this compares with other free ranges

Checked on December 23, 2026 on each platform's own pages, which the first column links. Free offers change, so open the link before you rely on a row. Where a page does not say something, the table says so.

| Platform | Account | Limit on free use | Where the machines run | What you practice on |
| --- | --- | --- | --- | --- |
| **The tab machines of this site** | None | None | In the student's own browser | Kali and Parrot as attackers; Metasploitable 2, Juice Shop, WebGoat and ReactOS as targets; all on one private network between the tabs |
| [TryHackMe](https://tryhackme.com/pricing) | Free account | Browser attack machine 1 hour a day; free rooms only | TryHackMe's cloud | Guided rooms with target machines |
| [Hack The Box](https://hackthebox.com/hacker/pricing) | Free account | Browser attack machine: one 2-hour session for the life of the account; 20 active machines | Hack The Box's cloud | Target machines and challenges |
| [PortSwigger Web Security Academy](https://portswigger.net/web-security) | Free account | None stated; every lab is free | PortSwigger's servers | Web application labs; no attacker machine |
| [CyLab Security Academy](https://www.cylabacademy.org/learners.html), formerly picoCTF | Free account with a verified email | None stated | Carnegie Mellon's servers, with a web shell | Capture the flag challenges |
| [pwn.college](https://pwn.college/) | Free account | None stated | A server of Arizona State University | Challenge containers with a workspace in the browser |
| [CYBER RANGES free access](https://cyberranges.com/free-access/) | Free account | None stated | The provider's range; its start guide covers VPN clients | 86 scenarios and 3 playlists listed, among them DVWA, Juice Shop and boot-to-root machines |
| [CyberDefenders trial labs](https://help.cyberdefenders.org/en/articles/9544344-cyberrange-free-trial-labs) | Account | 5 hours in total for the life of the account | The provider's cloud, shown in the browser | Blue team incident labs |
| [Cyberbit Free Edition](https://www.cyberbit.com/free-edition/) | Sign-up | Not stated | Not stated | Solo labs on malware, website hijacking and ransomware |
| [OverTheWire](https://overthewire.org/wargames/) | Not stated | Not stated | OverTheWire's servers, over SSH | Wargames from a terminal |
| [StationX Try a Lab](https://labs.stationx.net/try-a-lab) | None for lab 1; free account for labs 2 to 7 | About 5 minutes a lab | Nowhere: a scripted terminal that simulates the commands | A short guided walk |
| [RansomLeak Learning](https://ransomleak.com/learning/) | None | None | Nowhere: 3D decision exercises, no machines | 405 awareness and security exercises |

**What is different here.** Every other row with real machines runs them on somebody's servers. Servers cost money, so the provider asks for an account and, in most cases, caps the free time. The tab machines run on the student's own computer inside the browser, so there is nothing to ration: no account, no clock, no VPN, and a whole class can start at the same minute. Attacker and targets sit on one network between the tabs, and nothing on it can reach the internet. The two rows that say no account is needed, StationX lab 1 and RansomLeak, do not run machines.

**What the others have that this site does not.** Guided lessons with tasks that check themselves, scores and saved progress, an instructor view of a class, machines at full speed, real Windows targets, blue team labs, and far more content. A tab machine is slower than a cloud machine and needs memory on the student's computer: plan for a computer with 8 GB for an attacker and a target. This site fits a class period where every student must be working within a minute and nobody may be locked out by a time cap. The platforms above fit graded homework, long self-study and competitions. They go well together.

Sources of the limits quoted above: TryHackMe, [The AttackBox Explained](https://help.tryhackme.com/en/articles/6721845-the-attackbox-explained); Hack The Box, [Introduction to Pwnbox](https://help.hackthebox.com/en/articles/5185608-introduction-to-pwnbox); pwn.college, Nelson and Shoshitaishvili, [DOJO: Applied Cybersecurity Education in the Browser](https://doi.org/10.1145/3626252.3630836), SIGCSE 2024.

## Publish the site (one time)

1. Create a public repository on GitHub and push these files to the `main` branch.
2. In the repository, open Settings, then Pages.
3. Under Build and deployment, set Source to Deploy from a branch. Choose branch `main` and folder `/docs`. Save.
4. After a minute the site is at `https://OWNER.github.io/REPO/`.

The page reads the owner and repository name from its own address, so the launch links need no editing. For a custom domain, set `owner` and `repo` in `docs/config.js`.

The repository must stay public. Students cannot create codespaces from a private repository they cannot read.

## Test before you share the link

Run each machine once from the published site with your own account at the start of each term. A personal account runs two machines at once, so test them in turn.

1. Kali Linux terminal. Run `lab-info`, then `sudo nmap -sS -p 80 127.0.0.1`.
2. Kali Linux desktop. Wait for the desktop tab, open a terminal and Firefox.
3. Windows Server 2019. Watch the viewer tab until the Windows desktop appears. Note how long it takes and write that into `docs/config.js`.
4. Stop one machine, start it again, and check that it comes back.
5. Delete the test machines at https://github.com/codespaces.

Windows Server 2019 passed this test and shows no tag. Windows Server 2022 and 2025 are marked Beta on the site until you test them. After a machine passes, change its `status` from `"beta"` to `"ready"` in `docs/config.js`.

## What was tested

In real codespaces on November 20, 2026, with the CUNY-devharsh account, all on 2 cores:

| Item | Result |
| --- | --- |
| Launch links on the published site | Passed. The Kali terminal, Kali desktop and Windows Server 2019 links each created the right machine. The 2022 and 2025 links open the right setup page |
| Kali Linux terminal, first start | Passed twice, in 3 minutes 45 seconds and 3 minutes 35 seconds. Kali 2026.3, `lab-info`, `sudo nmap -sS` |
| Kali Linux desktop, first start | Passed in 7 minutes 3 seconds. Desktop on port 6080, terminal and nmap inside the desktop |
| Kali Linux desktop after stop and start | Passed. Ready again in about 1 minute. The desktop restarted by itself |
| VPN tunnel device in Kali | Passed. `/dev/net/tun` is present and OpenVPN 2.7.8 created a tunnel device |
| Windows Server 2019, first start | Passed in about 22 minutes. KVM present, 5.65 GB download from Microsoft, desktop reached with no input |
| Windows Server 2019 after stop and start | Passed. Desktop back in 2 minutes 39 seconds with no reinstall |
| Fixes for the problems these tests found | Passed after a full rebuild of the desktop machine and on a new terminal machine: zsh in desktop terminals, the lab banner in every terminal, no Kali setup notice, no notice about port 5901 |
| Windows Server 2022 and 2025 | Not tested. They use the same files as 2019 with a different version number |
| TryHackMe connection with a real `.ovpn` file | Not tested. It needs a TryHackMe account |

In the build sandbox before publishing:

| Item | Result |
| --- | --- |
| Kali terminal image builds from scratch | Passed. About 3 minutes on a 2 core machine |
| Kali desktop image builds from scratch | Passed. About 5 minutes total on a 2 core machine |
| Both Kali dev containers start through the Dev Containers CLI | Passed, including sudo, raw socket scans, packet capture, hashcat on CPU |
| Kali desktop through the noVNC web client in Chrome | Passed. The screenshot on the site is from this test |
| Kali desktop after stop and start, and `start-desktop --restart` | Passed |
| Windows dev container files parse and the compose file matches upstream | Passed |
| Windows container starts and requests the Server 2019 evaluation ISO from Microsoft | Passed up to the download, which the build sandbox blocked |
| Launcher site in Chrome at desktop and phone widths | Passed. No console errors, no sideways scrolling |
| Launch links opened on github.com | Passed. Each link opens the Create codespace page with the right dev container |

## Change things

| To change | Edit |
| --- | --- |
| Courses, machine text, Beta tags | `docs/config.js` |
| Page wording outside the machine list | `docs/index.html` |
| Colors and layout | `docs/styles.css` |
| Kali tools installed by default | The package list in `.devcontainer/kali/Dockerfile` |
| Optional tool sets shown by `lab-install` | `.devcontainer/kali/scripts/lab-install` |
| Kali time zone | `LAB_TZ` in `.devcontainer/kali/Dockerfile` |
| Hide the Copilot chat panel in the Kali editor page | Add `"chat.disableAIFeatures": true` to `settings` in both Kali dev container files. Tested on a real machine: the panel closes |
| Windows memory, cores, disk, account | The `environment` list in `.devcontainer/windows/compose.yml`. See the dockur/windows readme for `USERNAME`, `PASSWORD`, `DISK2_SIZE` and others |

To add a course, copy a block in the `courses` list in `docs/config.js` and set its code, title and machines.

A change to anything under `.devcontainer/` reaches only new machines. Students with an existing machine keep the old one until they delete it or rebuild it.

## Costs and limits

- Each student uses their own allowance. A free personal account gets 120 core hours and 15 GB of storage a month: 60 hours on 2 cores or 30 hours on 4 cores. Verified students and verified teachers get 180 core hours and 20 GB through GitHub Education.
- GitHub Classroom was retired on August 28, 2026, and its shared class allowance ended with it. There is no class-wide pool to draw on.
- A personal account ran two machines at once in testing. GitHub refused a third until one stopped.
- Storage is billed for as long as a machine exists, running or stopped. GitHub listed the test machines at 15 GB for Windows Server 2019, 4.1 GB for the Kali desktop and 2.6 GB for the Kali terminal. A Windows machine kept for a full month uses the whole free 15 GB. Ask students to delete Windows machines after each lab.
- Nothing is billed to you for student machines. Your own test machines use your own allowance.
- With no payment method on an account, GitHub blocks Codespaces when the allowance runs out and does not charge.
- A machine stops after 30 minutes without activity and is deleted after 30 days without use. These are GitHub's defaults.
- Codespaces machines of this size have a 32 GB disk. Windows uses most of it. Server 2019 is the smallest. Server 2025 is the most likely to run out of space.
- Windows Server is the evaluation edition and expires 180 days after install. Each new machine installs fresh, so this rarely matters.
- In a test run, when the Microsoft download failed, the dockur/windows container tried third party mirrors next. In a codespace the Microsoft download is the first choice.
- Kali runs in a container and shares the host kernel. Wi-Fi, USB and kernel module tools do not work.
- Hyper-V labs (MAC 233 week 9) most likely will not run. The Windows machine is already a virtual machine inside a virtual machine.
- Kali Rolling changes every week. If a package is renamed, the Kali build fails for new machines until the package list is fixed. Launch a new Kali machine at the start of each term to check.

## Check the rules before a full class uses it

GitHub's terms for Codespaces (version effective August 27, 2026) do not allow activity unrelated to developing or testing the software project in the repository where the codespace starts. They also forbid using GitHub's servers to disrupt systems or to gain unauthorized access. GitHub may restrict Codespaces for an account, or disable a repository that was made to break these terms.

Course lab machines are a gray area under the first rule. Before a full class depends on this site:

1. Ask GitHub Education support whether this use is allowed, and link this repository in the request.
2. Keep a fallback for every lab: the TryHackMe in-browser machine or the lab computers on campus.
3. Keep the rule on the site and in START-HERE.md: students attack only assigned targets, never GitHub or other sites on the internet.

Terms: https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features

## Optional: faster first start

Codespaces prebuilds can cut the Kali first start to about a minute. Set them up in the repository under Settings, then Codespaces. Prebuilds use your own storage allowance, so they are off by default.

## Course labs on these machines

On November 26, 2026 the lab handouts in the instructor's course folders were read and their steps were run in a local container built from `.devcontainer/kali/Dockerfile`, the image the Kali cloud machines use. The test scripts ran each command and compared the output with the answer keys.

| Course | Labs | Machine | Result |
| --- | --- | --- | --- |
| MAC 237, 246, 247 (LaGuardia) | 36 classroom Python labs | Any Kali machine, including Kali in this tab | All 36 solutions pass their self-checks on a Kali cloud image and in Kali in this tab on the published site, where a course's 12 labs took 8 to 40 seconds. All 36 student starters run |
| MAC 237, 246, 247 | 12 graded labs: system and network steps | Kali terminal or desktop | 37 of 39 checked steps pass: `systemctl` for ssh and Apache, `sshd -T`, users and password aging, `nft`, `iptables`, `tshark` capture and the evidence captures, `nmap -sV`, `gcc`, OpenSSL keys and certificates, Apache with TLS, `gpg`, pandas and flask, `apt`. See the two notes below |
| MAC 247 | 8 graded Python scripts | Any Kali cloud machine | All 8 run to the end |
| MAC 237, 246, 247 | 14 notebooks | Google Colab, or `python3` on Kali | 12 run to the end. 2 stop at a check that asks the student to fill in fields, as designed |
| COSC 332 (Bowie State) | 4 graded labs, 7 targets | Kali terminal or desktop, or either tab machine | All 23 answer-key steps pass on the cloud image: `strings`, `ltrace`, `strace`, `objdump`, `gdb`, byte patching, the `ptrace` bypasses, `upx`. They also pass in Kali in this tab, 64-bit, where the whole key took 195 seconds. In the 32-bit Kali in this tab all 23 pass through the lab runner, in about 150 seconds on the published site |
| COSC 435, 442 | Lab 1 scanning, Lab 2 certificates, Lab 3 access control | Kali desktop with a target | `nmap` against 192.168.56.101, the OpenSSL and Apache steps and the user and group steps pass. Maltego needs `lab-install osint` and its own account. FreeRADIUS installs; its start was checked only with the IPv6 listener removed, because the test computer has no IPv6 |
| COSC 435, 442 | Lab 4 firewall and intrusion detection | Kali desktop with a target | Snort installs and DVWA is on the target. pfSense is a separate operating system and is not included |
| COSC 489 | Lab 2 web attacks, Lab 3 Metasploit, Lab 4 passwords | Kali desktop with a target | The DVWA SQL injection and `sqlmap` steps pass. `vsftpd_234_backdoor` gives a root session on the target. `john`, `hashcat`, `hashid` and `hydra` pass. `aircrack-ng` is installed; the course capture files were not tested. In the tab machines `hashcat` is the John the Ripper front end: the word list attack and `--show` work there, the lab's 8-character mask and the Wi-Fi attack do not finish |
| COSC 489 | Lab 1 open source intelligence | Any Kali cloud machine | `whois` and `dig` pass. theHarvester and recon-ng come with `lab-install osint` and were not run |
| COSC 112, 113 | Java exercises | Any Kali machine | On a cloud machine run `lab-install java` first. Both tab machines have `javac` and `java` (see The Java kit in both tab machines). A generics class compiles and runs on each |
| COSC 330, 414 | C and C++ programs | Any Kali machine | `gcc` and `g++` build and run, including `fork`, on the cloud image and in both tab machines |
| MAC 233 | 11 in-class labs, 4 lab projects | Not covered | The labs need two Windows servers on one private network, snapshots and Hyper-V. Each Windows machine here is a single server |

Not covered by these tests: anything inside a real codespace (the tests ran in a local container), Ghidra and edb (they need the desktop), Burp Suite, and the hosted CompTIA labs for COSC 435, which run on the vendor's own site.

Two things differ from an older Kali lab computer:

- `sshd -T` in OpenSSH 10.6 prints setting names with capital letters, for example `PermitRootLogin`. A handout that filters with `grep -E "^(permitrootlogin|passwordauthentication)"` finds nothing. Use `grep -iE`.
- Kali no longer has a `pev` package. The same tools are in `readpe`, which is installed. Kali has no `gh` package either, so `gh` is installed from GitHub's own package source.

The COSC 332 targets are 64-bit programs. They run on the Kali cloud machines and in both tab machines: directly in Kali in this tab, 64-bit, and through the lab runner in the 32-bit one. Ghidra and edb need a desktop, so those two steps stay on the Kali desktop.

### The two tab machines, lab by lab

The same lab pack ran in both tab machines in headless Chrome, on the published site, on November 28, 2026, after these changes. Times are for the whole set on an emulated processor. The 64-bit Java and C times are from the day before. The whole pack took 24 minutes on the 32-bit machine. On the 64-bit machine the system and Python sets alone took 58 minutes.

| Labs | Kali in this tab (32-bit) | Kali in this tab, 64-bit |
| --- | --- | --- |
| COSC 332 answer key, 23 steps | 23 pass in 155 seconds | 23 pass in 267 seconds, with a progress file written to `~/labs` every 20 seconds |
| MAC 237, 246, 247: 36 Python solutions, 36 starters, 8 graded scripts, 14 notebooks | All pass in 475 seconds. 2 notebooks stop at a fill-in check, as designed | All 36 solutions pass and all 36 starters run. 7 of 8 graded scripts end; `MAC247_LAB3_S11_Crypto_Requirements.py` did not end within the test's 3 minutes. 9 notebooks run to the end and 2 stop at the fill-in check. The other 3 were not run, because the test's 4 minute limit for one notebook ended the run. 26 minutes for the set |
| MAC 237, 246, 247: 39 system and network steps | 37 pass in 10 minutes. `gh`, `whois` and `dig` need the internet | 36 pass in 32 minutes. `gh`, `whois` and `dig` need the internet. The `tshark` capture step failed on the published site: on this slow machine its 8 second capture ended before the request was sent. It passed on a local copy |
| COSC 112, 113: compile and run a Java generics class | `javac` 75 seconds, `java` 8 seconds | `javac` 80 to 143 seconds, `java` 21 seconds |
| COSC 330, 414: C with file output, C++ with `fork` | `gcc` 15 seconds, `g++` 79 seconds | `gcc` 29 seconds, `g++` 204 seconds |
| COSC 489 Lab 4: `john`, `hashid`, `aircrack-ng`, `hashcat` word list attack | Pass in the tab, with `hashcat` as the John the Ripper front end | Pass in the tab, with `hashcat` as the John the Ripper front end |

What a browser tab cannot do, on either machine:

- Steps that need the internet: `git push`, `gh`, `apt`, `whois`, `dig`, and the open source intelligence lab. The tab machines have no network outside themselves.
- Metasploit, Burp Suite, Maltego, Ghidra and edb. They need a desktop, gigabytes of files, or both.
- A second machine to attack other than the SSH and web servers that `lab-targets` starts. Metasploitable 2, DVWA and pfSense are on the Kali desktop with a target, or outside this project.
- hashcat at graphics card speed (see The hashcat command in the tab machines).
- `tshark` starts in about 2 minutes in the 64-bit machine. `tcpdump` starts in seconds there.
- The MAC 233 Windows labs.

### What the Kali machines add for these labs

- `systemctl` works. A dev container has no systemd, so the image carries [docker-systemctl-replacement](https://github.com/gdraheim/docker-systemctl-replacement), a script that reads the same unit files and starts the service itself. `sudo systemctl start ssh`, `restart`, `disable --now`, `is-active` and `is-enabled` were checked.
- Debuggers work. The machines start with `SYS_PTRACE` and without the default system call filter, so `gdb` can turn off address randomization.
- Installed for the labs: `strace`, `ltrace`, `upx`, `radare2`, `readpe`, `yara`, `hexedit`, `patchelf`, an SSH server, `at`, `g++`, `gh`, `aircrack-ng`, `hcxtools`, and the Python packages pandas, numpy, matplotlib and flask.
- New tool sets: `lab-install reverse` (Ghidra, edb, GEF and the Kali reverse engineering set), `lab-install java`, `lab-install osint`.
- Kali Linux desktop with a target starts a second container, Metasploitable 2, at 192.168.56.101, the address the handouts use. It also serves DVWA at `http://192.168.56.101/dvwa/`. The target is pinned by its image digest and no port of it is forwarded.

## Files

```
.devcontainer/
  devcontainer.json            Kali terminal (default)
  kali/Dockerfile              Kali image, targets: terminal and desktop
  kali/scripts/                lab-info, lab-install, start-desktop and helpers
  kali/desktop-config/         XFCE settings for the browser desktop
  kali-desktop/                Kali desktop dev container
  kali-targets/                Kali desktop plus the Metasploitable 2 target
  windows/compose.yml          Windows container, shared by the three versions
  windows-server-2019/         Dev container, VERSION 2019
  windows-server-2022/         Dev container, VERSION 2022
  windows-server-2025/         Dev container, VERSION 2025
docs/                          The GitHub Pages site
docs/kali-browser/             Page for Kali in this tab (the image files are built, not stored)
browser-vm/                    Build files for the machine that runs in the browser
browser-vm/x64/                Patch for the x86-64 lab runner of that machine
docs/kali-browser64/           Page for Kali in this tab, 64-bit. Published by the repository cyber-labs-kali64
browser-vm64/                  Build files for the 64-bit machine, with the QEMU build in qemu/
.github/workflows/pages.yml    Builds the 32-bit machine and publishes this site
.github/workflows/kali-image.yml  Builds the Kali cloud image and runs lab steps in it on every change
labs/                          Empty folder for student work inside a Kali machine
START-HERE.md                  Student quick guide, opens inside Kali machines
LICENSE                        GNU General Public License, version 2
CITATION.cff                   How to cite this repository, and the work it builds on
THIRD-PARTY-NOTICES.md         Software by other people in the machines and on the sites, with licenses
```

## Credits

- Kali Linux images by the Kali team: https://www.kali.org/docs/containers/official-kalilinux-docker-images/
- Windows in a container by the dockur/windows project (MIT license): https://github.com/dockur/windows
- Browser desktop by noVNC and TigerVNC.
- systemctl in the Kali containers by docker-systemctl-replacement, Guido U. Draheim (EUPL license): https://github.com/gdraheim/docker-systemctl-replacement
- Practice target: Metasploitable 2 by Rapid7, from the `tleemcjr/metasploitable2` image on Docker Hub. DVWA is the Damn Vulnerable Web Application project.
- Kali in this tab runs on v86 by Fabian Hemmer and contributors (BSD 2-Clause license): https://github.com/copy/v86
- Its BIOS files are SeaBIOS and the VGA BIOS that SeaBIOS builds (LGPL version 3). Its terminal is xterm.js (MIT license). Its kernel is from Debian 12 (GPL version 2).
- Kali in this tab, 64-bit runs on QEMU (GPL version 2), in the WebAssembly version by Kohei Tokunaga: https://github.com/ktock/qemu-wasm. The build script and our four patches are in `browser-vm64/qemu/`. The site serves the license and a note naming the source beside the program, in `kali-browser64/qemu/`.
- Its terminal is xterm.js with xterm-pty, and fflate unpacks the disk pieces (all MIT license). Its kernel is the Kali kernel (GPL version 2).

The full list, with the maker and the license of each piece, is in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Kali Linux is a trademark of OffSec. Windows Server is a trademark of Microsoft. GitHub and Codespaces are trademarks of GitHub. This project is a course resource. It is not an official website of LaGuardia Community College or CUNY, and it is not affiliated with or endorsed by OffSec, Microsoft or GitHub.

## License

Copyright (C) 2026 Devharsh Trivedi

This program is free software; you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation; either version 2 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

The full text is in [LICENSE](LICENSE). The short name of this license is `GPL-2.0-or-later`.

This license covers the files written for this project. The machines and the published site also contain software by other people, under their own licenses. [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) lists it.

## How to cite

Press Cite this repository on the GitHub page of this repository. GitHub builds the citation from [CITATION.cff](CITATION.cff). That file also lists the work this project builds on.

In plain text:

Devharsh Trivedi. Cyber Labs: Kali Linux, Parrot OS and Windows Server lab machines in a browser tab. 2026. https://github.com/CUNY-devharsh/cyber-labs
