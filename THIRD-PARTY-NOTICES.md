# Third-party software

The files written for this project are under the GNU General Public License, version 2 or later. See [LICENSE](LICENSE).

The machines this repository builds, and the sites it publishes, also contain software by other people. This file names that software, who made it, and its license. Each entry was checked against the project's own license file or website on December 4, 2026.

## Kali in this tab (32-bit): what the site hands to a visitor

| Software | Used for | By | License | Source |
| --- | --- | --- | --- | --- |
| v86 0.5.476 | Emulator of Kali in this tab (32-bit) | The v86 contributors | BSD 2-Clause | https://github.com/copy/v86 |
| SeaBIOS and the VGA BIOS it builds (`seabios.bin`, `vgabios.bin`, taken from the v86 repository) | Firmware of the 32-bit machine | The SeaBIOS project | LGPL version 3 | https://www.seabios.org/ |
| xterm.js 6.0.0 and its fit addon 0.11.0 | Terminal on the machine page | The xterm.js authors, SourceLair Private Company, Christopher Jeffrey | MIT | https://github.com/xtermjs/xterm.js |

The site serves the license texts beside the programs: `kali-browser/v86/LICENSE-v86.txt`, `kali-browser/v86/LICENSE-bios.txt` and `kali-browser/xterm/LICENSE-xterm.txt`.

## Kali in this tab, 64-bit: what the site hands to a visitor

This machine is built from `browser-vm64/` and published by the repository `cyber-labs-kali64`.

| Software | Used for | By | License | Source |
| --- | --- | --- | --- | --- |
| QEMU 8.2.0 in its WebAssembly port, QEMU Wasm (commit `0ef7b4e`), with the patches in `browser-vm64/qemu/patches/` | Emulator of the 64-bit machine | Fabrice Bellard and the QEMU team. WebAssembly port by Kohei Tokunaga | GPL version 2. Some files carry other licenses that are compatible with it | https://github.com/ktock/qemu-wasm and https://www.qemu.org/ |
| GLib 2.75.0 | Library built into QEMU | The GNOME project | LGPL version 2.1 or later | https://gitlab.gnome.org/GNOME/glib |
| pixman 0.42.2 | Library built into QEMU | The pixman project. Its COPYING file lists the copyright holders | MIT | https://gitlab.freedesktop.org/pixman/pixman |
| zlib 1.3.1 | Library built into QEMU | Jean-loup Gailly and Mark Adler | zlib license | https://github.com/madler/zlib |
| libffi (commit `adbcf2b`) | Library built into QEMU | Anthony Green, Red Hat, Inc and others | MIT | https://github.com/libffi/libffi |
| Emscripten 3.1.50 | Compiler. Its runtime is part of the QEMU build | The Emscripten authors | MIT and University of Illinois/NCSA | https://github.com/emscripten-core/emscripten |
| Firmware files that come with QEMU: `bios-256k.bin` (SeaBIOS), `vgabios-stdvga.bin` (VGA BIOS), `kvmvapic.bin` and `linuxboot_dma.bin` (QEMU option ROMs) | Firmware of the 64-bit machine | The SeaBIOS project, the VGA BIOS project, Red Hat, Inc. | SeaBIOS: LGPL version 3. VGA BIOS: LGPL. Option ROMs: GPL version 2 or later | https://www.seabios.org/ and https://www.qemu.org/ |
| xterm.js 6.0.0 and its fit addon 0.11.0 | Terminal on the machine page | The xterm.js authors, SourceLair Private Company, Christopher Jeffrey | MIT | https://github.com/xtermjs/xterm.js |
| xterm-pty 0.10.1 | Connects the terminal to QEMU | Yusuke Endoh | MIT | https://github.com/mame/xterm-pty |
| fflate 0.8.3 | Unpacks the downloaded machine files | Arjun Barrett | MIT | https://github.com/101arrowz/fflate |

The site serves the license texts beside the programs: `qemu/LICENSE-qemu.txt`, `xterm/LICENSE-xterm.txt`, `xterm-pty/LICENSE-xterm-pty.txt` and `fflate/LICENSE-fflate.txt`. The file `qemu/SOURCE.txt` names the exact QEMU source that was built.

