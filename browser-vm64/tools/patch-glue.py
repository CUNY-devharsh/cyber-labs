#!/usr/bin/env python3
"""Changes the script that Emscripten wrote for QEMU (out.js) so that an idle
machine leaves the processor alone, and a busy one loses less time.

usage: patch-glue.py IN_OUT_JS OUT_OUT_JS

Why. QEMU's main loop asks the system "is anything ready? wait up to N
milliseconds" (poll). Emscripten's poll never waits: it looks once and
returns. QEMU then asks again at once, without end. Each question also has
to travel from QEMU's thread to the page's main thread and back, because
the files live there. So an idle machine kept two threads of the browser
busy: more than one full processor core for a machine that did nothing.

What this does.

1. poll waits. QEMU's thread sleeps on a number in the shared memory until
   the time QEMU asked for is over, or until something happens that can
   make one of QEMU's files ready, whichever comes first. The page's main
   thread raises that number, which ends the sleep, where that can happen:
     - bytes are written to a pipe (how QEMU's threads wake its main loop),
     - a key arrives at the terminal,
     - a network frame arrives at the socket of the network card, or that
       socket opens or closes.
2. poll does not ask the main thread again while that number stands still
   and the list of files is the same as at the last "nothing is ready":
   nothing can have become ready. As a safety net it does ask again after
   50 milliseconds, so a wake-up that the list above misses costs 50 ms
   and not a hang.
3. A thread of QEMU that writes eight bytes to a pipe does not wait for the
   main thread. Eight bytes is what QEMU writes to wake its main loop, and
   the processor thread of the machine does that at every tick of the
   machine's clock, 250 times a second under load. The bytes still reach
   the pipe, in the same order, a moment later.

Every change replaces one piece of text that must be in the file exactly
once. If a later Emscripten or xterm-pty writes that text differently, this
script stops the build and says which piece it missed.
"""
import sys

src, dst = sys.argv[1:3]
text = open(src, encoding="utf8").read()
if "LAB_pollWake" in text:
    sys.exit(f"{src} was changed before")


def change(old, new, what):
    global text
    found = text.count(old)
    if found != 1:
        sys.exit(f"patch-glue: expected this text once, found it {found} times ({what}):\n{old}")
    text = text.replace(old, new)


# 1. The question itself, as the main thread answers it. It gets the number of
#    the asking thread's memory cell, and it no longer lets the terminal answer
#    "wait for me": a terminal without input simply is not ready.
change(
    """function xterm_pty_old_poll(fds, nfds, timeout) {
 if (ENVIRONMENT_IS_PTHREAD) return proxyToMainThread(31, 1, fds, nfds, timeout);
 fds >>>= 0;
 try {
  var nonzero = 0;
  for (var i = 0; i < nfds; i++) {
   var pollfd = fds + 8 * i;
   var fd = HEAP32[((pollfd) >>> 2) >>> 0];
   var events = HEAP16[(((pollfd) + (4)) >>> 1) >>> 0];
   var mask = 32;
   var stream = FS.getStream(fd);
   if (stream) {
    mask = SYSCALLS.DEFAULT_POLLMASK;
    if (stream.stream_ops.poll) {
     mask = stream.stream_ops.poll(stream, -1);
    }
   }
""",
    """function xterm_pty_old_poll(fds, nfds, timeout, cell) {
 if (ENVIRONMENT_IS_PTHREAD) return proxyToMainThread(31, 1, fds, nfds, timeout, cell);
 if (timeout === -4242) return LAB_pipeFlags();              /* a thread asks where the flags of the pipes are */
 if (timeout === -4243) return LAB_pipePut(fds, nfds, cell);   /* a thread sends eight bytes for a pipe, by value */
 fds >>>= 0;
 if (cell && LAB_pollCells.indexOf(cell) === -1) LAB_pollCells.push(cell);
 try {
  var nonzero = 0;
  for (var i = 0; i < nfds; i++) {
   var pollfd = fds + 8 * i;
   var fd = HEAP32[((pollfd) >>> 2) >>> 0];
   var events = HEAP16[(((pollfd) + (4)) >>> 1) >>> 0];
   var mask = 32;
   var stream = FS.getStream(fd);
   if (stream) {
    mask = SYSCALLS.DEFAULT_POLLMASK;
    if (stream.stream_ops.poll) {
     mask = stream.stream_ops.poll(stream, 0);
    }
   }
""",
    "the poll that the main thread answers")

