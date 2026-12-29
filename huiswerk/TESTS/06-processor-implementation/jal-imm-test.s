# Backward-JAL immediate regression test
# Catches an ImmGen that (mis)uses the I-format immediate for jal: for small
# positive even offsets I_imm happens to equal J_imm, but for a backward jal
# the I-format decode is off by one (offset|1), landing the CPU on a
# misaligned PC. The word-indexed ROM hides that for the backward jal itself,
# so this program makes a SECOND jal execute at the misaligned PC: its saved
# return address (PC+4) then comes out odd (t2 = 9 instead of 8).
# Layout:
#   0: jal t1, 16    -> t1 = 4,  jump to 16
#   4: jal t2, 8     -> t2 = 8,  jump to 12
#   8: t0 = 99       (poison: must never execute)
#  12: done
#  16: jal t3, -12   -> t3 = 20, jump back to 4
        jal  t1, 16
        jal  t2, 8
        addi t0, zero, 99
        add  x0, x0, x0
        jal  t3, -12
