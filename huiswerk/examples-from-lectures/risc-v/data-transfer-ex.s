.global entry
# discuss: sections, load address (la), little endian, sign-extension
.data
var1:   .word   43
result: .word   0
big:    .word   0x89ABCDEF
var2:   .half   -1

.text
entry:
    la t1, var1     # // breakpoint
    lw t2, 0(t1)  
    addi t2, t2, 1
    la t3, result
    sw t2, 0(t3)
    lw t2, var1     # pseudo instruction that gets expanded to two instructions
    addi t2, t2, 1
    la t4, big      # look at memory and note the little-endian storage
    la t4, var2
    lh t5, 0(t4)    # note the sign extension
    lhu t6, 0(t4)   # Use the unsigned variant if you do not want sign extension
    ld  t6, 8(t1)   # This is an RV64 only instruction
    ret    

# // watch: $t1,x;$t2;$t3,x;$t4,x;$t5,x;$t6,x
    
