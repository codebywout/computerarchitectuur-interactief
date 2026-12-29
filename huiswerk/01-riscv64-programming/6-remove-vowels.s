.global removevowels
# Assume a0 contains the address of a string in memory, of length at most 100.
# Create a new string (allocate space in the .data section), that is a copy of that string,
# but with all vowels removed. Vowels are the letters a, e, i, o, u, y and their uppercase
# counterparts A, E, I, O, U, Y.
# Return the address of the new string in register a0.
#
# Note: only use caller-saved registers in your solution (t0-t6, a0-a7).

.text
removevowels:
    ret

.data
