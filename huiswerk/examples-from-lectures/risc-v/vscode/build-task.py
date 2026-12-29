import os
import subprocess
import sys
from pathlib import Path
from sys import argv

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
import toolchain_config

def start_debug(pgm, arch):
    os.makedirs("build", exist_ok=True)
    build_cmd = toolchain_config.cc_for_arch(arch) + ["-g", "-O0", "-o", f"build/{pgm}-debug", f"{pgm}.s", "driver.c"]
    debug_cmd = toolchain_config.runner_for_arch(arch) + ["-g", "1234", f"build/{pgm}-debug"]
    build = subprocess.run(build_cmd)
    assert build.returncode == 0, "build failed"
    twin_note = "(VS Code started this task twice; the QEMU of the other task instance serves this debug session.)"
    if toolchain_config.free_gdb_port(1234, f"build/{pgm}-debug") == "twin":
        print("Running QEMU")
        print(twin_note)
        return
    # run_qemu_with_watchdog prints "Running QEMU" (the signal VS Code waits
    # for before attaching) once QEMU is started and its gdb port is bound.
    rc, cause = toolchain_config.run_qemu_with_watchdog(debug_cmd, 1234)
    if cause == "port_taken":
        print(twin_note)
    elif cause == "debugger_gone":
        print("The debugger disconnected without stopping QEMU (window closed or reloaded?); stopped QEMU.")
    elif rc < 0:
        print("QEMU was stopped, most likely because a new debug session took over the debugger port.")
    elif rc != 0:
        print(f"QEMU failed (exit code {rc}).")
        exit(1)

if __name__ == "__main__":
    start_debug(argv[1], argv[2])
