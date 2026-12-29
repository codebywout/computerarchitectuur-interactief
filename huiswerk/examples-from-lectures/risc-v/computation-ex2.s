.global entry
.text
entry:

    li a1, 0b10000011  # binary notation
    li a2, 0b10110001
    li a3, 0          # clear a3
                            # // breakpoint 
# illustrate the logical instructions 
    and a3, a1,a2       # // watch: $a1,b; $a2,b; $a3,b
    or  a3, a1,a2
    andi a3, a1, 0b10101010
    xor a3, a1, a2
    ret

