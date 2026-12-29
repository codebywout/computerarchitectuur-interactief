.global entry
# NOTE: floating-point registers have ABI names too, and the debugger only understands those names.
# Discuss the representations of 1.0 and 2.0
# Show the occurrence of an "underflow"

.data                        # // watch: &pi,x;$ft0,f;$ft1,f;$ft2,f;$ft3,f;$ft4,f;$ft5,f;$ft6,f
.align 3                     # doubles are 8 bytes: align to an 8-byte boundary
pi:     .dword  0x400921FB54442D18   # double closest to pi: 3.141592653589793
one:    .dword  0x3FF0000000000000   # double 1.0000
radius: .dword  0x4000000000000000   # double 2.0000
small:  .dword  0x0000000000000001   # smallest double


.text
entry:
    la      t1, radius      # // breakpoint
    fld     ft0, 0(t1)
    la      t1, one
    fld     ft1, 0(t1)
    fmul.d  ft2, ft0, ft1      # show that 1.0 * 2.0 = 2.0
    la      t1, pi
    fld     ft3, 0(t1)
    fmul.d  ft4, ft0, ft0
    fmul.d  ft4, ft4, ft3      # ft4 now contains pi*radius^2
    la      t1, small
    fld     ft5, 0(t1)
    fdiv.d  ft6, ft5, ft0      # underflow: dividing the smallest number by 2
    ret