# 2. The question as QEMU's thread asks it: ask, and if nothing is ready, sleep
#    until the time is over or the main thread says that something happened.
change(
    """var ___syscall_poll = (fds, nfds, timeout) => PTY_wrapPoll(() => xterm_pty_old_poll(fds, nfds, timeout));
""",
    """/* lab: a poll that waits. See browser-vm64/tools/patch-glue.py. */
var LAB_pollCell = 0;      /* in a thread of QEMU: where in the shared memory this thread sleeps */
var LAB_quietKey = -1, LAB_quietSeen = 0, LAB_quietUntil = 0;   /* in a thread: the last "nothing is ready" */
var LAB_pollCells = [];    /* on the main thread: the cells of all threads that asked */
var LAB_pollWake = () => {
 for (var i = 0; i < LAB_pollCells.length; i++) {
  Atomics.add(HEAP32, LAB_pollCells[i], 1);
  Atomics.notify(HEAP32, LAB_pollCells[i]);
 }
};
var ___syscall_poll = (fds, nfds, timeout) => {
 if (!ENVIRONMENT_IS_PTHREAD) return xterm_pty_old_poll(fds, nfds, timeout, 0);
 if (!LAB_pollCell) {
  LAB_pollCell = _malloc(4) >>> 2;
  Atomics.store(HEAP32, LAB_pollCell, 0);
 }
 fds >>>= 0;
 var key = nfds;
 for (var i = 0; i < nfds; i++) {
  key = (Math.imul(key, 31) + HEAP32[((fds + 8 * i) >>> 2) >>> 0] * 65536 + HEAP16[((fds + 8 * i + 4) >>> 1) >>> 0]) | 0;
 }
 var end = timeout < 0 ? Infinity : performance.now() + timeout;
 for (;;) {
  var seen = Atomics.load(HEAP32, LAB_pollCell), now = performance.now();
  if (key !== LAB_quietKey || seen !== LAB_quietSeen || now >= LAB_quietUntil) {
   var ready = xterm_pty_old_poll(fds, nfds, timeout, LAB_pollCell);
   if (ready !== 0) {
    LAB_quietKey = -1;
    return ready;
   }
   LAB_quietKey = key;
   LAB_quietSeen = seen;
   LAB_quietUntil = now + 50;
  } else {
   for (var j = 0; j < nfds; j++) HEAP16[((fds + 8 * j + 6) >>> 1) >>> 0] = 0;
  }
  if (timeout === 0) return 0;
  var left = end - performance.now();
  if (left <= 0) return 0;
  Atomics.wait(HEAP32, LAB_pollCell, seen, Math.min(left, 50));
 }
};
/* One flag for each file number: 1 when it is the end of a pipe that takes the writes. All threads can read the flags. */
var LAB_flagsAt = 0;
var LAB_pipeFlags = () => {
 if (!LAB_flagsAt) {
  LAB_flagsAt = _malloc(4096) >>> 0;
  HEAPU8.fill(0, LAB_flagsAt, LAB_flagsAt + 4096);
 }
 return LAB_flagsAt;
};
var LAB_pipePut = (fd, low, high) => {
 var stream = FS.getStream(fd);
 if (stream && stream.node && stream.node.pipe) {
  var bytes = new Uint8Array(8), view = new DataView(bytes.buffer);
  view.setUint32(0, low, true);
  view.setUint32(4, high, true);
  try {
   stream.stream_ops.write(stream, bytes, 0, 8);
  } catch (e) {}
 }
 return 0;
};
/* In a thread of QEMU: eight bytes for a pipe go to the main thread by value, and the thread does not wait for them. */
var LAB_quickPipeWrite = (fd, iov, iovcnt, pnum) => {
 if (iovcnt !== 1 || fd < 0 || fd >= 4096) return false;
 if (!LAB_flagsAt) LAB_flagsAt = xterm_pty_old_poll(0, 0, -4242, 0) >>> 0;
 if (!HEAPU8[(LAB_flagsAt + fd) >>> 0]) return false;
 iov >>>= 0;
 var from = HEAPU32[((iov) >>> 2) >>> 0];
 if (HEAPU32[((iov + 4) >>> 2) >>> 0] !== 8) return false;
 proxyToMainThread(31, 0, fd, HEAPU32[((from) >>> 2) >>> 0], -4243, HEAPU32[((from + 4) >>> 2) >>> 0]);
 HEAPU32[((pnum >>> 0) >>> 2) >>> 0] = 8;
 return true;
};
if (!ENVIRONMENT_IS_PTHREAD) {
 /* what can make a file of QEMU ready, apart from time: a write to a pipe, a key at the terminal */
 var LAB_pipeWrite = PIPEFS.stream_ops.write;
 PIPEFS.stream_ops.write = function() {
  var written = LAB_pipeWrite.apply(this, arguments);
  LAB_pollWake();
  return written;
 };
 var LAB_createPipe = PIPEFS.createPipe;
 PIPEFS.createPipe = function() {
  var made = LAB_createPipe.apply(this, arguments);
  if (made.writable_fd >= 0 && made.writable_fd < 4096) HEAPU8[(LAB_pipeFlags() + made.writable_fd) >>> 0] = 1;
  return made;
 };
 var LAB_pipeClose = PIPEFS.stream_ops.close;
 PIPEFS.stream_ops.close = function(stream) {
  if (stream.fd >= 0 && stream.fd < 4096) HEAPU8[(LAB_pipeFlags() + stream.fd) >>> 0] = 0;
  return LAB_pipeClose.apply(this, arguments);
 };
 if (PTY && PTY.onReadable) PTY.onReadable(LAB_pollWake);
 Module["labWake"] = LAB_pollWake;
}
""",
    "the poll that a thread of QEMU calls")

