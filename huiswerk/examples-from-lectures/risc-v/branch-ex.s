.global entry
# first, illustrate conditional branch in loop
# second, show simple "procedure call" in loop2

# also: discuss the "ra", "zero", ... names for registers
.data
.align 8       # Aligns data memory at a hex address ending in 00
a:  .zero   20 # reserve 20 bytes
b:  .word   0xCAFEBABE

.text
# initialize array a with numbers 1 to 5
entry:  la a1, a
        li a2, 1
        li a3, 6
loop:   sw a2, 0(a1)            # // breakpoint // watch: &a,x;$a1,x
        addi a2, a2, 1
        addi a1, a1, 4
        blt a2, a3, loop  
# loop over array again and double every number
        la  a1, a
        la  a3, a
        addi a3, a3, 20          # // breakpoint // watch: (void *) ((void (*)()) r)
loop2:  lw  a2, 0(a1)
        jal t1, double  # jump to double and save position to t1 (ra is taken!)
r:      sw  a2, 0(a1)
        addi a1, a1, 4
        blt  a1, a3, loop2
        ret                     # // breakpoint

double: add a2, a2, a2
        jalr zero, 0(t1) # similar to ret, but using t1!
        