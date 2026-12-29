"""Interactive driver for the 8-bit equality comparator (eq8.sv).

Run this via "Simulate HDL" with eq8.sv open.  Edit the inputs
below to explore how the comparator behaves.
"""
import cocotb
from cocotb.triggers import Timer


# Input combinations to simulate.  Each entry is (a, b).
# Add or change values to explore.
TEST_INPUTS = [
    (0x00, 0x00),
    (0xFF, 0xFF),
    (0xA5, 0xA5),
    (0xA5, 0xA4),  # differ in one bit
    (0x0F, 0xF0),
    (0x80, 0x00),
]


@cocotb.test()
async def drive_eq8(dut):
    for a, b in TEST_INPUTS:
        dut.a.value = a
        dut.b.value = b
        await Timer(1)  # let combinational logic settle

        expected = int(a == b)
        print(f"a=0x{a:02x} b=0x{b:02x} → eq={dut.eq.value}")
        assert dut.eq.value == expected, \
            f"Wrong output: a=0x{a:02x} b=0x{b:02x} → got {dut.eq.value}, expected {expected}"
