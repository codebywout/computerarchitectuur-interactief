import os
import subprocess
import sys
from pathlib import Path


def _colored(text: str, code: str) -> str:
    if os.environ.get("NO_COLOR") is None and os.environ.get("TERM") not in {None, "dumb"}:
        return f"\033[{code}m{text}\033[0m"
    return text


def print_red(text: str) -> None:
    print(_colored(text, "91"))


def print_green(text: str) -> None:
    print(_colored(text, "92"))


ASSIGNMENT_DIR = Path(__file__).resolve().parents[1]
DRIVERS_DIR    = ASSIGNMENT_DIR / "drivers"
SIM_BUILD_DIR  = ASSIGNMENT_DIR / "sim_build"

TOPLEVEL = "CPU"
SOURCES  = ["SingleCycleCPU.sv"]


def simulate(module_name: str) -> None:
    if module_name == "cpu_driver":
        print_red("'cpu_driver.py' is the simulation driver for the CPU.")
        print("\nOpen 'SingleCycleCPU.sv' and run 'Simulate HDL' to simulate the "
              "CPU with the program configured in drivers/cpu_driver.py.")
        sys.exit(1)
    if module_name not in ("SingleCycleCPU", "assemble"):
        print_red(f"'{module_name}' has no standalone simulation driver.")
        print(f"\nOpen 'SingleCycleCPU.sv' and run 'Simulate HDL' to simulate the CPU.")
        sys.exit(1)

    driver_file = DRIVERS_DIR / "cpu_driver.py"
    if not driver_file.exists():
        print_red(f"Driver not found: {driver_file}")
        sys.exit(1)

    SIM_BUILD_DIR.mkdir(parents=True, exist_ok=True)

    print("Compiling SingleCycleCPU...")
    from cocotb_tools.runner import get_runner, get_results
    runner = get_runner("icarus")
    try:
        runner.build(
            sources=[ASSIGNMENT_DIR / s for s in SOURCES],
            hdl_toplevel=TOPLEVEL,
            always=True,
            waves=True,
            build_dir=SIM_BUILD_DIR,
        )
    except subprocess.CalledProcessError:
        print_red("\nBuild failed – fix the errors above.")
        sys.exit(1)

    print("Simulating with drivers/cpu_driver.py ...")
    try:
        runner.test(
            hdl_toplevel=TOPLEVEL,
            hdl_toplevel_lang="verilog",
            test_module="cpu_driver",
            waves=True,
            build_dir=SIM_BUILD_DIR,
            test_dir=str(DRIVERS_DIR),
            results_xml=str(SIM_BUILD_DIR / "cpu_results.xml"),
            extra_env={
                "COCOTB_LOG_LEVEL": "WARNING",
                "GPI_LOG_LEVEL": "CRITICAL",
                "COCOTB_LOG_PREFIX": "",
                "COCOTB_ANSI_OUTPUT": "1",
                # Never cache driver bytecode: a same-second, same-size edit
                # (e.g. PROGRAM = "fib1" -> "fib2") would otherwise be
                # silently ignored.
                "PYTHONDONTWRITEBYTECODE": "1",
            },
        )
    except (SystemExit, subprocess.CalledProcessError) as exc:
        code = exc.code if isinstance(exc, SystemExit) else exc.returncode
        if code not in (None, 0):
            print_red("\nSimulation failed – check the output above.")
            sys.exit(1)

    # cocotb's vvp run exits 0 even when a test assertion fails, so runner.test()
    # does not raise here.  Inspect the results XML to detect failures ourselves.
    results_xml = SIM_BUILD_DIR / "cpu_results.xml"
    try:
        num_tests, num_failed = get_results(results_xml)
    except RuntimeError:
        # No results file: the simulation died before cocotb could report.
        print_red("\nSimulation failed – check the output above.")
        sys.exit(1)
    if num_failed > 0:
        print_red(f"\nSimulation failed – {num_failed} of {num_tests} test(s) did not pass. "
                  "Check the output above.")
        sys.exit(1)

    waveform = SIM_BUILD_DIR / f"{TOPLEVEL}.fst"
    if waveform.exists():
        rel = waveform.relative_to(ASSIGNMENT_DIR.parent)
        print(f"\nWaveform written to: {rel}")
        print("Open it in the VS Code Explorer to view it with the Surfer extension.")

    print_green("\nSimulation complete.")


if __name__ == "__main__":
    simulate(sys.argv[1])
