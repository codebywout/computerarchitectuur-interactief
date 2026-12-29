import pytest
import cocotb

from cpu_runner import build_cpu_design, expect_equal, initialize_cpu, register_value, run_single_cpu_test, run_until_done


@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cpu_design()


@cocotb.test()
async def test_addi_and_jal_program_updates_expected_registers(dut):
    await initialize_cpu(dut, rom_name="addi-jal-test.machinecode", data_name="empty.data")
    await run_until_done(dut, max_cycles=40, title="CPU did not halt for addi/jal testcode")
    expect_equal(register_value(dut, 5), 0, "Register t0 should be 0 (fallthrough addi skipped) — confirms JAL jumped")
    expect_equal(register_value(dut, 6), 1, "Register t1 should be 1 after addi/jal test")
    expect_equal(register_value(dut, 7), 2, "Register t2 should be 2 after addi/jal test")
    expect_equal(register_value(dut, 28), 3, "Register t3 should be 3 after addi/jal test")
    expect_equal(register_value(dut, 29), 4, "Register t4 should be 4 after addi/jal test")
    expect_equal(
        register_value(dut, 31),
        0xFFFFFFFB,
        "Register t6 should be -5 (0xfffffffb) after `addi t6, zero, -5` — "
        "if it is 5, the ALU subtracted: addi must get its own ALU control, "
        "since bit 30 of an I-type instruction is immediate data, not funct7",
    )


def test_cpu_addi_and_jal_updates_registers():
    run_single_cpu_test(__file__, testcase="test_addi_and_jal_program_updates_expected_registers")