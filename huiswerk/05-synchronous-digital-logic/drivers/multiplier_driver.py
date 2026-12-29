"""Interactive driver for the multiplier register.

Run this via "Simulate HDL" with multiplier.sv open.

The multiplier register holds a 32-bit value initialised from `b` when `load`
is high.  While `shiftright` is high it shifts right by one bit each clock
cycle.  The `test` output exposes the least-significant bit (used by the
control unit to decide whether to add).  The `valid` output goes high when the
register reaches zero (multiplication is complete).

Edit START_VALUE or NUM_SHIFTS below to explore different scenarios.
"""
import cocotb
from cocotb.clock import Clock
from cocotb.triggers import FallingEdge, ReadOnly


START_VALUE = 0b00000000000000000000000000001011  # 11 in binary: bits 0, 1, 3 are set
NUM_SHIFTS  = 8   # how many right-shifts to observe after loading


@cocotb.test()
async def drive_multiplier(dut):
    Clock(dut.clk, 2).start()

    # Load the start value
    await FallingEdge(dut.clk)
    dut.b.value          = START_VALUE
    dut.load.value       = 1
    dut.shiftright.value = 0
    await FallingEdge(dut.clk)
    dut.load.value       = 0
    dut.shiftright.value = 1  # enable shifting (safe here: active phase after FallingEdge)

    # Verify the LSB before the first shift happens
    await ReadOnly()
    expected_test = START_VALUE & 1
    assert int(dut.test.value) == expected_test, \
        f"After load: test bit expected {expected_test}, got {int(dut.test.value)}"

    # Observe NUM_SHIFTS cycles; each FallingEdge follows a posedge that shifted y
    current = START_VALUE
    for i in range(NUM_SHIFTS):
        await FallingEdge(dut.clk)
        current = current >> 1
        await ReadOnly()
        expected_test  = current & 1
        expected_valid = int(current == 0)
        assert int(dut.test.value)  == expected_test,  \
            f"After shift {i+1}: test bit expected {expected_test}, got {int(dut.test.value)}"
        assert int(dut.valid.value) == expected_valid, \
            f"After shift {i+1}: valid expected {expected_valid}, got {int(dut.valid.value)}"
