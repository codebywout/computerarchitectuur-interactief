.global entry
.data
a:  .zero   20 # reserve 20 bytes
b:  .word   0xCAFEBABE

.text
entry:
    la t1, a            # // breakpoint // watch: &a,x;$t1,x;$t2,x; (void* *) &a,[5] 
    li t2, 0x01010202
    sw t2, 0(t1)
    add t2, t2, t2
    sw t2, 4(t1)
    add t2, t2, t2
    sw t2, 8(t1)
    add t2, t2, t2
    sw t2, 12(t1)
    add t2, t2, t2
    sw t2, 16(t1)
    ret    
    
    
