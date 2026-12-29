import pytest
import cocotb

from cpu_runner import build_cpu_design, expect_equal, initialize_cpu, memory_words, register_value, run_single_cpu_test, run_until_done

# Baseline regression test: baseline-test.s exercises every instruction the
# provided CPU supports (lw, sw, add, sub, and, or, beq). It passes on the
# unmodified SingleCycleCPU.sv and must keep passing while the addi/jal
# exercises are implemented — it catches accidental breakage of the baseline
# datapath. See the header of baseline-test.s for the program layout and for
# how to regenerate its .machinecode/.data after editing it.


@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cpu_design()


@cocotb.test()
async def test_baseline_instruction_set(dut):
    await initialize_cpu(dut, rom_name="baseline-test.machinecode", data_name="baseline-test.data")
    await run_until_done(dut, max_cycles=40, title="CPU did not halt for the baseline test program")
    expect_equal(register_value(dut, 5), 12, "lw failed: t0 should hold 12, loaded from data memory word 0")
    expect_equal(register_value(dut, 6), 10, "lw failed: t1 should hold 10, loaded from data memory word 1")
    expect_equal(register_value(dut, 7), 2, "sub failed: t2 should be 12 - 10 = 2")
    expect_equal(register_value(dut, 28), 8, "and failed: t3 should be 12 & 10 = 8")
    expect_equal(register_value(dut, 29), 14, "or failed: t4 should be 12 | 10 = 14")
    expect_equal(register_value(dut, 30), 16, "add failed: t5 should be 2 + 14 = 16")
    expect_equal(
        memory_words(dut, 0, 6),
        [12, 10, 2, 8, 14, 16],
        "unexpected data memory contents after the baseline program (sw results, incl. beq fall-through/taken behaviour)",
    )


def test_cpu_baseline_instruction_set():
    run_single_cpu_test(__file__, testcase="test_baseline_instruction_set")
