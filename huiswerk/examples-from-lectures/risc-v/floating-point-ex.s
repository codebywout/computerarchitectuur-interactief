.global entry
# Discuss the representations of 1.0 and 2.0
# Show the occurrence of an "underflow"

.data                        # // watch-old: &pi;$f0.float;$f1.float;$f2.float;$f3.float;$f4.float;$f5.float;$f6.float
                             # // watch: &pi,x;*(float*)&$ft0;*(float*)&$ft1;*(float*)&$ft2;*(float*)&$ft3;*(float*)&$ft4;*(float*)&$ft5;*(float*)&$ft6
pi:     .word   0x40490e56   # float 3.1415
one:    .word   0x3F800000   # float 1.0000
radius: .word   0x40000000   # float 2.0000
small:  .word   0x00000001   # smallest float


.text
entry:
    la      t1, radius      # // breakpoint
    flw     f0, 0(t1)  
    la      t1, one
    flw     f1, 0(t1)
    fmul.s  f2, f0, f1      # show that 1.0 * 2.0 = 2.0
    la      t1, pi
    flw     f3, 0(t1)
    fmul.s  f4, f0, f0
    fmul.s  f4, f4, f3      # f4 now contains pi*radius^2
    la      t1, small
    flw     f5, 0(t1)
    fdiv.s  f6, f5, f0      # underflow: dividing the smallest number by 2
    ret    
    
    
