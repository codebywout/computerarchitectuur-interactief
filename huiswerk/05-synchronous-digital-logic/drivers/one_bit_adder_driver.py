"""Interactive driver for one_bit_adder.

Run this via "Simulate HDL" with one_bit_adder.sv open.  Edit the inputs
below to explore how the one-bit adder behaves.
"""
import cocotb
from cocotb.triggers import Timer


# A handful of representative input combinations to simulate.
# Each entry is (a, b, CarryIn).  Add or change values to explore.
TEST_INPUTS = [
    (0, 0, 0),
    (1, 0, 0),
    (0, 1, 0),
    (1, 1, 0),
    (1, 1, 1),
]


@cocotb.test()
async def drive_one_bit_adder(dut):
    for a, b, cin in TEST_INPUTS:
        dut.a.value = a
        dut.b.value = b
        dut.CarryIn.value = cin
        await Timer(1)  # let combinational logic settle

        total = a + b + cin
        expected_sum   = total % 2
        expected_carry = total // 2

        assert dut.Sum.value     == expected_sum,   \
            f"Sum wrong:     a={a} b={b} CarryIn={cin} → got {dut.Sum.value},     expected {expected_sum}"
        assert dut.CarryOut.value == expected_carry, \
            f"CarryOut wrong: a={a} b={b} CarryIn={cin} → got {dut.CarryOut.value}, expected {expected_carry}"
