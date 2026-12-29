# assume x3(gp) contains start address of data memory
# On the Verilog CPU, this is gp = 0

.data
        .zero 32

.text
        add  s0, gp, zero
        addi s4, gp, 32
        addi s1, zero, 1
        addi s2, zero, 1
loop:   add s3, s1, s2
        add s1, s2, zero
        add s2, s3, zero
        sw  s2, 0(s0)
        addi s0, s0, 4
        beq s0, s4, exit
        beq zero, zero, loop
exit:   add zero, zero, zero