.global bitmanipulation
# Assume that a0 and a1 contain unsigned 64-bit integers, and that
# a2 contains the address of an array a of 64 32-bit integers. 
# Write RISC-V assembly code to update the array a:
#  - set a[i] to 1 if the i-th least-significant bit of a0 is 1, and
#  - set a[i] to 2 if the i-th least-significant bit of a1 is 1
# (hence, if both bits are set, a[i] has to be set to 2)
# Leave a[i] unchanged if neither the i-th bit of a0 nor of a1 is set.
#
# Note: only use caller-saved registers in your solution (t0-t6, a0-a7).

bitmanipulation:
      ret
   
  
