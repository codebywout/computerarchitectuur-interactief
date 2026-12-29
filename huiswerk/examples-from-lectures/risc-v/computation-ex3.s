.global entry
.text
entry:
# illustrate the difference between logical and arithmetic shift
    li a1, 0b10000101
    li a2, 0xFFFFABCDABCDABCD  # hexadecimal notation

# illustrate the shift instructions // breakpoint // watch: $a1,b;$a3,b;$a4,b;$a5,b;$a2,x;$a3,x;$a4,x;$a5,x
    slli a3, a1, 4
    srli a4, a1, 4
    srai a5, a1, 4

    slli a3, a2, 4
    srli a4, a2, 4
    srai a5, a2, 4

    # arithmetic shift is division by 2^k
    li t1, 32           # // breakpoint // watch: (int) $t1;(int) $t2;$t1,x;$t2,x
    srai t2, t1, 4
    li t1, -32          # // breakpoint
    srai t2, t1, 4
    ret

/*
$a1,b
$a3,b
$a4,b
$a5,b

$a2,x
$a3,x
$a4,x
$a5,x
*/