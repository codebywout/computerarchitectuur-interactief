"""Interactive driver for eight_bit_ALU.

Run this via "Simulate HDL" with eight_bit_ALU.sv open.  Edit the inputs
below to explore how the 8-bit ALU behaves.

Operation encoding:
  0 = AND
  1 = OR
  2 = ADD
"""
import cocotb
from cocotb.triggers import Timer


# Each entry is (a, b, CarryIn, Operation).
# a and b are 8-bit values (0–255).
TEST_INPUTS = [
    # AND
    (0b11001100, 0b10101010, 0, 0),
    (0b11111111, 0b00001111, 0, 0),
    # OR
    (0b11001100, 0b10101010, 0, 1),
    (0b00000000, 0b11110000, 0, 1),
    # ADD (no carry-in)
    (10,  20,  0, 2),
    (200, 55,  0, 2),   # 200+55 = 255 = 0xFF: maximum value, no wrap, carry out 0
    # ADD (with carry-in)
    (127, 127, 1, 2),   # 127+127+1 = 255, carry out 0
    (200, 100, 1, 2),   # 200+100+1 = 301 → result 45, carry out 1
]


@cocotb.test()
async def drive_eight_bit_ALU(dut):
    for a, b, cin, op in TEST_INPUTS:
        dut.a.value        = a
        dut.b.value        = b
        dut.CarryIn.value  = cin
        dut.Operation.value = op
        await Timer(1)  # let combinational logic settle

        # The adder drives CarryOut for every operation, not just ADD, so the
        # expected carry is the full-adder carry regardless of the selected op.
        expected_carry = (a + b + cin) // 256
        if op == 0:
            expected_result = a & b
        elif op == 1:
            expected_result = a | b
        else:
            expected_result = (a + b + cin) % 256

        assert int(dut.Result.value)   == expected_result, \
            f"Result wrong:   a={a:#010b} b={b:#010b} cin={cin} op={op} → got {int(dut.Result.value)}, expected {expected_result}"
        assert int(dut.CarryOut.value) == expected_carry, \
            f"CarryOut wrong: a={a:#010b} b={b:#010b} cin={cin} op={op} → got {int(dut.CarryOut.value)}, expected {expected_carry}"
