.global entry
.data
a:  .string "Hello World!"
b:  .word   0x004c4f4c  # represents "LOL"

.text
# Make all letters in the string upper case
entry:  la t2, a          # // breakpoint
        li t3, 'a'
        li t4, 'z'
loop:   lbu t5, 0(t2)
        beq t5, zero, end   # if character == NULL, we are done
        bltu t5, t3, skip # if character < 'a' skip
        bgtu t5, t4, skip # if character > 'z' skip
        addi t5, t5, -32  # turn to upper case
        sb t5, 0(t2) 
skip:   addi t2, t2, 1    # // breakpoint
        j loop
end:    ret    

# // watch: (char *) &a,[13]; (char *) &b,[4]; $t2,x; (char) $t3; (char) $t4; (char) $t5
