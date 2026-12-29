"""Interactive driver for basic_multiplication.

Run this via "Simulate HDL" with basic_multiplication.sv open.

The circuit implements the shift-and-add multiplication algorithm (Fig 3.3 of
the textbook).  It takes several clock cycles to compute the result.  Protocol:
  1. Assert `load` for one cycle while presenting `a` and `b`.
  2. Deassert `load`.  The circuit runs until `valid` goes high.
  3. Read the 64-bit result from `y`.

Edit the MULTIPLICATIONS list to try different inputs.
"""
import cocotb
from cocotb.clock import Clock
from cocotb.triggers import FallingEdge, ReadOnly


# Pairs (a, b) to multiply.  Keep them small to keep the waveform short.
MULTIPLICATIONS = [
    (3,  5),   # 3  × 5  = 15
    (7,  6),   # 7  × 6  = 42
    (12, 11),  # 12 × 11 = 132
]

MAX_CYCLES = 200   # give up if valid hasn't asserted after this many cycles


@cocotb.test()
async def drive_basic_multiplication(dut):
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
