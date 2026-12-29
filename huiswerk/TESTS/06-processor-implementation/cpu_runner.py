import logging
import re
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

import pytest
from cocotb.clock import Clock
from cocotb.triggers import FallingEdge, ReadOnly, RisingEdge
from cocotb_tools.runner import get_runner

from TESTS.common.harness import condense_failure_message, expect_equal, fail_test, repo_path


FILES = ["SingleCycleCPU.sv"]
TOPLEVEL = "CPU"
PROJECT_DIR = "06-processor-implementation"
# Per-design subdirectory: cocotb hard-codes the compiled simulation to
# <build_dir>/sim.vvp, and TESTS/sim_build is shared with the 05 designs.
SIM_BUILD_DIR = repo_path("TESTS", "sim_build", TOPLEVEL)

logging.getLogger("Icarus").setLevel(logging.CRITICAL)


def assignment_path(*parts: str) -> Path:
    return repo_path(PROJECT_DIR, *parts)


def tests_path(*parts: str) -> Path:
    """Path to a file kept in this TESTS directory (machine-code, data files)."""
    return Path(__file__).resolve().parent.joinpath(*parts)


def read_hex_words(path: Path) -> list[int]:
    """Read a machine-code file whose lines are hex words and return them as ints."""
    with path.open("r", encoding="utf-8") as file:
        return [int(line.strip(), 16) for line in file if line.strip()]


async def initialize_cpu(dut, *, rom_name: str, data_name: str, clock_period: int = 2) -> None:
    # Fixtures are resolved inside this TESTS directory only, deliberately:
    # students are encouraged to experiment with the programs in the
    # assignment's drivers/ directory, and that must never change what the
    # tests execute.
    Clock(dut.clk, clock_period).start()
    dut.rst.value = 1
    await FallingEdge(dut.clk)

    rom_words = read_hex_words(tests_path(rom_name))
    if len(rom_words) > 32:
        fail_test(
            "Program too large for the CPU's instruction ROM",
            program=rom_name, instructions=len(rom_words), capacity=32,
        )
    for addr, value in enumerate(rom_words):
        dut.IMemory.ROM[addr].value = value

    data_words = read_hex_words(tests_path(data_name))
    if len(data_words) > 256:
        fail_test(
            "Data file too large for the CPU's data memory",
            data_file=data_name, words=len(data_words), capacity=256,
        )
    for addr, value in enumerate(data_words):
        dut.DataMemory.RAM[addr].value = value

    dut.rst.value = 0


async def run_until_done(dut, *, max_cycles: int, title: str) -> int:
    for cycle in range(max_cycles):
        await ReadOnly()
        if dut.done.value == 1:
            await RisingEdge(dut.clk)
            return cycle
        await FallingEdge(dut.clk)
    fail_test(title, max_cycles=max_cycles)
    return max_cycles


def register_value(dut, index: int) -> int:
    return int(dut.Registers.rf[index].value)


def memory_words(dut, start_word: int, count: int) -> list[int]:
    return [int(dut.DataMemory.RAM[start_word + offset].value) for offset in range(count)]


_QUIET_ENV = {
    "COCOTB_LOG_LEVEL": "CRITICAL",
    "GPI_LOG_LEVEL": "CRITICAL",
    "COCOTB_LOG_PREFIX": "",
    "COCOTB_ANSI_OUTPUT": "1",
}


def _require_that_a_test_ran(result_xml: Path, *, testcase: str, test_module: str) -> None:
    """Guard against a testcase filter that selects nothing.

    When no test name matches the filter, cocotb runs nothing and still exits
    successfully, which would make this pytest test pass without ever simulating
    the CPU. It records every non-selected test as <skipped/>, so counting testcase
    elements is not enough -- only an entry *without* a skipped child actually ran.
    A typo in a `testcase=` argument is the likely cause, so say so plainly: it is
    a harness problem, not something a student can fix in their CPU.
    """
    if not result_xml.is_file():
        pytest.fail(
            f"The simulator wrote no results file for '{testcase}'.",
            pytrace=False,
        )
    root = ET.parse(result_xml).getroot()
    if not any(case.find("skipped") is None for case in root.iter("testcase")):
        pytest.fail(
            f"No cocotb test named '{testcase}' ran in {test_module}.py — "
            "the test harness is misconfigured (this is not a problem with your CPU).",
            pytrace=False,
        )


def build_cpu_design() -> None:
    """Build the CPU HDL design. Call once per test module via the autouse _build_design fixture."""
    runner = get_runner("icarus")
    build_failed = False
    try:
        runner.build(
            sources=[assignment_path(name) for name in FILES],
            hdl_toplevel=TOPLEVEL,
            always=True,
            waves=False,
            build_dir=SIM_BUILD_DIR,
        )
    except subprocess.CalledProcessError:
        build_failed = True
    # Fail outside the `except` block: pytest.fail() inside a handler makes pytest
    # print the swallowed exception first, as a confusing "During handling of the
    # above exception, another exception occurred" preamble.
    if build_failed:
        pytest.fail(
            "Your SystemVerilog code for the CPU does not compile — "
            "the compiler's error messages are in the captured stderr below.",
            pytrace=False,
        )


def run_single_cpu_test(test_file: str, *, testcase: str) -> None:
    """Run one named @cocotb.test() coroutine against the CPU and report failures as a pytest failure.

    The HDL design must have been compiled first (via the _build_design fixture).
    cocotb 2.0 supports calling runner.test() independently of runner.build().
    """
    this_file = Path(test_file).resolve()
    test_module = this_file.stem
    # Include the module stem so result files don't collide in the shared sim_build dir.
    result_xml_path = SIM_BUILD_DIR / f"{test_module}__{testcase}_results.xml"

    runner = get_runner("icarus")
    failure_summary = None
    try:
        runner.test(
            hdl_toplevel=TOPLEVEL,
            hdl_toplevel_lang="verilog",
            test_module=test_module,
            waves=False,
            results_xml=str(result_xml_path),
            # Selecting the testcase through COCOTB_TEST_FILTER rather than the
            # runner's deprecated `testcase=` argument, which warns on every run.
            # cocotb matches this pattern with re.search against "<module>.<test>",
            # so it is anchored on the separating dot and the end of the name — a
            # leading '^' would match nothing and silently run zero tests.
            extra_env={**_QUIET_ENV, "COCOTB_TEST_FILTER": rf"\.{re.escape(testcase)}$"},
            build_dir=SIM_BUILD_DIR,
        )
    except SystemExit:
        failure_summary = _summarize_cocotb_failures(
            default_title="CPU simulation failed", result_xml=result_xml_path
        )
    # Fail outside the `except` block: pytest.fail() inside a handler makes pytest
    # print cocotb's SystemExit first, as a confusing "During handling of the above
    # exception, another exception occurred" preamble.
    if failure_summary is not None:
        pytest.fail(failure_summary, pytrace=False)

    _require_that_a_test_ran(result_xml_path, testcase=testcase, test_module=test_module)


def _summarize_cocotb_failures(*, default_title: str, result_xml: Path) -> str:
    if not result_xml.exists():
        return default_title

    root = ET.parse(result_xml).getroot()
    for testcase in root.iter("testcase"):
        failure = testcase.find("failure")
        if failure is None:
            continue
        name = testcase.attrib.get("name", "unnamed cocotb test")
        message = failure.attrib.get("error_msg", "Simulation failed")
        return f"{default_title}\ncocotb test: {name}\nproblem: {condense_failure_message(message)}"
    return default_title