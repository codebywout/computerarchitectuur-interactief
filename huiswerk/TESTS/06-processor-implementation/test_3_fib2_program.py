import pytest
import cocotb

from cpu_runner import build_cpu_design, expect_equal, initialize_cpu, memory_words, run_single_cpu_test, run_until_done

# The fib2.s/.machinecode/.data fixtures in this directory mirror the program
# students study in 06-processor-implementation/drivers/fib2.s. They are kept
# as separate copies on purpose: experiments in drivers/ must never change what
# this test executes. After editing either fib2.s, regenerate its .machinecode
# and .data with 06-processor-implementation/assemble.py.


@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cpu_design()


@cocotb.test()
async def test_fib2_requires_addi_support(dut):
    await initialize_cpu(dut, rom_name="fib2.machinecode", data_name="fib2.data")
    await run_until_done(dut, max_cycles=100, title="CPU did not halt for fib2")
    expect_equal(
        memory_words(dut, 0, 8),
        [2, 3, 5, 8, 13, 21, 34, 55],
        "fib2 wrote unexpected data memory contents",
    )


def test_cpu_fib2_requires_addi_support():
    run_single_cpu_test(__file__, testcase="test_fib2_requires_addi_support")