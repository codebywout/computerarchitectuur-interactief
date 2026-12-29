# A piece of code to test the implementation of the addi and jal instructions
# Layout:
#   0: t1 = 1
#   4: t2 = 2
#   8: t3 = t1 + t2 = 3
#  12: jal t4, 16   -> save return address 16 in t4, jump to 28
#  16: t0 = 99      (fallthrough - should NOT execute if jal works)
#  20-24: padding
#  28: t5 = 16      (jal target)
#  32: beq t4, t5, success  (compare ret addr 16 == 16, should branch)
#  36: done         (beq not taken - only if t4/t5 mismatch)
#  40: t4 = 4       (success: reached if JAL + BEQ worked)
#  44: t6 = -5      (negative immediate: bit 10 of the immediate is set, so an
#                    addi that reuses the R-type ALU control subtracts instead)
#  48: done
        addi t1, zero, 1
        addi t2, zero, 2
        add t3, t1, t2
        jal t4, 16
        addi t0, zero, 99
        addi x0, x0, 0
        addi x0, x0, 0
        addi t5, zero, 16
        beq t4, t5, 8
        add x0, x0, x0
        addi t4, zero, 4
        addi t6, zero, -5
        add x0, x0, x0
