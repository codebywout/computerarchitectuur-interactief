import os
import subprocess
import sys
from pathlib import Path
from sys import argv

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
import toolchain_config

def print_red(text):
    if os.environ.get("NO_COLOR") is None and os.environ.get("TERM") not in {None, "dumb"}:
        print(f"\033[91m{text}\033[0m")
    else:
        print(text)

def print_green(text):
    if os.environ.get("NO_COLOR") is None and os.environ.get("TERM") not in {None, "dumb"}:
        print(f"\033[92m{text}\033[0m")
    else:
        print(text)

def start_debug(pgm, arch):
    print(f"Assembling {pgm} for {arch}...")
    os.makedirs("build", exist_ok=True)
    build_cmd = toolchain_config.cc_for_arch(arch) + ["-g", "-O0", "-I", ".", "-o", f"build/{pgm}-debug", f"{pgm}.s", f"drivers/{pgm}-main.c"]
    build = subprocess.run(build_cmd, capture_output=True)
    if build.returncode != 0:
        print_red("Assembly failed:")
        print_red(build.stderr.decode())
        exit(1)
    print_green("Assembly succeeded.")

    print(f"""
Your assembly functions will now be executed. They will be called by a simple C driver ({pgm}-main.c), which you can find in the drivers/ directory. You can set breakpoints in your assembly code and step through it to debug. You can also change the calls in the C driver.
""")

    debug_cmd = toolchain_config.runner_for_arch(arch) + ["-g", "1234", f"build/{pgm}-debug"]
    twin_note = "(VS Code started this task twice; the QEMU of the other task instance serves this debug session.)"
    if toolchain_config.free_gdb_port(1234, f"build/{pgm}-debug") == "twin":
        print("Running QEMU")
        print(twin_note)
        exit(0)
    # run_qemu_with_watchdog prints "Running QEMU" (the signal VS Code waits
    # for before attaching) once QEMU is started and its gdb port is bound.
    rc, cause = toolchain_config.run_qemu_with_watchdog(debug_cmd, 1234)
    if cause == "port_taken":
        print(twin_note)
        exit(0)
    if cause == "debugger_gone":
        print("The debugger disconnected without stopping QEMU (window closed or reloaded?); stopped QEMU.")
        exit(0)
    if rc < 0:
        print("QEMU was stopped, most likely because a new debug session took over the debugger port.")
        exit(0)
    if rc != 0:
        print_red("Execution failed (set breakpoints to debug).")
        exit(1)
    print_green("Execution terminated.")

if __name__ == "__main__":
    start_debug(argv[1], argv[2])
