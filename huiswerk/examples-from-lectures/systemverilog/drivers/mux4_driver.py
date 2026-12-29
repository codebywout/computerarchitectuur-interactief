"""Interactive driver for the 4-to-1 multiplexer (mux4.sv).

Run this via "Simulate HDL" with mux4.sv open.  Edit the inputs
below to explore how the multiplexer behaves.
"""
import cocotb
from cocotb.triggers import Timer


# Input combinations to simulate.  Each entry is (i0, i1, i2, i3, op).
# op selects the input that is routed to the output.
# Add or change values to explore.
TEST_INPUTS = [
    (1, 0, 0, 0, 0),
    (0, 1, 0, 0, 1),
    (0, 0, 1, 0, 2),
    (0, 0, 0, 1, 3),
    (0, 1, 1, 1, 0),
    (1, 0, 1, 1, 1),
    (1, 1, 0, 1, 2),
    (1, 1, 1, 0, 3),
]


@cocotb.test()
async def drive_mux4(dut):
    for i0, i1, i2, i3, op in TEST_INPUTS:
        dut.i0.value = i0
        dut.i1.value = i1
        dut.i2.value = i2
        dut.i3.value = i3
        dut.op.value = op
        await Timer(1)  # let combinational logic settle

        expected = (i0, i1, i2, i3)[op]
        print(f"i0={i0} i1={i1} i2={i2} i3={i3} op={op} → o={dut.o.value}")
        assert dut.o.value == expected, \
            f"Wrong output: op={op} → got {dut.o.value}, expected {expected}"