## The QEMU patches

The three patches in `browser-vm64/qemu/patches/` change QEMU source files. The lines a patch quotes from QEMU stay under the license of the file they come from: `hw/9pfs/9p-local.c` is under GPL version 2, `hw/9pfs/9p-util.h` is under GPL version 2 or later, and `tcg/wasm32/tcg-target.c.inc` is under the MIT license.

The patch in `browser-vm/x64/qemu-lab.patch` changes QEMU 9.2.4, which runs 64-bit programs inside the 32-bit machine. The files it changes in `linux-user/` are under GPL version 2 or later, and `gdbstub/gdbstub.c` is under LGPL version 2 or later.

## Software inside the two tab machines

Both machines hold Kali Linux (rolling) packages, installed from the official image and package archive of Kali Linux (https://www.kali.org/). The build removes some files to save space and adds the helper scripts in `browser-vm/rootfs/` and `browser-vm64/rootfs/`. A few of those scripts stand in for a packaged command. Each package keeps its own license. Inside the machine the license of a package is in `/usr/share/doc/PACKAGE/copyright`. The source of every package is in the same archive.

The Java kit in `/opt/lab-jdk` is a reduced copy of the OpenJDK package of the same system, made with OpenJDK's own `jlink` tool. OpenJDK is under GPL version 2 with the Classpath Exception. Its license files are in `/opt/lab-jdk/legal/`.

The 32-bit machine runs the Linux kernel of Debian 12 (https://www.debian.org/). The 64-bit machine runs the Kali kernel. The Linux kernel is under GPL version 2. The 32-bit machine also holds QEMU 9.2.4 in user mode (GPL version 2), built with the patch named above.

## The cloud machines

These run in GitHub Codespaces. The student's codespace builds or downloads them.

| Software | Used for | By | License | Source |
| --- | --- | --- | --- | --- |
| Kali Linux (rolling), the `kalilinux/kali-rolling` image | The Kali terminal and desktop machines | Kali Linux, made by OffSec, and the authors of each package | Each package has its own license | https://www.kali.org/docs/containers/official-kalilinux-docker-images/ |
| docker-systemctl-replacement 1.7.1097 (`systemctl3.py`) | `systemctl` in the Kali cloud machines | Guido U. Draheim | EUPL | https://github.com/gdraheim/docker-systemctl-replacement |
| noVNC (Kali package) | Shows the Kali desktop in the browser | The noVNC authors | MPL 2.0 for the core library. Its LICENSE.txt names the licenses of the other files | https://github.com/novnc/noVNC |
| TigerVNC (Kali package) | Desktop server behind noVNC | The TigerVNC project | GPL version 2 | https://github.com/TigerVNC/tigervnc |
| GitHub CLI (package from cli.github.com) | The `gh` command in the Kali cloud machines | GitHub Inc. | MIT | https://github.com/cli/cli |
| dockur/windows | Runs Windows Server in a container | The dockur/windows project | MIT | https://github.com/dockur/windows |
| Metasploitable 2, the `tleemcjr/metasploitable2` image on Docker Hub | Practice target of the Kali desktop with a target | Rapid7 | A machine that is vulnerable on purpose. It holds many programs, each with its own license. One of them is DVWA, the Damn Vulnerable Web Application (GPL version 3) | https://docs.rapid7.com/metasploit/metasploitable-2/ |

This repository holds no part of Windows. The Windows machines download an evaluation copy of Windows Server from Microsoft when they first start. Each person who uses one must follow Microsoft's license terms.

This repository holds no part of Metasploitable 2 either. The machine downloads the image when it starts.

## Names

Kali Linux is a trademark of OffSec. Windows Server is a trademark of Microsoft. GitHub and Codespaces are trademarks of GitHub. QEMU is a trademark of Fabrice Bellard. This project is a course resource. It is not an official website of LaGuardia Community College or CUNY, and it is not affiliated with or endorsed by OffSec, Microsoft, GitHub or the QEMU project.
