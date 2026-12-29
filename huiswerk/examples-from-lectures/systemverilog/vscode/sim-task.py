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

# Maps each top-level module name to the HDL source files needed to compile it.
# Files are relative to ASSIGNMENT_DIR.
_MODULES: dict[str, dict] = {
    "myand": {
        "files":    ["myand.sv"],
        "toplevel": "myand",
    },
    "xor_from_nand": {
        "files":    ["xor_from_nand.sv"],
        "toplevel": "xor_from_nand",
    },
    "xor_behavioral": {
        "files":    ["xor_behavioral.sv"],
        "toplevel": "xor_behavioral",
    },
    # Both multiplexer files model the same module `mux`, so the toplevel
    # differs from the file name here.
    "mux_struct": {
        "files":    ["mux_struct.sv"],
        "toplevel": "mux",
    },
    "mux_behav": {
        "files":    ["mux_behav.sv"],
        "toplevel": "mux",
    },
    "mux4": {
        "files":    ["mux4.sv"],
        "toplevel": "mux4",
    },
    "eq8": {
        "files":    ["eq8.sv"],
        "toplevel": "eq8",
    },
}


def simulate(module_name: str) -> None:
    info = _MODULES.get(module_name)
    if info is None:
        if module_name.endswith("_driver"):
            module = module_name.removesuffix("_driver")
            print_red(f"'{module_name}.py' is the driver for '{module}.sv'.")
            print(f"\nOpen '{module}.sv' and run 'Simulate HDL' to use it.")
        else:
            print_red(f"'{module_name}' has no standalone simulation driver. "
                      "Open one of the example .sv files and run 'Simulate HDL' again.")
        sys.exit(1)

    toplevel    = info["toplevel"]
    sources     = [ASSIGNMENT_DIR / f for f in info["files"]]
    driver_stem = f"{module_name}_driver"
    driver_file = DRIVERS_DIR / f"{driver_stem}.py"

    if not driver_file.exists():
        print_red(f"Driver file not found: {driver_file}")
        sys.exit(1)

    SIM_BUILD_DIR.mkdir(parents=True, exist_ok=True)

    print(f"Compiling {module_name}...")
    from cocotb_tools.runner import get_runner, get_results
    runner = get_runner("icarus")
    try:
        runner.build(
            sources=sources,
            hdl_toplevel=toplevel,
            always=True,
            waves=True,
            build_dir=SIM_BUILD_DIR,
        )
    except subprocess.CalledProcessError:
        print_red("\nBuild failed – fix the errors above.")
        sys.exit(1)

    print(f"Simulating {module_name} with {driver_stem}.py ...")
    try:
        runner.test(
            hdl_toplevel=toplevel,
            hdl_toplevel_lang="verilog",
            test_module=driver_stem,
            waves=True,
            build_dir=SIM_BUILD_DIR,
            test_dir=str(DRIVERS_DIR),
            results_xml=str(SIM_BUILD_DIR / f"{module_name}_results.xml"),
            extra_env={
                "COCOTB_LOG_LEVEL": "WARNING",
                "GPI_LOG_LEVEL": "CRITICAL",
                "COCOTB_LOG_PREFIX": "",
                "COCOTB_ANSI_OUTPUT": "1",
                # Never cache driver bytecode: a same-second, same-size edit
                # to a driver would otherwise be silently ignored.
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
    results_xml = SIM_BUILD_DIR / f"{module_name}_results.xml"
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

    print_green("\nSimulation complete.")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print_red("Usage: sim-task.py <module_name>")
        sys.exit(1)
    simulate(sys.argv[1])
