"""Interactive driver for final_eight_bit_ALU.

Run this via "Simulate HDL" with final_eight_bit_ALU.sv open.  Edit the
inputs below to explore how the final 8-bit ALU (with subtraction and zero
flag) behaves.

Operation encoding (4-bit Operation[3:0]):
  Operation[1:0] = op type  (00=AND, 01=OR, 10=ADD/SUB)
  Operation[2]   = Binvert / CarryIn for bit 0  (set to 1 for subtraction)
  Operation[3]   = Ainvert (rarely used)

  Common values:
    0b0000 = 0  → AND
    0b0001 = 1  → OR
    0b0010 = 2  → ADD
    0b0110 = 6  → SUB  (Binvert=1, CarryIn=1, op=ADD → a + ~b + 1 = a - b)
"""
import cocotb
from cocotb.triggers import Timer


# Each entry is (a, b, operation_code).
TEST_INPUTS = [
    # AND
    (0b11001100, 0b10101010, 0),
    (0b11111111, 0b00001111, 0),
    # OR
    (0b11001100, 0b10101010, 1),
    (0b00000000, 0b11110000, 1),
    # ADD
    (10,  20,  2),
    (100, 155, 2),  # 255 → isZero should be 0
    (0,   0,   2),  # 0 + 0 = 0 → isZero should be 1
    # SUB  (operation = 6 = 0b0110)
    (20,  10,  6),  # 20 - 10 = 10
    (42,  42,  6),  # 42 - 42 = 0 → isZero should be 1
]


@cocotb.test()
async def drive_final_eight_bit_ALU(dut):
    for a, b, op in TEST_INPUTS:
        dut.a.value         = a
        dut.b.value         = b
        dut.Operation.value = op
        await Timer(1)  # let combinational logic settle

        op_type = op & 0b11       # bits [1:0]
        binvert  = (op >> 2) & 1  # bit  [2]
        ainvert  = (op >> 3) & 1  # bit  [3]
        carry_in = binvert        # bit 0's CarryIn = Binvert

        # Apply inversion then compute
        wa = (0xFF - a) if ainvert else a   # bitwise NOT for 8-bit
        wb = (0xFF - b) if binvert else b

        if op_type == 0:
            expected_result = wa & wb
        elif op_type == 1:
            expected_result = wa | wb
        else:
            expected_result = (wa + wb + carry_in) % 256

        expected_zero = int(expected_result == 0)

        assert int(dut.Result.value) == expected_result, \
            f"Result wrong: a={a} b={b} op={op} → got {int(dut.Result.value)}, expected {expected_result}"
        assert int(dut.isZero.value) == expected_zero, \
            f"isZero wrong: a={a} b={b} op={op} → got {int(dut.isZero.value)}, expected {expected_zero}"
