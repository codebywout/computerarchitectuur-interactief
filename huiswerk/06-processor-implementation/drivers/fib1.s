# assume x3(gp) contains start address of data memory
# On the Verilog CPU, this is gp = 0

.data
        .word    1
        .word    4
        .word    16
        .word    40
        .zero    24 # 40 - 4 * 4

.text
        lw  t1, 0(gp)
        lw  t4, 4(gp)
        lw  s0, 8(gp)
        add s0, s0, gp
        lw  s4, 12(gp)
        add s4, s4, gp
        add s1, t1, zero
        add s2, t1, zero
loop:   add s3, s1, s2
        add s1, s2, zero
        add s2, s3, zero
        sw  s2, 0(s0)
        add s0, s0, t4
        beq s0, s4, exit
        beq zero, zero, loop
exit:   add zero, zero, zero