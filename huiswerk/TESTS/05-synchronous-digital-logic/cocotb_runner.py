import re
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

import pytest
from cocotb_tools.runner import get_runner
from cocotb.triggers import FallingEdge
from TESTS.common.harness import condense_failure_message, expect_equal, fail_test, repo_path


SIM_BUILD_DIR = repo_path("TESTS", "sim_build")

# These three helpers are the stable API for test files to express iteration
# ranges.  Centralising them here means a single edit can restrict scope
# (e.g. for quick smoke-testing) without touching individual test files.

def unsigned_values(limit: int):
    """Return the range [0, limit) used to iterate over unsigned inputs."""
    return range(limit)


def positive_values(limit: int):
    """Return the range [1, limit) used to iterate over positive inputs."""
    return range(1, limit)


def repeat_count(full_count: int) -> int:
    """Return the number of loop iterations for a sequential test."""
    return full_count


async def wait_for_valid(dut, *, max_cycles: int, title: str, **context: object) -> int:
    waiting_cycles = 0
    while dut.valid.value != 1 and waiting_cycles < max_cycles:
        await FallingEdge(dut.clk)
        waiting_cycles += 1
    if dut.valid.value != 1:
        fail_test(title, waiting_cycles=waiting_cycles, max_cycles=max_cycles, **context)
    return waiting_cycles


def build_cocotb_design(*, files: list[str], toplevel: str, project_dir: str) -> None:
    """Build (compile) the HDL design. Call once per test module via the autouse _build_design fixture."""
    proj_path = repo_path(project_dir)
    sources = [proj_path / name for name in files]
    runner = get_runner("icarus")
    build_failed = False
    try:
        runner.build(
            sources=sources,
            hdl_toplevel=toplevel,
            always=True,
            waves=False,
            # Per-design subdirectory: cocotb hard-codes the compiled simulation to
            # <build_dir>/sim.vvp, so designs sharing one directory would clobber
            # each other when two pytest runs overlap (two runs of the *same*
            # design can still race — don't run the suite twice concurrently).
            build_dir=SIM_BUILD_DIR / toplevel,
        )
    except subprocess.CalledProcessError:
        build_failed = True
    # Fail outside the `except` block: pytest.fail() inside a handler makes pytest
    # print the swallowed exception first, as a confusing "During handling of the
    # above exception, another exception occurred" preamble.
    if build_failed:
        pytest.fail(
            f"Your SystemVerilog code for '{toplevel}' does not compile — "
            "the compiler's error messages are in the captured stderr below.",
            pytrace=False,
        )


# Turn off cocotb logging to avoid cluttering test output. Tests should use assertions to
# report failures, and should print an informative and colored message to stdout on failure,
# so that students can easily understand what went wrong without needing to read cocotb logs.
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
    the design. It records every non-selected test as <skipped/>, so counting
    testcase elements is not enough -- only an entry *without* a skipped child
    actually ran. A typo in a `testcase=` argument is the likely cause, so say so
    plainly: it is a harness problem, not something a student can fix in a design.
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
            "the test harness is misconfigured (this is not a problem with your design).",
            pytrace=False,
        )


def run_single_cocotb_test(test_file: str, *, testcase: str, toplevel: str) -> None:
    """Run one named @cocotb.test() coroutine and report failures as a pytest failure.

    The HDL design must have been compiled first (via the _build_design fixture).
    cocotb 2.0 supports calling runner.test() independently of runner.build().
    """
    this_file = Path(test_file).resolve()
    test_module = this_file.stem
    # Include the module stem: testcase names (e.g. test_add) repeat across
    # modules, and the sim_build dir is shared, so a bare name would collide.
    result_xml_path = SIM_BUILD_DIR / toplevel / f"{test_module}__{testcase}_results.xml"

    runner = get_runner("icarus")
    failure_summary = None
    try:
        runner.test(
            hdl_toplevel=toplevel,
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
            build_dir=SIM_BUILD_DIR / toplevel,
        )
    except SystemExit:
        failure_summary = _summarize_cocotb_failures(
            default_title=f"Simulation failed for {toplevel} ({testcase})",
            result_xml=result_xml_path,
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
    failures = []
    for testcase in root.iter("testcase"):
        failure = testcase.find("failure")
        if failure is None:
            continue
        name = testcase.attrib.get("name", "unnamed cocotb test")
        message = failure.attrib.get("error_msg", "Simulation failed")
        failures.append((name, condense_failure_message(message)))

    if not failures:
        return default_title

    headline_name, headline_message = failures[0]
    lines = [default_title, f"cocotb test: {headline_name}", f"problem: {headline_message}"]
    if len(failures) > 1:
        lines.append(f"additional failing cocotb tests: {len(failures) - 1}")
    return "\n".join(lines)
