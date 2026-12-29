import pytest
import cocotb

from cpu_runner import build_cpu_design, expect_equal, initialize_cpu, register_value, run_single_cpu_test, run_until_done


@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cpu_design()


@cocotb.test()
async def test_jal_is_not_gated_on_alu_zero(dut):
    await initialize_cpu(dut, rom_name="jal-bug-test.machinecode", data_name="empty.data")
    await run_until_done(dut, max_cycles=20, title="CPU did not halt for JAL bug test")
    expect_equal(register_value(dut, 8), 1, "x8/s0 should be 1 after addi")
    expect_equal(register_value(dut, 5), 8, "x5/t0 should be 8 (return address) if JAL jumped unconditionally; 99 if buggy PCSrc gate suppressed it")


def test_cpu_jal_jumps_unconditionally():
    run_single_cpu_test(__file__, testcase="test_jal_is_not_gated_on_alu_zero")


@cocotb.test()
async def test_jal_uses_the_j_format_immediate(dut):
    # A backward jal followed by a jal whose return address is checked: an
    # ImmGen that decodes jal with the I-format immediate lands on a
    # misaligned PC (offset|1), which shows up as an odd return address in
    # the next jal (see jal-imm-test.s).
    await initialize_cpu(dut, rom_name="jal-imm-test.machinecode", data_name="empty.data")
    await run_until_done(dut, max_cycles=20, title="CPU did not halt for the JAL immediate testcode")
    expect_equal(register_value(dut, 5), 0, "Register t0 should be 0 (the poison addi must never execute) in the JAL immediate test")
    expect_equal(register_value(dut, 6), 4, "Register t1 should be 4 (return address of the jal at address 0)")
    expect_equal(
        register_value(dut, 7),
        8,
        "Register t2 should be 8 (return address of the jal at address 4) — "
        "9 means the backward jal landed on a misaligned PC, so jal's "
        "immediate is not being decoded as J-format",
    )
    expect_equal(register_value(dut, 28), 20, "Register t3 should be 20 (return address of the backward jal at address 16)")


def test_cpu_jal_decodes_j_format_immediate():
    run_single_cpu_test(__file__, testcase="test_jal_uses_the_j_format_immediate")
