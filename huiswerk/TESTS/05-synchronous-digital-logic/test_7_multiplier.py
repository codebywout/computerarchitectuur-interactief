import pytest
import cocotb
from cocotb.clock import Clock
from cocotb.triggers import FallingEdge, ReadOnly
from cocotb.types import Logic,LogicArray
from cocotb_runner import build_cocotb_design, expect_equal, repeat_count, run_single_cocotb_test


# FILES to be included in the simulation
files = ["multiplier.sv"]
# TOP LEVEL module name
toplevel = "multiplier"
_PROJECT_DIR = "05-synchronous-digital-logic"


@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cocotb_design(files=files, toplevel=toplevel, project_dir=_PROJECT_DIR)


@cocotb.test()
async def test_no_change_if_shiftright_is_zero(dut):
    Clock(dut.clk, 2).start()               # Create a clock signal with period 2 on port clk
    await FallingEdge(dut.clk)              # set inputs always on a falling edge of the clock
    dut.b.value = LogicArray(0xdeadbeef, range=32)
    dut.shiftright.value = 0
    dut.load.value = 1
    await FallingEdge(dut.clk)
    dut.load.value = 0
    for i in range(repeat_count(10)):
        exp_test = dut.b.value[0]
        await ReadOnly()
        expect_equal(dut.test.value, exp_test, "Multiplier held test bit mismatch", iteration=i)
        exp_valid = Logic(0)
        expect_equal(dut.valid.value, exp_valid, "Multiplier valid mismatch while idle", iteration=i)
        await FallingEdge(dut.clk)


@cocotb.test()
async def test_shiftright_functionality(dut):
    Clock(dut.clk, 2).start()               # Create a clock signal with period 2 on port clk
    await FallingEdge(dut.clk)              # set inputs always on a falling edge of the clock
    # Bit 31 set: an arithmetic (sign-extending) right shift never reaches
    # zero for this value, so valid would never assert.
    dut.b.value = LogicArray(0xC0000000, range=32)
    dut.shiftright.value = 1
    dut.load.value = 1
    await FallingEdge(dut.clk)
    dut.load.value = 0
    await ReadOnly()
    for i in range(32):
        exp_test = dut.b.value[i]
        expect_equal(dut.test.value, exp_test, "Multiplier shift-right test bit mismatch", iteration=i)
        await FallingEdge(dut.clk)
    await FallingEdge(dut.clk)
    exp_valid = Logic(1)
    expect_equal(dut.valid.value, exp_valid, "Multiplier valid mismatch after full shift")


def test_multiplier_holds_value():
    run_single_cocotb_test(__file__, testcase="test_no_change_if_shiftright_is_zero", toplevel=toplevel)

def test_multiplier_shift_right():
    run_single_cocotb_test(__file__, testcase="test_shiftright_functionality", toplevel=toplevel)
