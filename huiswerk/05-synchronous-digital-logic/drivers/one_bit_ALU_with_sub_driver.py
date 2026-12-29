"""Interactive driver for one_bit_ALU_with_sub.

Run this via "Simulate HDL" with one_bit_ALU_with_sub.sv open.  Edit the
inputs below to explore the effect of the Ainvert and Binvert control signals.

Operation encoding:
  0 = AND
  1 = OR
  2 = ADD  (with optional Ainvert / Binvert / CarryIn for subtraction)
"""
import cocotb
from cocotb.triggers import Timer


# Each entry is (a, b, CarryIn, Ainvert, Binvert, Operation).
TEST_INPUTS = [
    # Basic AND and OR
    (1, 1, 0, 0, 0, 0),   # AND: 1 & 1 = 1
    (1, 0, 0, 0, 0, 1),   # OR:  1 | 0 = 1
    # Plain addition
    (1, 1, 0, 0, 0, 2),   # ADD: 1+1 = 0 carry 1
    # Subtraction via Binvert + CarryIn=1  →  a - b = a + (~b) + 1
    (1, 0, 1, 0, 1, 2),   # 1 - 0 = 1
    (1, 1, 1, 0, 1, 2),   # 1 - 1 = 0
    # Ainvert: complement of a before feeding into the logic
    (1, 0, 0, 1, 0, 0),   # AND(~1, 0) = AND(0, 0) = 0
]


@cocotb.test()
async def drive_one_bit_ALU_with_sub(dut):
    for a, b, cin, ainv, binv, op in TEST_INPUTS:
        dut.a.value       = a
        dut.b.value       = b
        dut.CarryIn.value = cin
        dut.Ainvert.value = ainv
        dut.Binvert.value = binv
        dut.Operation.value = op
        await Timer(1)  # let combinational logic settle

        # Apply inversion muxes the same way the hardware does
        w0 = (1 - a) if ainv else a
        w1 = (1 - b) if binv else b

        # The adder drives CarryOut for every operation, not just ADD, and it is
        # fed the (possibly inverted) inputs w0/w1, so the expected carry is the
        # full-adder carry of w0/w1 regardless of the selected op.
        expected_carry = (w0 + w1 + cin) // 2
        if op == 0:
            expected_result = w0 & w1
        elif op == 1:
            expected_result = w0 | w1
        else:
            expected_result = (w0 + w1 + cin) % 2

        assert dut.Result.value   == expected_result, \
            f"Result wrong:   a={a} b={b} cin={cin} ainv={ainv} binv={binv} op={op} → got {dut.Result.value}, expected {expected_result}"
        assert dut.CarryOut.value == expected_carry,  \
            f"CarryOut wrong: a={a} b={b} cin={cin} ainv={ainv} binv={binv} op={op} → got {dut.CarryOut.value}, expected {expected_carry}"