# 3. ... and a frame at the socket of the network card, or that socket opening.
change(
    """    peer.socket.onopen = handleOpen;
    peer.socket.onclose = function() {
     Module["websocket"].emit("close", sock.stream.fd);
    };
    peer.socket.onmessage = function peer_socket_onmessage(event) {
     handleMessage(event.data);
    };
""",
    """    peer.socket.onopen = function() {
     handleOpen();
     LAB_pollWake();
    };
    peer.socket.onclose = function() {
     Module["websocket"].emit("close", sock.stream.fd);
     LAB_pollWake();
    };
    peer.socket.onmessage = function peer_socket_onmessage(event) {
     handleMessage(event.data);
     LAB_pollWake();
    };
""",
    "the socket of the network card")

# 4. A write from a thread of QEMU: eight bytes for a pipe do not wait for the main thread.
change(
    """function _fd_write(fd, iov, iovcnt, pnum) {
 if (ENVIRONMENT_IS_PTHREAD) return proxyToMainThread(58, 1, fd, iov, iovcnt, pnum);
""",
    """function _fd_write(fd, iov, iovcnt, pnum) {
 if (ENVIRONMENT_IS_PTHREAD) {
  if (LAB_quickPipeWrite(fd, iov, iovcnt, pnum)) return 0;
  return proxyToMainThread(58, 1, fd, iov, iovcnt, pnum);
 }
""",
    "the write of a thread")

open(dst, "w", encoding="utf8").write(text)
print(f"patch-glue: {dst} written, four changes")
