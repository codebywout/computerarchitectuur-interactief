"""Interactive driver for xor_behavioral.

Run this via "Simulate HDL" with xor_behavioral.sv open.  Edit the inputs
below to explore how the behavioral XOR behaves.
"""
import cocotb
from cocotb.triggers import Timer


# Input combinations to simulate.  Each entry is (i1, i2).
# Add or change values to explore.
TEST_INPUTS = [
    (0, 0),
    (1, 0),
    (0, 1),
    (1, 1),
]


@cocotb.test()
async def drive_xor_behavioral(dut):
    for i1, i2 in TEST_INPUTS:
        dut.i1.value = i1
        dut.i2.value = i2
        await Timer(1)  # let combinational logic settle

        expected = i1 ^ i2
        print(f"i1={i1} i2={i2} → o={dut.o.value}")
        assert dut.o.value == expected, \
            f"Wrong output: i1={i1} i2={i2} → got {dut.o.value}, expected {expected}"
