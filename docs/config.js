/*
  Site settings. Edit this file to change courses, machines and wording.
  Nothing else needs to change for routine updates.
*/
window.LAB_CONFIG = {
  siteName: "Cyber Labs",
  college: "LaGuardia Community College",
  maintainer: "Devharsh Trivedi, MEC Department, LaGuardia Community College (CUNY)",

  /*
    Where the dev container files live. Leave both empty when the site is
    served from GitHub Pages: the page reads the owner and repository from its
    own address (OWNER.github.io/REPO). Fill them in only for a custom domain.
  */
  owner: "",
  repo: "",

  /*
    Codespaces machine names: basicLinux32gb is 2 cores, standardLinux32gb is 4 cores.
    Every new machine starts on the smallest size. The machine field of each
    environment below only sets the label shown on the page.
  */
  machines: {
    basicLinux32gb: { cores: 2, label: "2 cores, 8 GB memory" },
    standardLinux32gb: { cores: 4, label: "4 cores, 16 GB memory" }
  },

  /* Monthly Codespaces allowance in core hours: free personal account, and verified student. */
  freeCoreHours: 120,
  studentCoreHours: 180,

  /*
    status: "ready" shows no tag. "beta" shows a Beta tag that asks students to
    report problems. Switch a machine to "ready" after you have tested it.
  */
  environments: [
    {
      /* Runs inside the browser on the v86 emulator. No Codespaces involved.
         The page is docs/kali-browser/ and the image is built by browser-vm/. */
      id: "kali-browser",
      family: "kali",
      name: "Kali in this tab",
      summary: "A real Linux kernel and the Kali command line tools, running inside your browser, with Python, C, C++ and Java. It also runs and debugs 64-bit Linux programs through a built-in runner. No account, no time limit, nothing to install.",
      page: "kali-browser/",
      buttonText: "Open Kali in this tab",
      machineLabel: "Runs on your own computer, 32-bit",
      firstStart: "Starts in a few seconds after a 20 MB download.",
      signIn: "User kali, password kali",
      opens: "A Kali terminal opens in the page.",
      tip: "No internet and no desktop. Lab machines open in tabs of the same browser reach each other over a private network. Slower than a cloud machine.",
      status: "beta"
    },
    {
      /* Runs inside the browser on QEMU compiled to WebAssembly. No Codespaces
         involved. The page is docs/kali-browser64/ and the image is built from
         browser-vm64/. Both are published on their own site by the repository
         cyber-labs-kali64, because one Pages site may hold 1 GB. */
      id: "kali-browser64",
      family: "kali",
      name: "Kali in this tab, 64-bit",
      summary: "A real 64-bit Linux kernel and the Kali lab tools, running inside your browser. It runs 64-bit programs directly, and Python starts with pandas, numpy and matplotlib already loaded. No account, no time limit, nothing to install.",
      page: "/cyber-labs-kali64/",
      buttonText: "Open the 64-bit Kali in this tab",
      machineLabel: "Runs on your own computer, 64-bit",
      firstStart: "Starts in about 20 seconds on a fast connection. It downloads about 85 MB first. It can stop responding during long, heavy work: press Save my files often, and use the 32-bit machine unless a lab needs this one.",
      signIn: "User kali, password kali",
      opens: "A Kali terminal opens in the page.",
      tip: "No internet and no desktop. Lab machines open in tabs of the same browser reach each other over a private network. About ten times slower than the 32-bit machine, so use it when a lab needs 64-bit programs.",
      status: "beta"
    },
    {
      /* Runs inside the browser on the same QEMU build as the 64-bit Kali
         machine. The page and the build files live in their own repository,
         CUNY-devharsh/parrot-in-browser, which publishes its own site. */
      id: "parrot-browser64",
      family: "parrot",
      name: "Parrot OS in this tab",
      summary: "Parrot OS 7 on a real 64-bit Linux kernel, running inside your browser, with the Parrot command line tools, Python, C, C++ and Java. No account, no time limit, nothing to install.",
      page: "/parrot-in-browser/",
      buttonText: "Open Parrot OS in this tab",
      machineLabel: "Runs on your own computer, 64-bit",
      firstStart: "Starts in about 15 seconds on a fast connection. It downloads about 82 MB first. It can stop responding during long, heavy work: press Save my files often.",
      signIn: "User user, password parrot",
      opens: "A Parrot terminal opens in the page.",
      tip: "No internet and no desktop. Lab machines open in tabs of the same browser reach each other over a private network. It runs on the same emulator as the 64-bit Kali machine, so it is as slow.",
      status: "beta"
    },
    {
      /* The practice target: Metasploitable 2 by Rapid7 with its unchanged
         system, on the v86 emulator. The page and the build live in their own
         repository, CUNY-devharsh/metasploitable-in-browser, which publishes
         its own site. */
      id: "metasploitable-browser",
      family: "target",
      name: "Metasploitable 2 in this tab",
      summary: "The practice target by Rapid7: a Linux machine that was made weak on purpose. It runs inside your browser, and a Kali or Parrot tab in the same browser reaches it over the private network of the tabs. No account, no time limit, nothing to install.",
      page: "/metasploitable-in-browser/",
      buttonText: "Open Metasploitable 2 in this tab",
      machineLabel: "Runs on your own computer",
      firstStart: "Ready a few seconds after a download of about 60 MB.",
      signIn: "User msfadmin, password msfadmin",
      opens: "A terminal of the machine opens in the page. Its address on the lab network is under the terminal.",
      tip: "Open it beside a Kali or Parrot machine in the same browser. The lab browser opens its web pages, DVWA and Mutillidae among them. It is not on the internet, and every reload starts it fresh.",
      status: "beta"
    },
    {
      /* A web target: OWASP Juice Shop on a small 32-bit Debian, on the v86
         emulator. The page and the build live in their own repository,
         CUNY-devharsh/juice-shop-in-browser, which publishes its own site. */
      id: "juice-shop-browser",
      family: "target",
      name: "Juice Shop in this tab",
      summary: "OWASP Juice Shop: a web shop that was made insecure on purpose, with a score board of challenges. It runs inside your browser. The lab browser shows the shop, and a Kali or Parrot tab in the same browser reaches it over the private network of the tabs. No account, no time limit, nothing to install.",
      page: "/juice-shop-in-browser/",
      buttonText: "Open Juice Shop in this tab",
      machineLabel: "Runs on your own computer",
      firstStart: "Ready a few seconds after a download of about 50 MB.",
      opens: "A terminal of the machine opens in the page, and a button opens the shop in the lab browser. The address of the shop is under the terminal.",
      tip: "The shop is on port 3000 of the machine. It is slower than a real web site. It is not on the internet, and every reload starts it fresh.",
      status: "beta"
    },
    {
      /* A web target: OWASP WebGoat on a small 32-bit Debian with Java 17, on
         the v86 emulator. The page and the build live in their own repository,
         CUNY-devharsh/webgoat-in-browser, which publishes its own site. */
      id: "webgoat-browser",
      family: "target",
      name: "WebGoat in this tab",
      summary: "OWASP WebGoat: a web application that was made insecure on purpose, with lessons that explain a weakness and let you try it. It runs inside your browser. The lab browser shows WebGoat, and a Kali or Parrot tab in the same browser reaches it over the private network of the tabs. No account, no time limit, nothing to install.",
      page: "/webgoat-in-browser/",
      buttonText: "Open WebGoat in this tab",
      machineLabel: "Runs on your own computer",
      firstStart: "Ready a few seconds after a download of about 95 MB.",
      opens: "A terminal of the machine opens in the page, and a button opens WebGoat in the lab browser. The address of WebGoat is under the terminal.",
      tip: "Register a user with a made-up name first. The start page then needs about a minute. WebGoat is on port 8080 of the machine. It is not on the internet, and every reload starts it fresh.",
      status: "beta"
    },
    {
      /* A Windows-style machine: ReactOS on the v86 emulator. The page and the
         build live in their own repository, CUNY-devharsh/reactos-in-browser,
         which publishes its own site. */
      id: "reactos-browser",
      family: "target",
      name: "ReactOS in this tab",
      summary: "ReactOS: a free operating system that looks and works like Windows Server 2003. It runs inside your browser, with its desktop, as a Windows-style machine on the private network of the tabs: a target to find and scan from a Kali or Parrot tab, and a desktop with a command prompt of its own. It is not Windows. No account, no time limit, nothing to install.",
      page: "/reactos-in-browser/",
      buttonText: "Open ReactOS in this tab",
      machineLabel: "Runs on your own computer",
      firstStart: "Ready a few seconds after a download of about 25 MB.",
      opens: "The desktop of the machine opens in the page. Its address on the lab network is under the screen.",
      tip: "Click the screen to use its mouse and keys, and Esc to get the mouse back. Five small services are open on it: ports 7, 9, 13, 17 and 19. It is not on the internet, and every reload starts it fresh.",
      status: "beta"
    },
    {
      /* Not a machine. A terminal written for the browser, with every
         CyberChef operation as a command. The page and its tests live in
         their own repository, CUNY-devharsh/ctf-terminal, which publishes its
         own site. */
      id: "ctf-terminal",
      family: "tool",
      name: "CTF Terminal",
      summary: "A terminal with 709 commands: every CyberChef operation, the everyday Linux commands, and tools for capture the flag work such as xortool and pngcheck. For encodings, ciphers, hashes, compression and file formats. No account, no time limit, nothing to install.",
      page: "/ctf-terminal/",
      buttonText: "Open the CTF Terminal",
      machineLabel: "Runs on your own computer",
      firstStart: "Starts in about two seconds.",
      opens: "A terminal opens in the page. Type help.",
      tip: "It is not a Linux machine, so it has no nmap, gdb or Python. Use a Kali machine for those.",
      status: "beta"
    },
    {
      /* Not a machine either. A page of the CTF Terminal site that opens the
         web pages of a lab machine over the network of the tabs. */
      id: "lab-browser",
      family: "tool",
      name: "Lab browser",
      summary: "Opens the web pages of a lab machine that runs in another tab: Juice Shop, DVWA and Mutillidae on Metasploitable 2, or the practice web target of a Kali or Parrot machine. The address bar of your browser cannot reach the lab network. This page can. No account, nothing to install.",
      page: "/ctf-terminal/web/",
      buttonText: "Open the lab browser",
      machineLabel: "Runs on your own computer",
      firstStart: "Starts at once.",
      opens: "A page with an address field and a frame. It lists the lab machines that are open.",
      tip: "Open the lab machine first, in the same browser, and leave its tab open. Addresses start with http://10.0.0. and there is no https.",
      status: "beta"
    },
    {
      id: "kali-desktop",
      family: "kali",
      name: "Kali Linux desktop",
      summary: "The full Kali desktop in a browser tab, with Firefox, Wireshark and Zenmap. Kali Rolling 2026.",
      devcontainerPath: ".devcontainer/kali-desktop/devcontainer.json",
      machine: "basicLinux32gb",
      firstStart: "First start takes about 8 minutes. Later starts take about a minute.",
      signIn: "User kali, password kali",
      opens: "The desktop opens in a new tab.",
      status: "ready"
    },
    {
      id: "kali-targets",
      family: "kali",
      name: "Kali Linux desktop with a target",
      summary: "The Kali desktop plus Metasploitable 2, a server built to be attacked, on a private network at 192.168.56.101. For scanning, exploit and web attack labs.",
      devcontainerPath: ".devcontainer/kali-targets/devcontainer.json",
      machine: "basicLinux32gb",
      firstStart: "First start takes longer than the Kali desktop, because it also downloads the target.",
      signIn: "User kali, password kali",
      opens: "The desktop opens in a new tab.",
      status: "beta"
    },
    {
      id: "kali-terminal",
      family: "kali",
      name: "Kali Linux terminal",
      summary: "Kali command line tools only: nmap, hydra, john, hashcat, sqlmap, tshark and more. The fastest machine to start.",
      devcontainerPath: ".devcontainer/devcontainer.json",
      machine: "basicLinux32gb",
      firstStart: "First start takes about 4 minutes. Later starts take under a minute.",
      signIn: "User kali, no password needed",
      opens: "A Kali terminal opens in the page.",
      status: "ready"
    },
    {
      id: "win2019",
      family: "windows",
      name: "Windows Server 2019",
      summary: "Windows Server 2019 with the desktop, in a browser tab. The lightest Windows choice and the version MAC 233 teaches.",
      devcontainerPath: ".devcontainer/windows-server-2019/devcontainer.json",
      machine: "basicLinux32gb",
      firstStart: "The first start downloads Windows (5.7 GB) and installs it by itself. It took 22 minutes in a test. Later starts take about 3 minutes. Keep the tab open.",
      signIn: "User Docker, password admin",
      tip: "Slow? Change the machine type to 4 cores at github.com/codespaces.",
      opens: "The Windows screen opens in a new tab.",
      status: "ready"
    },
    {
      id: "win2022",
      family: "windows",
      name: "Windows Server 2022",
      summary: "Windows Server 2022 with the desktop, in a browser tab.",
      devcontainerPath: ".devcontainer/windows-server-2022/devcontainer.json",
      machine: "basicLinux32gb",
      firstStart: "The first start downloads Windows (about 6 GB) and installs it by itself. Keep the tab open and plan for a long wait.",
      signIn: "User Docker, password admin",
      tip: "Slow? Change the machine type to 4 cores at github.com/codespaces.",
      opens: "The Windows screen opens in a new tab.",
      status: "beta"
    },
    {
      id: "win2025",
      family: "windows",
      name: "Windows Server 2025",
      summary: "The newest Windows Server. It is the largest download and needs the most disk space, so it is the most likely to run out of room.",
      devcontainerPath: ".devcontainer/windows-server-2025/devcontainer.json",
      machine: "basicLinux32gb",
      firstStart: "The first start downloads Windows (about 8 GB) and installs it by itself. Keep the tab open and plan for a long wait.",
      signIn: "User Docker, password admin",
      tip: "Slow? Change the machine type to 4 cores at github.com/codespaces.",
      opens: "The Windows screen opens in a new tab.",
      status: "beta"
    }
  ],

  /*
    Courses. Titles come from the CUNY catalog. The environments list is the
    order in which machines are suggested for that course. Add a course by
    copying one block.
  */
  courses: [
    {
      id: "mac233",
      code: "MAC 233",
      title: "Windows NT Network Operating System",
      environments: ["win2019", "win2022", "win2025"]
    },
    {
      id: "mac237",
      code: "MAC 237",
      title: "Computer Security",
      environments: ["kali-browser", "kali-desktop", "kali-terminal"]
    },
    {
      id: "mac246",
      code: "MAC 246",
      title: "Advanced Network Security",
      environments: ["kali-browser", "kali-desktop", "kali-terminal", "win2019"]
    },
    {
      id: "mac247",
      code: "MAC 247",
      title: "Advanced Systems Security",
      environments: ["kali-browser", "kali-desktop", "kali-terminal", "win2019"]
    }
  ]
};
