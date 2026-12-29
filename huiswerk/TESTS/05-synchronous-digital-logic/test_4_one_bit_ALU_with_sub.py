import pytest
import cocotb
from cocotb.triggers import Timer
from cocotb.types import Logic

from cocotb_runner import build_cocotb_design, expect_equal, run_single_cocotb_test

# FILES to be included in the simulation
files = ["one_bit_adder.sv", "one_bit_ALU_with_sub.sv", "mux3.sv", "mux2.sv"]
# TOP LEVEL module name
toplevel = "one_bit_ALU_with_sub"
_PROJECT_DIR = "05-synchronous-digital-logic"


@pytest.fixture(scope="module", autouse=True)
def _build_design():
    build_cocotb_design(files=files, toplevel=toplevel, project_dir=_PROJECT_DIR)


@cocotb.test()
async def test_all_combinations(dut):
    """Exhaustively test all 96 input combinations (2^5 inputs × 3 operations)."""
    for Ainvert in range(2):
        for Binvert in range(2):
            for CarryIn in range(2):
                for a in range(2):
                    for b in range(2):
                        for Operation in range(3):
                            dut.a.value = a
                            dut.b.value = b
                            dut.CarryIn.value = CarryIn
                            dut.Ainvert.value = Ainvert
                            dut.Binvert.value = Binvert
                            dut.Operation.value = Operation
                            await Timer(1)

                            # Compute effective inputs after inversion muxes
                            w0 = (1 - a) if Ainvert else a
                            w1 = (1 - b) if Binvert else b

                            # CarryOut always comes from the adder, regardless of Operation
                            expected_carry = Logic((w0 + w1 + CarryIn) // 2)

                            if Operation == 0:
                                expected_result = Logic(w0 & w1)
                            elif Operation == 1:
                                expected_result = Logic(w0 | w1)
                            else:  # Operation == 2: add
                                expected_result = Logic((w0 + w1 + CarryIn) % 2)

                            expect_equal(
                                dut.Result.value,
                                expected_result,
                                "one_bit_ALU_with_sub Result mismatch",
                                a=a, b=b, CarryIn=CarryIn,
                                Ainvert=Ainvert, Binvert=Binvert,
                                Operation=Operation,
                            )
                            expect_equal(
                                dut.CarryOut.value,
                                expected_carry,
                                "one_bit_ALU_with_sub CarryOut mismatch",
                                a=a, b=b, CarryIn=CarryIn,
                                Ainvert=Ainvert, Binvert=Binvert,
                                Operation=Operation,
                            )


def test_one_bit_ALU_with_sub_all_combinations():
    run_single_cocotb_test(__file__, testcase="test_all_combinations", toplevel=toplevel)
