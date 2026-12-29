"""Interactive driver for the multiplicand register.

Run this via "Simulate HDL" with multiplicand.sv open.

The multiplicand register holds a 64-bit value that is initialised from the
32-bit input `a` (zero-extended) when `load` is high, and then left-shifts by
one bit on every clock edge while `shiftleft` is high.

Edit START_VALUE or NUM_SHIFTS below to explore different scenarios.
"""
import cocotb
from cocotb.clock import Clock
from cocotb.triggers import FallingEdge, ReadOnly


START_VALUE = 0x00000001  # 32-bit value to load into the register
NUM_SHIFTS  = 8           # how many left-shifts to observe after loading


@cocotb.test()
async def drive_multiplicand(dut):
    Clock(dut.clk, 2).start()

    # Load the start value
    await FallingEdge(dut.clk)
    dut.a.value         = START_VALUE
    dut.load.value      = 1
    dut.shiftleft.value = 0
    await FallingEdge(dut.clk)
    dut.load.value      = 0
    dut.shiftleft.value = 1   # enable shifting (safe here: active phase after FallingEdge)

    # Verify the loaded value before the first shift happens
    await ReadOnly()
    assert int(dut.y.value) == START_VALUE, \
        f"After load: expected {START_VALUE:#x}, got {int(dut.y.value):#x}"

    # Observe NUM_SHIFTS cycles; each FallingEdge follows a posedge that shifted y
    expected = START_VALUE
    for i in range(NUM_SHIFTS):
        await FallingEdge(dut.clk)
        expected = (expected << 1) & 0xFFFFFFFFFFFFFFFF  # keep to 64 bits
        await ReadOnly()
        assert int(dut.y.value) == expected, \
            f"After shift {i+1}: expected {expected:#x}, got {int(dut.y.value):#x}"
