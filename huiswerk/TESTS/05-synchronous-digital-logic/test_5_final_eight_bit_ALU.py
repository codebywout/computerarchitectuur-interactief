import pytest
import cocotb
from cocotb.triggers import Timer
from cocotb.types import Logic, LogicArray
from cocotb_runner import build_cocotb_design, expect_equal, run_single_cocotb_test, unsigned_values

# FILES to be included in the simulation
files = ["final_eight_bit_ALU.sv", "one_bit_ALU_with_sub.sv", "one_bit_adder.sv", "mux3.sv", "mux2.sv"]
# TOP LEVEL module name
toplevel = "final_eight_bit_ALU"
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
            isZero = dut.isZero.value
            expected_result = LogicArray( a & b, range=8)
            expected_isZero = Logic( int((a & b) == 0) )
            expect_equal(result, expected_result, "Final ALU and result failed", a=a, b=b)
            expect_equal(isZero, expected_isZero, "Final ALU and zero flag failed", a=a, b=b)

@cocotb.test()
async def test_or(dut):
    for a in unsigned_values(256):
        for b in unsigned_values(256):
            dut.a.value = a
            dut.b.value = b
            dut.Operation.value = 1
            await Timer(1)
            result = dut.Result.value
            isZero = dut.isZero.value
            expected_result = LogicArray( a | b, range=8)
            expected_isZero = Logic( int((a | b) == 0) )
            expect_equal(result, expected_result, "Final ALU or result failed", a=a, b=b)
            expect_equal(isZero, expected_isZero, "Final ALU or zero flag failed", a=a, b=b)

@cocotb.test()
async def test_add(dut):
    for a in unsigned_values(256):
        for b in unsigned_values(256):
            dut.a.value = a
            dut.b.value = b
            dut.Operation.value = 2
            await Timer(1)
            result = dut.Result.value
            isZero = dut.isZero.value
            expected_result = LogicArray( (a+b) % 2**8, range=8)
            expected_isZero = Logic( int((a+b) % 2**8 == 0) )
            expect_equal(result, expected_result, "Final ALU add result failed", a=a, b=b)
            expect_equal(isZero, expected_isZero, "Final ALU add zero flag failed", a=a, b=b)

@cocotb.test()
async def test_sub(dut):
    # Operation = 6 (0b0110): Operation[2]=1 sets Binvert=1 and the carry into bit 0 to 1,
    # giving two's complement subtraction: Result = a + ~b + 1 = a - b (mod 256)
    for a in unsigned_values(256):
        for b in unsigned_values(256):
            dut.a.value = a
            dut.b.value = b
            dut.Operation.value = 6
            await Timer(1)
            result = dut.Result.value
            isZero = dut.isZero.value
            expected_result = LogicArray((a - b) % 2**8, range=8)
            expected_isZero = Logic(int((a - b) % 2**8 == 0))
            expect_equal(result, expected_result, "Final ALU sub result failed", a=a, b=b)
            expect_equal(isZero, expected_isZero, "Final ALU sub zero flag failed", a=a, b=b)


def test_final_ALU_and():
    run_single_cocotb_test(__file__, testcase="test_and", toplevel=toplevel)

def test_final_ALU_or():
    run_single_cocotb_test(__file__, testcase="test_or", toplevel=toplevel)

def test_final_ALU_add():
    run_single_cocotb_test(__file__, testcase="test_add", toplevel=toplevel)

def test_final_ALU_sub():
    run_single_cocotb_test(__file__, testcase="test_sub", toplevel=toplevel)
