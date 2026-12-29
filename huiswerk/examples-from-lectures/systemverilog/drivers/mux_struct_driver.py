"""Interactive driver for the structural multiplexer model (mux_struct.sv).

Run this via "Simulate HDL" with mux_struct.sv open.  Edit the inputs
below to explore how the multiplexer behaves.
"""
import cocotb
from cocotb.triggers import Timer


# Input combinations to simulate.  Each entry is (i0, i1, sel).
# Add or change values to explore.
TEST_INPUTS = [
    (0, 0, 0),
    (1, 0, 0),
    (0, 1, 0),
    (0, 1, 1),
    (1, 0, 1),
    (1, 1, 1),
]


@cocotb.test()
async def drive_mux(dut):
    for i0, i1, sel in TEST_INPUTS:
        dut.i0.value = i0
        dut.i1.value = i1
        dut.sel.value = sel
        await Timer(1)  # let combinational logic settle

        expected = i1 if sel else i0
        print(f"i0={i0} i1={i1} sel={sel} → o={dut.o.value}")
        assert dut.o.value == expected, \
            f"Wrong output: i0={i0} i1={i1} sel={sel} → got {dut.o.value}, expected {expected}"
