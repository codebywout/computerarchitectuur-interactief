# JAL bug detection test
# PCSrc = Branch & isZero gates JAL on ALU zero flag.
# Set x8=1 so ra2 reads non-zero -> isZero=0 in buggy CPU.
# Correct CPU: JAL unconditional jump works, x5 = ret addr (8).
# Buggy CPU:  JAL suppressed, falls through to addi x5, x0, 99.

        addi  x8, x0, 1
        jal   x5, 8
        addi  x5, x0, 99
        add   x0, x0, x0
