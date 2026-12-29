"""Interactive driver for myand.

Run this via "Simulate HDL" with myand.sv open.  Edit the inputs
below to explore how the AND gate behaves.
"""
import cocotb
from cocotb.triggers import Timer


# Input combinations to simulate.  Each entry is (x, y).
# Add or change values to explore.
TEST_INPUTS = [
    (0, 0),
    (1, 0),
    (0, 1),
    (1, 1),
]


@cocotb.test()
async def drive_myand(dut):
    for x, y in TEST_INPUTS:
        dut.x.value = x
        dut.y.value = y
        await Timer(1)  # let combinational logic settle

        expected = x & y
        print(f"x={x} y={y} → out={dut.out.value}")
        assert dut.out.value == expected, \
            f"Wrong output: x={x} y={y} → got {dut.out.value}, expected {expected}"
