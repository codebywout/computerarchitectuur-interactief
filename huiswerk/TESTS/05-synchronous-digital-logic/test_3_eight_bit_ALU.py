import pytest
import cocotb
from cocotb.triggers import Timer
from cocotb.types import Logic, LogicArray
from cocotb_runner import build_cocotb_design, expect_equal, run_single_cocotb_test, unsigned_values

# FILES to be included in the simulation
files = ["one_bit_ALU.sv", "one_bit_adder.sv", "mux3.sv", "eight_bit_ALU.sv"]
# TOP LEVEL module name
toplevel = "eight_bit_ALU"
_PROJECT_DIR = "05-synchronous-digital-logic"


@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cocotb_design(files=files, toplevel=toplevel, project_dir=_PROJECT_DIR)


@cocotb.test()
async def test_and(dut):
    for a in unsigned_values(256):
        for b in unsigned_values(256):
            dut.a.value = a
            dut.b.value = b
            dut.Operation.value = 0
            await Timer(1)
            result = dut.Result.value
            expected = LogicArray( a & b, range=8)
            expect_equal(result, expected, "Eight-bit ALU and failed", a=a, b=b)

@cocotb.test()
async def test_or(dut):
    for a in unsigned_values(256):
        for b in unsigned_values(256):
            dut.a.value = a
            dut.b.value = b
            dut.Operation.value = 1
            await Timer(1)
            result = dut.Result.value
            expected = LogicArray( a | b, range=8)
            expect_equal(result, expected, "Eight-bit ALU or failed", a=a, b=b)

@cocotb.test()
async def test_add(dut):
    for a in unsigned_values(256):
        for b in unsigned_values(256):
            for CarryIn in range(2):
                dut.a.value = a
                dut.b.value = b
                dut.CarryIn.value = CarryIn
                dut.Operation.value = 2
                await Timer(1)
                result = (dut.Result.value, dut.CarryOut.value)
                expected = (LogicArray( (a+b+CarryIn) % 2**8, range=8), Logic( (a+b+CarryIn) // 2**8) )
                expect_equal(result, expected, "Eight-bit ALU add failed", a=a, b=b, CarryIn=CarryIn)


def test_eight_bit_ALU_and():
    run_single_cocotb_test(__file__, testcase="test_and", toplevel=toplevel)

def test_eight_bit_ALU_or():
    run_single_cocotb_test(__file__, testcase="test_or", toplevel=toplevel)

def test_eight_bit_ALU_add():
    run_single_cocotb_test(__file__, testcase="test_add", toplevel=toplevel)
