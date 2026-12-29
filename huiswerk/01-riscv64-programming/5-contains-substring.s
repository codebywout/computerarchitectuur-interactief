.global containssubstring
# Assume that a0 contains a string (address of first character in that string),
# and that a1 contains another string. Write a RISC-V program that checks if
# string a1 is contained in a0 (e.g., "loss" is contained in "blossom").
# Your program should return 1 in register a0 if so, 0 if not.
#
# Note: only use caller-saved registers in your solution (t0-t6, a0-a7).

.text
containssubstring:
    ret
