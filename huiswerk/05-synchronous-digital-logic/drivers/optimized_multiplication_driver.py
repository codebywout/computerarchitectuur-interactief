"""Interactive driver for optimized_multiplication.

Run this via "Simulate HDL" with optimized_multiplication.sv open.

This circuit implements the optimised shift-and-add algorithm (Fig 3.5 of the
textbook).  It uses the same load/valid protocol as basic_multiplication but
needs fewer registers because it accumulates the product in place.

Edit the MULTIPLICATIONS list to try different inputs.
"""
import cocotb
from cocotb.clock import Clock
from cocotb.triggers import FallingEdge, ReadOnly


# Pairs (a, b) to multiply.  Keep them small to keep the waveform short.
MULTIPLICATIONS = [
    (4,  5),   # 4  × 5  = 20
    (6,  7),   # 6  × 7  = 42
    (15, 9),   # 15 × 9  = 135
]

MAX_CYCLES = 200   # give up if valid hasn't asserted after this many cycles


@cocotb.test()
async def drive_optimized_multiplication(dut):
    Clock(dut.clk, 2).start()

    for a, b in MULTIPLICATIONS:
        # Load operands for one clock cycle
        await FallingEdge(dut.clk)
        dut.a.value    = a
        dut.b.value    = b
        dut.load.value = 1
        await FallingEdge(dut.clk)
        dut.load.value = 0

        # Wait for the circuit to finish
        for cycle in range(MAX_CYCLES):
            await FallingEdge(dut.clk)
            await ReadOnly()
            if dut.valid.value == 1:
                break
        else:
            assert False, f"Timed out waiting for valid (a={a}, b={b})"

        result   = int(dut.y.value)
        expected = a * b
        assert result == expected, \
            f"Wrong result: {a} × {b} → got {result}, expected {expected}"
