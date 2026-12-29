.global entry
.text
entry:
    # initialize some registers  // breakpoint
    li a1, 5 # a1 = 5, this is really addi a1,zero,5
    li a2, 6 # a2 = 6
    li a3, 1 # a3 = 1
    li a4, 2 # a4 = 2     
                                        # // breakpoint // watch: $a1;$a2;$a3;$a4
    # compute a0 = (a1 + a2) - (a3 + a4) + 2
    add a6, a1, a2   # temp var a6 = a1 + a2
    add a7, a3, a4   # temp var a7 = a3 + a4
    sub a0, a6, a7   # a0 = a6 - a7
    addi  a0, a0, 2  # a0 = a0 + 2
                                        # // breakpoint // watch: $a6;$a7;$a0
    # what happens on overflow? 
    li a1, 9 
    li a2, 0xFFFFFFFFFFFFFFFF  # hexadecimal notation
    add a3, a1, a2     # addition "wraps around"
    li a2, 0xFFFFFFFFFFFFFFFE
    add a4, a1, a2     # hence, we can interpret very large numbers as negative numbers
    nop                                 # // breakpoint
    
    ret
