"""Central toolchain configuration for the computer-architecture repository.

To switch toolchain, edit the four strings in the CONFIGURATION section below.
"""
from __future__ import annotations

import os
import shlex
import shutil
import signal
import socket
import subprocess
import time

# ---------------------------------------------------------------------------
# CONFIGURATION — edit these strings to switch toolchain
# ---------------------------------------------------------------------------

# This alternative works if you have the following packages installed on Ubuntu:
#     gcc-riscv64-linux-gnu binutils-riscv64-linux-gnu libc6-dev-riscv64-cross 
#
# RISCV64_CC     = "riscv64-linux-gnu-gcc"
# RISCV64_RUNNER = "qemu-riscv64 -L /usr/riscv64-linux-gnu/"

# This configuration works if you have the toolchain installed in /opt/riscv64
RISCV64_CC     = "/opt/riscv64/bin/riscv64-unknown-linux-gnu-gcc -march=rv64g"
RISCV64_RUNNER = "qemu-riscv64 -L /opt/riscv64/sysroot"

# This configuration works if you have the toolchain installed in /opt/riscv32
# (Much harder to support riscv32 using standard Ubuntu packages)
RISCV32_CC     = "/opt/riscv32/bin/riscv32-unknown-linux-gnu-gcc -march=rv32g"
RISCV32_RUNNER = "qemu-riscv32 -L /opt/riscv32/sysroot"

# ---------------------------------------------------------------------------
# API — used by build scripts and tests; no need to edit below this line
# ---------------------------------------------------------------------------

def riscv64_cc() -> list[str]:
    return shlex.split(RISCV64_CC)

def riscv64_runner() -> list[str]:
    return shlex.split(RISCV64_RUNNER)

def riscv32_cc() -> list[str]:
    return shlex.split(RISCV32_CC)

def riscv32_runner() -> list[str]:
    return shlex.split(RISCV32_RUNNER)

def cc_for_arch(arch: str) -> list[str]:
    if arch == "riscv64":
        return riscv64_cc()
    if arch == "riscv32":
        return riscv32_cc()
    raise ValueError(f"Unknown architecture: {arch!r}")

def runner_for_arch(arch: str) -> list[str]:
    if arch == "riscv64":
        return riscv64_runner()
    if arch == "riscv32":
        return riscv32_runner()
    raise ValueError(f"Unknown architecture: {arch!r}")

def have_riscv32_tools() -> bool:
    """Return True when the riscv32 cross-compiler, runner, and host gcc are all found."""
    return (
        shutil.which(riscv32_cc()[0]) is not None
        and shutil.which(riscv32_runner()[0]) is not None
        and shutil.which("gcc") is not None
    )

