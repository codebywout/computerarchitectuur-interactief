.global entry
.data
a:      .word 1,2,-3,4,-5,3 # the array of numbers
enda:  

.text     # Compute the sum of all positive numbers in a
entry:
        la   t1, a        # t1 = &a
        la   t2, enda
        add  t3, zero, zero # t3 = 0  # t3 contains the running sum
        beq  t1, t2, end  # while t1 != enda
loop:                     # // breakpoint
        lw   t4, 0(t1)    # t4 = *t1
        blt  t4, zero, skip # if t4 < 0 then skip
        add  t3, t3, t4   # t3 = t3 + t4
skip:
        addi t1, t1, 4    # t1 = t1 + 4 (point to next element in a)
        beq  t1, t2, end
        jal  zero, loop
end:  
        ret

# // watch: $t1,x;$t2,x;$t3;$t4
