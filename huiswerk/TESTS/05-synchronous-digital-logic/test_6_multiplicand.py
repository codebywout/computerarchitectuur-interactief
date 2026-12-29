import pytest
import cocotb
from cocotb.clock import Clock
from cocotb.triggers import FallingEdge, ReadOnly
from cocotb.types import LogicArray
from cocotb_runner import build_cocotb_design, expect_equal, repeat_count, run_single_cocotb_test


# FILES to be included in the simulation
files = ["multiplicand.sv"]
# TOP LEVEL module name
toplevel = "multiplicand"
_PROJECT_DIR = "05-synchronous-digital-logic"


@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cocotb_design(files=files, toplevel=toplevel, project_dir=_PROJECT_DIR)

@cocotb.test()
async def test_no_change_if_shiftleft_is_zero(dut):
    Clock(dut.clk, 2).start()               # Create a clock signal with period 2 on port clk
    await FallingEdge(dut.clk)              # set inputs always on a falling edge of the clock
    dut.a.value = LogicArray(0xdeadbeef, range=32)
    dut.shiftleft.value = 0
    dut.load.value = 1
    await FallingEdge(dut.clk)
    dut.load.value = 0
    for i in range(repeat_count(10)):
        expected = LogicArray(0xdeadbeef, range=64)
        await ReadOnly()
        expect_equal(dut.y.value, expected, "Multiplicand held value mismatch", iteration=i)
        await FallingEdge(dut.clk)


@cocotb.test()
async def test_shiftleft_functionality(dut):
    Clock(dut.clk, 2).start()               # Create a clock signal with period 2 on port clk
    await FallingEdge(dut.clk)              # set inputs always on a falling edge of the clock
    dut.a.value = LogicArray(0x00000001, range=32)
    dut.load.value = 1 
    dut.shiftleft.value = 1
    await FallingEdge(dut.clk)
    dut.load.value = 0
    # Past 32 shifts the set bit lives in the upper half of the 64-bit
    # register — a multiplicand that is not really 64 bits wide loses it.
    for i in range(40):
        expected = LogicArray(0x00000001 << i, range=64)
        await ReadOnly()
        expect_equal(dut.y.value, expected, "Multiplicand shift-left mismatch", iteration=i)
        await FallingEdge(dut.clk)


def test_multiplicand_holds_value():
    run_single_cocotb_test(__file__, testcase="test_no_change_if_shiftleft_is_zero", toplevel=toplevel)

def test_multiplicand_shift_left():
    run_single_cocotb_test(__file__, testcase="test_shiftleft_functionality", toplevel=toplevel)
