import pytest
import cocotb
from cocotb.triggers import Timer
from cocotb.types import Logic

from cocotb_runner import build_cocotb_design, expect_equal, run_single_cocotb_test

# FILES to be included in the simulation
files = ["one_bit_adder.sv"]
# TOP LEVEL module name
toplevel = "one_bit_adder"
_PROJECT_DIR = "05-synchronous-digital-logic"


@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cocotb_design(files=files, toplevel=toplevel, project_dir=_PROJECT_DIR)


@cocotb.test()
async def test_add(dut):
    for a in range(2):
        for b in range(2):
            for CarryIn in range(2):
                dut.a.value = a
                dut.b.value = b
                dut.CarryIn.value = CarryIn
                await Timer(1)
                result = (dut.Sum.value, dut.CarryOut.value)
                expected = (Logic( (a+b+CarryIn) % 2), Logic( (a+b+CarryIn) // 2) )
                expect_equal(result, expected, "One-bit add failed", a=a, b=b, CarryIn=CarryIn)


def test_one_bit_adder_add():
    run_single_cocotb_test(__file__, testcase="test_add", toplevel=toplevel)
