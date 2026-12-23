/* Kali in this tab. Starts the v86 emulator, restores the saved machine state,
   and connects the machine's console to the terminal on the page. */
"use strict";
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var statusText = $("status-text"), statusDot = $("status-dot"), note = $("note");
  var progress = $("progress"), progressBar = $("progress-bar");
  var buttons = ["btn-save", "btn-load", "btn-send", "btn-get", "btn-full", "btn-more", "btn-reset"].map($);
  var encoder = new TextEncoder();
  var emulator = null, info = null, term = null, fit = null;
  var running = false, dirty = false, begun = false;

  function setStatus(kind, text) {
    statusDot.className = "vm-dot" + (kind ? " " + kind : "");
    statusText.textContent = text;
  }
  function say(text, bad) { note.textContent = text || ""; note.className = "vm-note" + (bad ? " bad" : ""); }
  function fail(text) { running = false; setStatus("failed", text); progress.hidden = true; }
  function megabytes(n) { return (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + " MB"; }

  /* ---------- terminal ---------- */
  function makeTerminal() {
    term = new Terminal({
      fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace',
      fontSize: 15, lineHeight: 1.15, cursorBlink: true, scrollback: 5000,
      theme: { background: "#0d1424", foreground: "#e6ebf5", cursor: "#7fb0ff", selectionBackground: "#2f62e8aa" }
    });
    fit = new FitAddon.FitAddon();
    term.loadAddon(fit);
    term.open($("terminal"));
    fit.fit();
    term.onData(function (text) { dirty = true; typeToMachine(text); });
    /* Ctrl+C copies when text is selected and interrupts otherwise. Ctrl+V pastes. */
    term.attachCustomKeyEventHandler(function (e) {
      if (e.type !== "keydown" || !e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return true;
      if (e.key === "c" && term.hasSelection()) {
        if (navigator.clipboard) navigator.clipboard.writeText(term.getSelection()).catch(function () {});
        term.clearSelection();
        return false;
      }
      if (e.key === "v") return false;
      return true;
    });
    var pending = 0;
    function refit() {
      clearTimeout(pending);
      pending = setTimeout(function () { fit.fit(); sendSize(); }, 80);
    }
    window.addEventListener("resize", refit);
    document.addEventListener("fullscreenchange", refit);
    if (window.ResizeObserver) new ResizeObserver(refit).observe($("screen"));
  }
  function sendSize() {
    if (emulator && running) emulator.bus.send("virtio-console0-resize", [term.cols, term.rows]);
  }

  /* Keys and pasted text go to the machine in small pieces, because the
     machine's console drops input that arrives faster than it reads. */
  var queue = [], pumping = false;
  function typeToMachine(text) {
    if (!emulator || !running) return;
    touch();
    var bytes = encoder.encode(text);
    for (var i = 0; i < bytes.length; i += 32) queue.push(bytes.subarray(i, i + 32));
    if (!pumping) { pumping = true; pump(); }
  }
  function pump() {
    var piece = queue.shift();
    if (!piece) { pumping = false; return; }
    emulator.bus.send("virtio-console0-input-bytes", piece);
    setTimeout(pump, queue.length ? 14 : 0);
  }

  /* ---------- size of the translated blocks ---------- */
  /* The emulator turns the machine code that runs often into WebAssembly, by default up to three pages of
     memory in one block. Chrome and Edge run a new block slowly until they have optimized it, and a big
     block takes them long. With one page for a block, new work in the machine got going sooner there: a
     first shell loop took 11 seconds instead of 16, a first gcc 6 instead of 10 to 14. Nothing was slower
     in Firefox or WebKit. ?blocks=3 in the address gives the old size, for a comparison. */
  function smallBlocks() {
    try {
      var pages = Number((/[?&]blocks=(\d+)/.exec(location.search) || [])[1]) || 1;
      emulator.v86.cpu.wm.exports.set_jit_config(1, pages);
    } catch (e) { /* an emulator without this setting stays as it is */ }
  }

  /* ---------- rest ---------- */
  /* An emulated machine costs processor time even when it does nothing: its clock interrupts it 250 times a
     second, and the emulator wakes for each one. An idle Kali tab used a quarter of a processor core that way.
     So the page lets the machine rest (nap.js) when all of this holds for a minute: no key, no output, no
     command of the page, no network frame to or from the machine, and the machine itself runs almost nothing
     (an idle Kali runs about a million instructions a second, a working one over 200 million). A machine that
     works on something by itself, such as a scan or a password search, therefore never rests. At rest the
     emulator runs for a tenth of a second every four seconds. A key, a frame for the machine, or work that
     the machine finds in such a moment wakes it at once. A timer inside the machine, such as "sleep 300", can
     run up to four seconds late while the machine rests. ?awake in the address switches the rest off. */
  var nap = null, resting = false;
  function touch() { if (nap) nap.touch(); }
  function forMe(frame, at) { return frame[at] === 10 && frame[at + 1] === 0 && frame[at + 2] === 0 && frame[at + 3] === myNumber; }
  function startNap() {
    if (nap) { nap.enable(true); return; }
    if (/[?&]awake\b/.test(location.search) || !window.labNap) return;
    var wanted = /[?&]rest=(\d+)/.exec(location.search);
    nap = window.labNap(emulator, {
      idleMs: wanted ? Number(wanted[1]) * 1000 : 60000, graceMs: wanted ? 0 : 60000,
      onChange: function (now) {
        resting = now;
        if (running) setStatus("running", now ? "Resting while nothing happens, to save your processor. Type to go on." : "Running. Click the terminal and type.");
      }
    });
  }

  /* ---------- control line (ttyS0): a hidden root shell ---------- */
  var waiters = [], sequence = 0;
  function onControlByte(byte) {
    if (!waiters.length) return;
    var c = String.fromCharCode(byte);
    for (var i = waiters.length - 1; i >= 0; i--) {
      var w = waiters[i];
      w.text += c;
      var at = w.text.indexOf(w.tag + "=");
      if (at !== -1 && /=\d+\s/.test(w.text.slice(at + w.tag.length))) {
        waiters.splice(i, 1);
        clearTimeout(w.timer);
        w.resolve({ out: w.text.slice(0, at).trim(), code: parseInt(w.text.slice(at + w.tag.length + 1), 10) });
      }
    }
  }
  function control(command, seconds) {
    return new Promise(function (resolve, reject) {
      var w = { tag: "LABDONE" + (++sequence) + "Z", text: "", resolve: resolve };
      w.timer = setTimeout(function () {
        waiters.splice(waiters.indexOf(w), 1);
        reject(new Error("The machine did not answer."));
      }, (seconds || 20) * 1000);
      waiters.push(w);
      touch();
      emulator.serial0_send(command + "; echo " + w.tag + "=$?\n");
    });
  }

  /* ---------- network between the lab machines in the tabs of this browser ---------- */
  /* Every lab machine that runs in a tab (Kali 32-bit, Kali 64-bit, Parrot OS)
     is one machine on a private network, 10.0.0.0/24. Their Ethernet frames
     travel between the tabs on a BroadcastChannel. No packet leaves the
     computer and no server is involved.
     A tab holds a browser lock for its machine number while it is open and
     takes the lowest free number, so the first machine is 10.0.0.1. A second
     lock counts the open tabs of this kind of machine, because each of them
     keeps its own save. */
  var KIND = "Kali 32-bit", LOCK = "cyber-labs-machine-", COPY = "cyber-labs-kali32-copy-", MOST = 20;
  var myNumber = 0, myCopy = 1, netState = "waiting", netTimer = 0, peers = null;
  function address(n) { return "10.0.0." + n; }
  function nameOf(n) { return n <= MOST ? " (machine" + n + ")" : ""; }
  /* Takes the lowest free lock of a family and keeps it until the tab closes.
     Gives 0 when the browser has no locks or every lock is taken. */
  function claim(family) {
    if (!navigator.locks || !navigator.locks.request) return Promise.resolve(0);
    return new Promise(function (resolve) {
      var attempt = function (n) {
        if (n > MOST) { resolve(0); return; }
        var held;
        try {
          held = navigator.locks.request(family + n, { ifAvailable: true }, function (lock) {
            if (!lock) { attempt(n + 1); return undefined; }
            resolve(n);
            return new Promise(function () {});   /* kept until the tab closes */
          });
        } catch (e) { resolve(0); return; }
        held.catch(function () { resolve(0); });
      };
      attempt(1);
    });
  }
  function claimNumbers() {
    if (myNumber) return Promise.resolve();
    return claim(LOCK).then(function (n) {
      /* Without a lock: a number another tab is unlikely to hold. */
      myNumber = n || MOST + 1 + Math.floor(Math.random() * (254 - MOST));
      /* A second lock tells the other tabs what kind of machine has this number. */
      if (n) {
        try { navigator.locks.request(LOCK + n + " " + KIND, { mode: "shared" }, function () { return new Promise(function () {}); }).catch(function () {}); }
        catch (e) { /* the other tabs then list the number without its kind */ }
      }
      return claim(COPY);
    }).then(function (k) { myCopy = k || 1; });
  }
  /* The save belongs to the tab of this kind of machine: the first open tab
     uses the save that existed before there was a network, the second tab has
     its own, and so on. */
  function slot(name) { return myCopy > 1 ? name + "-" + myCopy : name; }
  /* The other lab machines that are open in this browser, as { n, kind }. */
  function otherMachines() {
    if (!navigator.locks || !navigator.locks.query) return Promise.resolve(null);
    return navigator.locks.query().then(function (state) {
      var kinds = {}, found = [];
      (state.held || []).forEach(function (lock) {
        if (lock.name.indexOf(LOCK) !== 0) return;
        var rest = lock.name.slice(LOCK.length), n = parseInt(rest, 10), at = rest.indexOf(" ");
        if (!n || n === myNumber) return;
        if (at === -1) { if (found.indexOf(n) === -1) found.push(n); } else kinds[n] = rest.slice(at + 1);
      });
      return found.sort(function (a, b) { return a - b; }).map(function (n) { return { n: n, kind: kinds[n] || "" }; });
    }).catch(function () { return null; });
  }
  function showNetwork() {
    var line = $("net");
    if (!line || !myNumber) return Promise.resolve();
    return otherMachines().then(function (others) {
      var me = address(myNumber) + nameOf(myNumber), text = "Network: this is machine " + myNumber + ". ";
      if (netState === "none") text += "It has no network here.";
      else if (netState === "failed") text += "It could not join the other lab machines. Press Start over to try again.";
      else if (netState === "waiting") text += "It joins a private network as " + me + " when a second lab machine is open in this browser. Press Open another machine to try it.";
      else if (netState === "starting") text += "It is joining the network of the lab machines in this browser as " + address(myNumber) + ".";
      else {
        text += "Its address is " + me + ". ";
        if (!others) text += "Lab machines in other tabs of this browser are on the same network.";
        else if (!others.length) text += "No other lab machine is open in this browser now. Press Open another machine to add one.";
        else text += "Also open in this browser: " + others.map(function (o) { return "machine " + o.n + (o.kind ? " (" + o.kind + ")" : "") + " at " + address(o.n); }).join(", ") + ". Try: ping " + address(others[0].n);
      }
      line.textContent = text;
      line.className = "vm-net" + (netState === "failed" ? " bad" : "");
    });
  }
  /* The tabs tell each other that they are there: a new machine says hello and
     the open ones answer. */
  try {
    if (window.BroadcastChannel) {
      peers = new BroadcastChannel("cyber-labs-machines");
      peers.onmessage = function (event) {
        var said = event.data || {};
        if (!said.machine || said.machine === myNumber) return;
        if (said.hello && running) { try { peers.postMessage({ here: true, machine: myNumber }); } catch (e) { /* the channel is closed */ } }
        peerSeen();
      };
    }
  } catch (e) { peers = null; }
  function sayHello() { if (peers) { try { peers.postMessage({ hello: true, machine: myNumber }); } catch (e) { /* the channel is closed */ } } }
  function watchNetwork() {
    if (netTimer) return;
    netTimer = setInterval(showNetwork, 5000);
    document.addEventListener("visibilitychange", showNetwork);
    window.addEventListener("focus", showNetwork);
  }

  /* A machine of this kind switches its network card on only when a second lab
     machine is open. With one tab the card stays off and the emulator is left
     alone. */
  var netWanted = false, heldBack = 0, mended = 0;

  /* Two faults of v86 0.5 stop a machine once its network card is in use.
     Both are worked around here, from outside the emulator.

     1. The card shares an interrupt line of the emulated PC with the
        machine's file system. On real hardware a shared line stays active
        until every device on it has been served. v86 lets one device switch
        the line off while the other still waits. That one is then never
        served, and the file system stops. So a device may switch its line
        off only when no other device on the line waits.

     2. The PC has two interrupt chips, and the second reports through line 2
        of the first. When a device asks for service and takes the request
        back before the processor answers (the card's driver does this when
        it sends), the first chip still remembers the request. The processor
        then answers a request that is gone, and the first chip waits for an
        end that never comes: nothing reaches the machine from the second
        chip any more, the card and the file system included. So the stale
        request is dropped, and a chip that waits for nothing is released.

     Returns false when the emulator has changed too much to do this; the
     machine then stays off the network. */
  function steadyInterrupts() {
    var cpu = emulator && emulator.v86 && emulator.v86.cpu, pci = cpu && cpu.devices && cpu.devices.pci;
    if (!pci) return false;
    if (pci.labSteady) return true;
    if (typeof pci.lower_irq !== "function" || typeof pci.raise_irq !== "function" || !pci.devices || !pci.device_spaces || !pci.isa_bridge_space8 ||
        typeof cpu.device_lower_irq !== "function" || typeof cpu.device_raise_irq !== "function" ||
        typeof cpu.get_pic_addr_master !== "function" || typeof cpu.get_pic_addr_slave !== "function" || !cpu.wasm_memory) return false;
    var lineOf = function (id) {
      var space = pci.device_spaces[id];
      return space ? pci.isa_bridge_space8[96 + ((space[15] >> 8 & 255) + (id >> 3 & 255) - 2 & 3)] : -1;
    };
    var waits = function (device) {
      if (typeof device.isr_status === "number") return device.isr_status !== 0;   /* a virtio device */
      if (typeof device.imr === "number" && typeof device.isr === "number") return (device.imr & device.isr) !== 0;   /* the network card */
      return false;
    };
    var ids = [];
    for (var i = 0; i < pci.devices.length; i++) if (pci.devices[i]) ids.push(i);

    /* 1. A shared line stays on while another device on it waits. */
    var lower = pci.lower_irq;
    pci.lower_irq = function (id) {
      var line = lineOf(id);
      for (var k = 0; k < ids.length; k++) {
        if (ids[k] !== id && lineOf(ids[k]) === line && waits(pci.devices[ids[k]])) { heldBack++; return; }
      }
      lower.call(pci, id);
    };

    /* 2. The state of a chip is 13 bytes in the emulator's memory:
          byte 0 lines switched on, 2 in service, 3 requested, 11 level of the lines. */
    var chip = function (place) { return new Uint8Array(cpu.wasm_memory.buffer, place, 13); };
    var mend = function () {
      var first = chip(cpu.get_pic_addr_master()), second = chip(cpu.get_pic_addr_slave());
      if ((first[2] & 4) && second[2] === 0) { first[2] &= ~4; mended++; }                              /* waits for an end that never comes */
      if ((first[3] & 4) && !(first[11] & 4) && (second[3] & second[0]) === 0) first[3] &= ~4;     /* remembers a request that is gone */
    };
    var lowerLine = cpu.device_lower_irq, raiseLine = cpu.device_raise_irq;
    cpu.device_lower_irq = function (irq) { lowerLine.call(cpu, irq); if (irq >= 8) mend(); };
    cpu.device_raise_irq = function (irq) { if (irq >= 8) mend(); raiseLine.call(cpu, irq); };
    /* A last net for the same state reached on a path that does not pass here:
       release the chip, then let the waiting devices ask again. */
    setInterval(function () {
      if (!running) return;
      var before = mended;
      mend();
      if (mended !== before) for (var k = 0; k < ids.length; k++) if (waits(pci.devices[ids[k]])) pci.raise_irq(ids[k]);
    }, 250);
    pci.labSteady = true;
    return true;
  }

  /* The saved state holds a network card whose address differs from the one
     the emulator gives this tab, so the driver is loaded again. Then the
     machine takes its address and learns the names machine1, machine2 and so on. */
  function joinNetwork() {
    if (!window.BroadcastChannel) { netState = "none"; return showNetwork(); }
    if (!steadyInterrupts()) { netState = "failed"; return showNetwork(); }
    netState = "starting";
    showNetwork();
    /* arp_notify makes the machine announce its card when the card comes up. A tab that takes
       over a number has another card address than the tab that had the number before. */
    return control(
      "sysctl -q -w net.ipv4.conf.all.arp_notify=1; " +
      "modprobe -r ne2k_pci 2>/dev/null; modprobe ne2k_pci && sleep 1 && " +
      "I=$(ls /sys/class/net | grep -v '^lo$' | head -n 1) && test -n \"$I\" && " +
      "ip addr flush dev \"$I\" && ip addr add " + address(myNumber) + "/24 dev \"$I\" && ip link set \"$I\" up && " +
      /* A scan of the machine's own address by nmap as root goes out through a socket tied to "lo". The route that
         Linux makes for the address belongs to the card, so the answers never came and every port looked filtered.
         A second route for the same address on "lo" lets the machine scan itself. The routes of this kind are
         cleared first: a saved machine can start again under another number. */
      "{ ip route flush table local proto static dev lo 2>/dev/null; ip route prepend local " + address(myNumber) + " dev lo table local src " + address(myNumber) + " proto static; true; } && " +
      "{ grep -q '^# Lab machines' /etc/hosts || { echo '# Lab machines in the tabs of this browser'; for i in $(seq 1 " + MOST + "); do echo \"10.0.0.$i machine$i\"; done; } >> /etc/hosts; }", 60)
      .then(function (r) { netState = r.code === 0 ? "ready" : "failed"; })
      .catch(function () { netState = "failed"; })
      .then(showNetwork);
  }
  /* Called when another lab machine shows up. From then on this machine joins after every start. */
  function peerSeen() {
    if (netWanted) return;
    netWanted = true;
    if (running) joinNetwork();
  }
  /* Runs after every start of the machine, fresh or loaded. */
  function meetNetwork() {
    watchNetwork();
    if (!window.BroadcastChannel) netState = "none";
    else if (netWanted) joinNetwork();
    else netState = "waiting";
    showNetwork();
    sayHello();
    otherMachines().then(function (others) { if (others && others.length) peerSeen(); });
  }

  /* ---------- file reads that wait for their answer ---------- */
  /* The machine gets its files from the web site, each one when it is first
     read. The emulator answers such a read later, when the file has arrived.
     v86 0.5 writes a late answer into the machine that runs at that moment.
     After Load saved machine that is another machine: it gets an answer to a
     question it never asked, and its file system stops for good. And a
     machine that is saved while a read waits never gets that answer after it
     is loaded, so the program that asked hangs.
     So the page counts the reads that wait. It saves and loads at a moment
     when none waits, and it drops an answer that still arrives for the
     machine from before a load. */
  var fileEra = 0, filesAsked = 0, filesAnswered = 0, filesDropped = 0, quietCalls = [];
  function watchFiles() {
    var cpu = emulator && emulator.v86 && emulator.v86.cpu, device = cpu && cpu.devices && cpu.devices.virtio_9p;
    var queue = device && device.virtio && device.virtio.queues && device.virtio.queues[0];
    if (!queue || device.labWatched || typeof queue.pop_request !== "function" || typeof device.SendReply !== "function") return;
    var pop = queue.pop_request, send = device.SendReply;
    queue.pop_request = function () {
      var chain = pop.call(this);
      if (chain) { chain.labEra = fileEra; filesAsked++; }
      return chain;
    };
    device.SendReply = function (chain) {
      if (!chain || chain.labEra === undefined) return send.call(this, chain);
      if (chain.labEra !== fileEra) { filesDropped++; return; }   /* for the machine from before a load */
      filesAnswered++;
      send.call(this, chain);
      if (filesAnswered >= filesAsked && quietCalls.length) {
        var calls = quietCalls;
        quietCalls = [];
        calls.forEach(function (call) { call(); });
      }
    };
    device.labWatched = true;
  }
  /* Runs the call at a moment when no read waits for its answer, at the latest after the given seconds. */
  function whenFilesQuiet(seconds, call) {
    if (filesAnswered >= filesAsked) { call(); return; }
    var done = false;
    var once = function () { if (done) return; done = true; clearTimeout(timer); call(); };
    var timer = setTimeout(once, seconds * 1000);
    quietCalls.push(once);
  }

  /* ---------- the processor's counter when a saved machine is loaded ---------- */
  /* The emulated processor counts time in its time stamp counter, and a saved
     machine holds the value its counter had. v86 0.5 puts that value back
     wrong when a second machine state is loaded into the same emulator: the
     counter lands too low by the value that the machine on the web site had
     in its counter, about 99 seconds. Linux then sees its counter jump back.
     Its scheduler waits until the counter has caught up, and a machine that
     was saved while a program kept the processor busy starts nothing new for
     that long.
     The error is the correction that the emulator holds from the earlier
     load. Setting the counter to the value it has makes that correction zero,
     and the load that follows sets the counter right. */
  function steadyCounter() {
    var cpu = emulator && emulator.v86 && emulator.v86.cpu;
    if (!cpu || typeof cpu.store_current_tsc !== "function" || typeof cpu.set_tsc !== "function" || !cpu.current_tsc) return;
    cpu.store_current_tsc();
    cpu.set_tsc(cpu.current_tsc[0], cpu.current_tsc[1]);
  }

  /* ---------- start ---------- */
  function start() {
    emulator = new V86({
      wasm_path: "v86/v86.wasm",
      bios: { url: "v86/seabios.bin" },
      vga_bios: { url: "v86/vgabios.bin" },
      memory_size: info.memory_mb * 1048576,
      vga_memory_size: info.vga_memory_mb * 1048576,
      filesystem: { baseurl: "image/flat/" },
      /* The id in the address keeps a cached state from an older image out. */
      initial_state: { url: "image/" + info.state + "?v=" + encodeURIComponent(info.id) },
      virtio_console: true,
      screen_dummy: true,
      disable_speaker: true,
      /* One network for the lab machines in the tabs of this browser: see the network part above. */
      net_device: window.BroadcastChannel ? { relay_url: "inbrowser" } : undefined,
      autostart: true
    });
    emulator.add_listener("download-progress", function (e) {
      if (!e.file_name || e.file_name.indexOf(info.state) === -1) return;
      progress.hidden = false;
      var total = e.total || info.state_bytes;
      if (total) progressBar.style.width = Math.min(100, 100 * e.loaded / total) + "%";
      setStatus("", "Downloading the machine: " + megabytes(e.loaded) + (total ? " of " + megabytes(total) : "") + ".");
    });
    emulator.add_listener("download-error", function () {
      fail("A file failed to download. Check your connection and reload the page.");
    });
    emulator.add_listener("emulator-loaded", function () {
      watchFiles();
      progressBar.style.width = "100%";
      if (!running) setStatus("", "Starting the machine.");
    });
    emulator.add_listener("serial0-output-byte", onControlByte);
    emulator.add_listener("virtio-console0-output-bytes", function (bytes) { touch(); term.write(bytes); });
    /* Frames of the other tabs come over the channel of the lab network. The emulator has its own listener
       there and hands them to the card. This second listener only looks whether a frame is meant for this
       machine, and wakes the machine then. A frame that the machine sends to one other machine keeps it awake. */
    try {
      var wire = new BroadcastChannel("v86-inbrowser-0");
      wire.onmessage = function (ev) {
        var frame = ev.data;
        if (!frame || !(frame.length >= 34)) return;
        var type = (frame[12] << 8) | frame[13];
        if ((type === 0x0800 && forMe(frame, 30)) || (type === 0x0806 && forMe(frame, 38))) touch();
      };
    } catch (e) { /* no channel, so no lab network: nothing to wake for */ }
    emulator.add_listener("net0-send", function (frame) { if (frame && frame.length >= 14 && !(frame[0] & 1)) touch(); });
    emulator.add_listener("emulator-started", function () {
      watchFiles();
      if (!begun) { begun = true; smallBlocks(); afterStart(true); }
    });
  }

  /* Kali lets the user kali run nmap without sudo. Its starter /usr/bin/nmap counts on rights
     that the package stores as file capabilities, and the file system of this machine cannot
     hold them, so nmap stopped with "Couldn't open a raw socket". The page puts this starter in
     its place after every start. It changes nothing when the starter is not the one Kali ships. */
  var NMAP_STARTER = [
    "#!/bin/sh",
    "# Kali lets you run nmap without sudo: the package gives the program its network rights as",
    "# file capabilities. The file system of this machine cannot store them, so the page of the",
    "# machine put this file here. It hands nmap the same rights through sudo; nmap still runs as you.",
    "if [ \"$(id -u)\" -eq 0 ]; then exec /usr/lib/nmap/nmap \"$@\"; fi",
    "caps=+net_raw,+net_admin,+net_bind_service",
    "exec sudo -n setpriv --reuid \"$(id -u)\" --regid \"$(id -g)\" --init-groups --inh-caps \"$caps\" --ambient-caps \"$caps\" env HOME=\"$HOME\" USER=\"$(id -un)\" LOGNAME=\"$(id -un)\" NMAP_PRIVILEGED=1 /usr/lib/nmap/nmap \"$@\""
  ];
  function mendNmap() {
    return control("[ -x /usr/lib/nmap/nmap ] && grep -q -- --privileged /usr/bin/nmap 2>/dev/null && ! grep -q setpriv /usr/bin/nmap && command -v setpriv >/dev/null && " +
      "printf '%s\\n' " + NMAP_STARTER.map(function (line) { return "'" + line + "'"; }).join(" ") +
      " > /usr/bin/nmap.new && chmod 755 /usr/bin/nmap.new && mv /usr/bin/nmap.new /usr/bin/nmap; true", 30).catch(function () {});
  }
  /* Runs after a fresh start and after a saved machine is loaded. */
  function afterStart(fresh) {
    running = true;
    progress.hidden = true;
    setStatus("running", "Running. Click the terminal and type.");
    startNap();
    buttons.forEach(function (b) { if (b.id !== "btn-load") b.disabled = false; });
    term.reset();
    if (fresh) {
      term.writeln("\x1b[1mKali tools on a real Linux kernel, running inside this browser tab\x1b[0m");
      term.writeln("  lab-info      show what this machine is and what is installed");
      term.writeln("  lab-targets   start practice targets on this machine (web and SSH)");
      term.writeln("  This is machine " + myNumber + ". Its network card (eth0, " + address(myNumber) + ") switches on when a second lab machine is open in another tab.");
      term.writeln("  That takes about 15 seconds. The line under the terminal says when the network is ready.");
      term.writeln("  There is no internet. Press Save machine before you close the tab.");
      term.writeln("");
    }
    fit.fit();
    sendSize();
    /* A restored machine still has the clock of the moment it was saved. The second
       setting lets ping work without sudo: the image cannot give the ping program
       the privilege it normally has. */
    /* Two packages of Kali, lynis and chkrootkit, check the whole system once a day. The saved machine is days
       old, so setting its clock made both checks start at once, after every start of the page: for minutes the
       machine was busy reading every folder, the tab used a whole processor core, and its memory grew. A lab
       machine that starts fresh each time has no use for a daily check, so their timers are stopped first.
       Both tools still run when a student types their commands. */
    control("systemctl stop lynis.timer chkrootkit.timer lynis.service chkrootkit.service 2>/dev/null; " +
      "date -s @" + Math.floor(Date.now() / 1000) + " >/dev/null; sysctl -q -w net.ipv4.ping_group_range='0 2147483647'", 60).catch(function () {});
    mendNmap();
    meetNetwork();
    /* The new size makes the shell draw its prompt. If the size happened to be
       the same as before, nothing is drawn, so press Enter for the student. */
    setTimeout(function () {
      var buffer = term.buffer.active, line = buffer.getLine(buffer.baseY + buffer.cursorY);
      if (!line || !line.translateToString(true).trim()) typeToMachine("\r");
      term.focus();
    }, 900);
    refreshSaved();
  }

  /* ---------- save and load in this browser (IndexedDB) ---------- */
  function db() {
    return new Promise(function (resolve, reject) {
      var open = indexedDB.open("cyber-labs-kali-browser", 1);
      open.onupgradeneeded = function () { open.result.createObjectStore("machines"); };
      open.onsuccess = function () { resolve(open.result); };
      open.onerror = function () { reject(open.error); };
    });
  }
  function dbDo(mode, work) {
    return db().then(function (d) {
      return new Promise(function (resolve, reject) {
        var tx = d.transaction("machines", mode), req = work(tx.objectStore("machines"));
        tx.oncomplete = function () { d.close(); resolve(req && req.result); };
        tx.onerror = tx.onabort = function () { d.close(); reject(tx.error); };
      });
    });
  }
  function squeeze(buffer, Stream) {
    if (!window[Stream]) return Promise.resolve(new Blob([buffer]));
    return new Response(new Blob([buffer]).stream().pipeThrough(new window[Stream]("gzip"))).blob();
  }
  function refreshSaved() {
    return dbDo("readonly", function (s) { return s.get(slot("meta")); }).then(function (meta) {
      var usable = meta && meta.image === info.id;
      $("btn-load").disabled = !(usable && running);
      if (usable && !note.textContent) say("You have a saved machine" + (myCopy > 1 ? " for tab " + myCopy + " of this machine" : "") + " from " + new Date(meta.saved).toLocaleString() + ".");
      if (meta && !usable) say("Your saved machine was made with an older version of this page and cannot be loaded.");
      return meta;
    }).catch(function () {});
  }
  function saveMachine() {
    if (nap) nap.enable(false);          /* awake, and no rest until the save is done */
    var before = "Running. Click the terminal and type.";
    setStatus("", "Saving the machine.");
    return control("sync").catch(function () {})
      .then(function () {
        /* The snapshot is taken at a moment when no file read waits for its answer. */
        return new Promise(function (resolve, reject) { whenFilesQuiet(10, function () { emulator.save_state().then(resolve, reject); }); });
      })
      .then(function (state) { return squeeze(state, "CompressionStream"); })
      .then(function (blob) {
        var meta = { image: info.id, saved: Date.now(), bytes: blob.size, packed: !!window.CompressionStream };
        return dbDo("readwrite", function (s) { s.put(blob, slot("state")); return s.put(meta, slot("meta")); }).then(function () { return meta; });
      })
      .then(function (meta) {
        dirty = false;
        setStatus("running", before);
        if (nap) nap.enable(true);
        say("Saved at " + new Date(meta.saved).toLocaleTimeString() + " (" + megabytes(meta.bytes) + " in this browser)." + (myCopy > 1 ? " This save belongs to tab " + myCopy + " of this machine." : ""));
        $("btn-load").disabled = false;
      })
      .catch(function (e) { setStatus("running", before); if (nap) nap.enable(true); say("The save failed: " + (e && e.message ? e.message : "not enough browser storage") + ".", true); });
  }
  function loadMachine() {
    if (nap) nap.enable(false);          /* afterStart switches the rest on again */
    setStatus("", "Loading your saved machine.");
    var meta;
    return dbDo("readonly", function (s) { return s.get(slot("meta")); })
      .then(function (m) { meta = m; return dbDo("readonly", function (s) { return s.get(slot("state")); }); })
      .then(function (blob) {
        if (!blob || !meta || meta.image !== info.id) throw new Error("there is no saved machine for this version");
        return meta.packed ? new Response(blob.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : blob.arrayBuffer();
      })
      .then(function (buffer) {
        /* The machine stops, so no new file read starts. The reads on their way get their answers,
           and only then the saved machine takes the place of this one. */
        running = false;
        return emulator.stop()
          .then(function () { return new Promise(function (resolve) { whenFilesQuiet(20, resolve); }); })
          .then(function () { fileEra++; filesAsked = 0; filesAnswered = 0; steadyCounter(); return emulator.restore_state(buffer); });
      })
      .then(function () { return emulator.run(); })
      .then(function () { dirty = false; afterStart(false); say("Loaded the machine you saved on " + new Date(meta.saved).toLocaleString() + "."); })
      .catch(function (e) { setStatus(running ? "running" : "failed", running ? "Running." : "The saved machine could not be loaded. Reload the page."); if (nap && running) nap.enable(true); say("Loading failed: " + e.message + ".", true); });
  }

  /* ---------- files in and out ---------- */
  function sendFiles(files) {
    var list = Array.prototype.slice.call(files), done = [];
    var next = function () {
      var file = list.shift();
      if (!file) return Promise.resolve();
      if (file.size > 64 * 1048576) { say(file.name + " is larger than 64 MB and was not sent.", true); return next(); }
      var name = file.name.replace(/[^A-Za-z0-9._-]/g, "_").replace(/^\.+/, "") || "file";
      return file.arrayBuffer()
        .then(function (data) { return emulator.create_file("/home/kali/labs/" + name, new Uint8Array(data)); })
        .then(function () { return control("chown kali:kali '/home/kali/labs/" + name + "'"); })
        .then(function () { done.push(name); return next(); });
    };
    return next().then(function () { if (done.length) { dirty = true; say("Sent to ~/labs: " + done.join(", ") + "."); } })
      .catch(function (e) { say("The file could not be sent: " + e.message + ".", true); });
  }
  function getFile(path) {
    var clean = path.trim().replace(/^~\//, "").replace(/^\/home\/kali\//, "");
    if (!clean || clean.indexOf("..") !== -1 || clean.charAt(0) === "/") { say("Give a path inside your home folder, for example labs/notes.txt.", true); return; }
    return control("sync").catch(function () {}).then(function () { return emulator.read_file("/home/kali/" + clean); })
      .then(function (data) {
        var link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([data]));
        link.download = clean.split("/").pop();
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(function () { URL.revokeObjectURL(link.href); }, 4000);
        say("Downloaded " + clean + " (" + megabytes(data.length) + ").");
      })
      .catch(function () { say("There is no file at ~/" + clean + ".", true); });
  }

  /* ---------- buttons ---------- */
  function confirmFirst(text, action) {
    var dialog = $("confirm");
    $("confirm-text").textContent = text;
    dialog.onclose = function () { if (dialog.returnValue === "ok") action(); };
    dialog.showModal();
  }
  $("btn-save").addEventListener("click", saveMachine);
  $("btn-load").addEventListener("click", function () {
    confirmFirst("Load your saved machine? What is on the screen now will be replaced.", loadMachine);
  });
  $("btn-reset").addEventListener("click", function () {
    confirmFirst("Start over with a fresh machine? Anything you have not saved is lost. Your saved machine is kept.", function () { dirty = false; location.reload(); });
  });
  $("btn-send").addEventListener("click", function () { $("file-input").click(); });
  $("file-input").addEventListener("change", function () { if (this.files.length) sendFiles(this.files); this.value = ""; });
  $("btn-get").addEventListener("click", function () {
    var dialog = $("ask"), input = $("ask-input");
    $("ask-label").textContent = "Which file in your home folder? Run sync first if you just wrote it.";
    input.value = "labs/";
    dialog.onclose = function () { if (dialog.returnValue === "ok") getFile(input.value); };
    dialog.showModal();
  });
  $("btn-full").addEventListener("click", function () {
    var screen = $("screen");
    if (document.fullscreenElement) document.exitFullscreen(); else if (screen.requestFullscreen) screen.requestFullscreen();
    term.focus();
  });
  $("btn-more").addEventListener("click", function () { window.open(location.pathname, "_blank", "noopener"); });
  window.addEventListener("beforeunload", function (e) { if (running && dirty) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- go ---------- */
  if (!window.WebAssembly) { fail("This browser cannot run the machine. Use a current Chrome, Edge, Firefox or Safari."); return; }
  makeTerminal();
  fetch("image/info.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("missing"); return r.json(); })
    .then(function (data) {
      info = data;
      $("fact-system").textContent = info.system + ", on Linux " + info.kernel + " (the 32-bit long-term kernel from Debian).";
      $("fact-built").textContent = "Built on " + info.built + ".";
      return claimNumbers().then(function () { showNetwork(); start(); });
    })
    .catch(function () { fail("The machine image is not on this site yet."); });

  window.labMachine = { control: control, type: typeToMachine, terminal: function () { return term; }, isRunning: function () { return running; }, emulator: function () { return emulator; }, nap: function () { return nap ? nap.state() : null; }, network: function () { return { machine: myNumber, copy: myCopy, address: address(myNumber), state: netState, held: heldBack, mended: mended }; }, files: function () { return { era: fileEra, asked: filesAsked, answered: filesAnswered, dropped: filesDropped }; } };
})();