def _port_is_free(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as probe:
        # QEMU's gdb server binds with SO_REUSEADDR, so a connection lingering
        # in TIME_WAIT would not stop it; mirror that so the probe agrees.
        probe.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            probe.bind(("", port))
        except OSError:
            return False
        return True

def _gdb_client_attached(port: int) -> bool:
    """Return True when some process holds an ESTABLISHED TCP connection to `port`."""
    for table in ("/proc/net/tcp", "/proc/net/tcp6"):
        try:
            with open(table) as f:
                next(f)  # column-header line
                for line in f:
                    fields = line.split()
                    local_port = int(fields[1].rsplit(":", 1)[1], 16)
                    if local_port == port and fields[3] == "01":  # 01 = ESTABLISHED
                        return True
        except (FileNotFoundError, StopIteration):
            continue
    return False

def run_qemu_with_watchdog(debug_cmd: list[str], port: int) -> tuple[int, str]:
    """Run QEMU, and reclaim it when its debugger has gone away.

    QEMU's gdb stub does not exit when the debugger vanishes without detaching
    (e.g. the VS Code window is closed or reloaded mid-session): it keeps the
    guest suspended and the gdb port bound forever, and the next debug session
    then attaches to this stale QEMU instead of its own. So watch the gdb
    connection: once a debugger has been attached and is gone again (with a
    grace period for reconnects), kill QEMU.

    Returns (returncode, cause) with cause "exited" or "debugger_gone".
    """
    qemu = subprocess.Popen(debug_cmd)
    # Announce readiness only after QEMU is started and its gdb port is bound:
    # VS Code's problemMatcher waits for this exact line before attaching the
    # debugger, so printing it earlier would invite a connection race.
    for _ in range(20):
        if not _port_is_free(port) or qemu.poll() is not None:
            break
        time.sleep(0.05)
    print("Running QEMU", flush=True)
    debugger_seen = False
    while True:
        try:
            rc = qemu.wait(timeout=0.5)
            if rc == 1 and not debugger_seen:
                # Lost the startup race against a twin task instance's QEMU
                # ("could not open gdbserver"), which may itself still be
                # starting up: the twin serves the session.
                for _ in range(10):
                    if not _port_is_free(port):
                        return rc, "port_taken"
                    time.sleep(0.5)
            # A guest killed by SIGTRAP means it ran into a stale breakpoint
            # with no debugger left to catch it — same root cause.
            if rc == -signal.SIGTRAP and debugger_seen and not _gdb_client_attached(port):
                return rc, "debugger_gone"
            return rc, "exited"
        except subprocess.TimeoutExpired:
            pass
        if _gdb_client_attached(port):
            debugger_seen = True
        elif debugger_seen:
            time.sleep(2)
            if qemu.poll() is not None:
                rc = qemu.returncode
                return rc, ("debugger_gone" if rc == -signal.SIGTRAP else "exited")
            if _gdb_client_attached(port):
                continue
            qemu.terminate()
            try:
                qemu.wait(timeout=2)
            except subprocess.TimeoutExpired:
                qemu.kill()
                qemu.wait()
            return qemu.returncode, "debugger_gone"

def _qemu_pids(port: int) -> list[int]:
    """PIDs of processes that really are QEMU serving gdb port `port`.

    `pgrep -f` matches whole command lines, so it also hits innocent processes
    that merely *quote* the QEMU command (a wrapper shell, an editor, `watch`).
    Only PIDs whose executable name is qemu-riscv32/qemu-riscv64 count — those
    are the only ones that may ever be killed or treated as a twin.
    """
    try:
        out = subprocess.run(["pgrep", "-f", f"qemu-riscv.* -g {port}( |$)"],
                             capture_output=True, text=True).stdout
    except OSError:
        return []
    pids = []
    for token in out.split():
        try:
            pid = int(token)
            with open(f"/proc/{pid}/comm") as f:
                comm = f.read().strip()
        except (ValueError, OSError):
            continue
        if comm in ("qemu-riscv32", "qemu-riscv64"):
            pids.append(pid)
    return pids

def _qemu_twin_age(port: int, program: str) -> float | None:
    """Age in seconds of a QEMU already serving `program` on `port`, else None."""
    prog_base = os.path.basename(program)
    with open("/proc/uptime") as f:
        uptime = float(f.read().split()[0])
    for pid in _qemu_pids(port):
        try:
            with open(f"/proc/{pid}/cmdline", "rb") as f:
                cmd = f.read().decode(errors="replace").replace("\0", " ")
            if prog_base not in cmd:
                continue
            with open(f"/proc/{pid}/stat") as f:
                start_ticks = int(f.read().rsplit(")", 1)[1].split()[19])
        except (OSError, ValueError, IndexError):
            continue
        return uptime - start_ticks / os.sysconf("SC_CLK_TCK")
    return None

def free_gdb_port(port: int, program: str | None = None) -> str:
    """Make sure the QEMU gdb-server port is free before starting a debug session.

    A previous debug session that was never stopped (e.g. still paused at a
    breakpoint, or waiting for input) leaves its QEMU holding the port, and a
    new QEMU would then die with "could not open gdbserver". Only one debug
    session can exist per port, so the leftover QEMU is killed. Exits with a
    clear message when the port is held by something other than QEMU.

    Exception: VS Code sometimes executes the pre-launch task twice for one F5
    (e.g. right after a window reload). The duplicate instance must not kill
    the QEMU the debugger is about to use, so when the port is held by a
    just-started QEMU running the same `program`, return "twin" — the caller
    should stand down and let the other instance serve the debug session.
    Returns "proceed" when the caller should launch its own QEMU.
    """
    if _port_is_free(port):
        return "proceed"
    if program is not None:
        age = _qemu_twin_age(port, program)
        if age is not None and age < 30:
            return "twin"
    print(f"A previous debug session is still running and holds the debugger port ({port}).")
    print("Stopping its QEMU so this debug session can start...")
    for sig in (signal.SIGTERM, signal.SIGKILL):
        # Kill only verified QEMU PIDs — never pattern-kill, which could hit
        # an unrelated process whose command line quotes the QEMU invocation.
        for pid in _qemu_pids(port):
            try:
                os.kill(pid, sig)
            except (ProcessLookupError, PermissionError):
                pass
        for _ in range(10):
            if _port_is_free(port):
                return "proceed"
            time.sleep(0.1)
    raise SystemExit(
        f"Port {port} is in use by a program other than QEMU and could not be freed.\n"
        f"Find the program holding it with: ss -tlnp | grep {port}"
    )
