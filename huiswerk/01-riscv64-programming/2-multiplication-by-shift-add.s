.global mult
#
# Assume a0 and a1 contain unsigned integers of at most 32 bits
# (so their multiplication will NOT overflow a 64 bit register).
# Compute their multiplication using addition and shifting
# following the algorithm:
#
# result = 0;
# for (int i=0; i< 32; i++) {
#       if (a0 & 1) result += a1;
#       a0 = a0 >> 1;
#       a1 = a1 + a1;
# }
# a0 = result;
# return a0;
#
# Return the result in register a0
# Program this in RISC-V assembly.
#
# Note: only use caller-saved registers in your solution (t0-t6, a0-a7).

mult:
      ret
   
  
