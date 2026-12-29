"""Interactive driver for one_bit_ALU.

Run this via "Simulate HDL" with one_bit_ALU.sv open.  Edit the inputs
below to explore how the one-bit ALU behaves.

Operation encoding:
  0 = AND
  1 = OR
  2 = ADD
"""
import cocotb
from cocotb.triggers import Timer


# Each entry is (a, b, CarryIn, Operation).
# CarryIn only matters when Operation == 2 (ADD).
TEST_INPUTS = [
    # AND
    (0, 0, 0, 0),
    (1, 0, 0, 0),
    (1, 1, 0, 0),
    # OR
    (0, 0, 0, 1),
    (1, 0, 0, 1),
    (1, 1, 0, 1),
    # ADD
    (0, 1, 0, 2),
    (1, 1, 0, 2),
    (1, 1, 1, 2),
]


@cocotb.test()
async def drive_one_bit_ALU(dut):
    for a, b, cin, op in TEST_INPUTS:
        dut.a.value = a
        dut.b.value = b
        dut.CarryIn.value = cin
        dut.Operation.value = op
        await Timer(1)  # let combinational logic settle

        # The adder drives CarryOut for every operation, not just ADD, so the
        # expected carry is the full-adder carry regardless of the selected op.
        expected_carry = (a + b + cin) // 2
        if op == 0:   # AND
            expected_result = a & b
        elif op == 1: # OR
            expected_result = a | b
        else:         # ADD
            expected_result = (a + b + cin) % 2

        assert dut.Result.value   == expected_result, \
            f"Result wrong:   a={a} b={b} CarryIn={cin} Op={op} → got {dut.Result.value},   expected {expected_result}"
        assert dut.CarryOut.value == expected_carry,  \
            f"CarryOut wrong: a={a} b={b} CarryIn={cin} Op={op} → got {dut.CarryOut.value}, expected {expected_carry}"
